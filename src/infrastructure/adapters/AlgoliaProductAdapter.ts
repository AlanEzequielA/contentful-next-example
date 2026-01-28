import { algoliasearch, SearchClient } from 'algoliasearch';
import { ProductRepositoryPort } from '../../core/application/ports/ProductRepositoryPort';
import { Product } from '../../core/domain/entities/Product';
import { SearchFilters } from '../../core/domain/catalog/SearchFilters';
import { SearchResult } from '../../core/domain/catalog/SearchResult';
import { getAlgoliaConfig } from '../../config/env';
import { AppError, ErrorCode } from '../../lib/errors/AppError';
import { logError } from '../../lib/errors/errorLogger';
import { searchCache } from '../cache/SearchCache';

export class AlgoliaProductAdapter implements ProductRepositoryPort {
    private client: SearchClient | null = null;
    private indexName: string = 'products';

    constructor() {
        const config = getAlgoliaConfig();
        const { appId, searchApiKey, indexName } = config;

        this.indexName = indexName;

        if (appId && searchApiKey) {
            this.client = algoliasearch(appId, searchApiKey);
        }
    }

    async searchProducts(query: string, filters?: SearchFilters): Promise<SearchResult> {
        if (!this.client) {
            console.warn('Algolia credentials not found. Returning mock data.');
            return this.getMockSearchResult(query, filters);
        }

        try {
            // Verificar caché primero
            const cacheKey = {
                method: 'searchProducts',
                query,
                category: filters?.category,
                page: filters?.page,
                hitsPerPage: filters?.hitsPerPage,
                // Serializar facets para que la clave sea consistente
                facets: filters?.facets && filters.facets.length > 0
                    ? JSON.stringify([...filters.facets].sort((a, b) =>
                        `${a.key}:${a.value}`.localeCompare(`${b.key}:${b.value}`)
                    ))
                    : undefined,
                minPrice: filters?.minPrice,
                maxPrice: filters?.maxPrice,
                sort: filters?.sort,
            };

            const cachedResult = searchCache.get<SearchResult>(cacheKey);
            if (cachedResult) {
                return cachedResult;
            }

            const page = filters?.page ?? 0;
            const hitsPerPage = filters?.hitsPerPage ?? 12;

            // Determine index name based on sort
            let indexName = this.indexName;
            if (filters?.sort) {
                switch (filters.sort.toLowerCase()) {
                    case 'orderbypricedesc':
                        indexName = `${this.indexName}_orderbypricedesc`;
                        break;
                    case 'orderbypriceasc':
                        indexName = `${this.indexName}_orderbypriceasc`;
                        break;
                    case 'orderbynamedesc':
                        indexName = `${this.indexName}_orderbynamedesc`;
                        break;
                    case 'orderbynameasc':
                        indexName = `${this.indexName}_orderbynameasc`;
                        break;
                    case 'orderbyreleasedatedesc':
                        indexName = `${this.indexName}_orderbyreleasedatedesc`;
                        break;
                    default:
                        indexName = this.indexName;
                        break;
                }
            }

            const searchParams: Record<string, unknown> = {
                page,
                hitsPerPage,
            };

            // Función para normalizar (igual que searchSlugify)
            const normalize = (text: string) => {
                return text
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '')
                    .replace(/ñ/g, 'n')
                    .replace(/[,\s\-]+/g, '-')
                    .replace(/[^a-z0-9\-]/gi, '')
                    .replace(/^-+|-+$/g, '')
                    .toLowerCase();
            };

            // Add filters
            const filterArray: string[] = [];
            if (filters?.category && filters.category !== 'all') {
                // El category path viene normalizado (e.g., "frutas-y-verduras/frutas/manzanas")
                // Necesitamos encontrar los valores reales en Algolia
                const categoryParts = filters.category.split('/');

                // Buscar los valores reales de categoría en Algolia nivel por nivel
                const categoryFilters: string[] = [];

                for (let i = 0; i < categoryParts.length; i++) {
                    const normalizedPart = categoryParts[i];

                    // Construir filtro para niveles previos
                    let previousFilters = '';
                    if (i > 0) {
                        previousFilters = categoryFilters.slice(0, i).join(' AND ');
                    }

                    // Buscar valores reales en este nivel
                    const facetResult = await this.client.search({
                        requests: [{
                            indexName: this.indexName,
                            query: '',
                            hitsPerPage: 0,
                            facets: [`category${i}`],
                            filters: previousFilters || undefined,
                        }],
                    });

                    const result = facetResult.results[0];
                    if ('facets' in result && result.facets && result.facets[`category${i}`]) {
                        const facetValues = result.facets[`category${i}`];

                        // Buscar el valor real que coincida con el slug normalizado
                        let realValue = null;
                        for (const [facetValue] of Object.entries(facetValues)) {
                            if (normalize(facetValue) === normalizedPart) {
                                realValue = facetValue;
                                break;
                            }
                        }

                        if (realValue) {
                            categoryFilters.push(`category${i}:"${realValue}"`);
                        } else {
                            console.warn(`No se encontró valor real para slug: ${normalizedPart} en category${i}`);
                            // Usar el slug normalizado como fallback
                            categoryFilters.push(`category${i}:"${normalizedPart}"`);
                        }
                    } else {
                        console.warn(`No hay facets para category${i}`);
                        // Usar el slug normalizado como fallback
                        categoryFilters.push(`category${i}:"${normalizedPart}"`);
                    }
                }

                if (categoryFilters.length > 0) {
                    const joined = categoryFilters.join(' AND ');
                    filterArray.push(joined);
                    console.log('🔍 Category filters (valores reales de Algolia):', joined);
                }
            }

            // Apply dynamic facet filters
            if (filters?.facets && filters.facets.length > 0) {
                console.log('🔍 Facet filters received:', filters.facets);
                // Group facets by key to handle multiple values with OR
                const facetGroups = new Map<string, string[]>();
                filters.facets.forEach(facet => {
                    if (!facetGroups.has(facet.key)) {
                        facetGroups.set(facet.key, []);
                    }
                    facetGroups.get(facet.key)!.push(facet.value);
                });

                // Obtener todos los facets de una sola vez para hacer búsqueda inversa
                const allFacetKeys = Array.from(facetGroups.keys());
                const facetSearchResult = await this.client.search({
                    requests: [{
                        indexName: this.indexName,
                        query: '',
                        hitsPerPage: 0,
                        facets: allFacetKeys,
                    }],
                });

                const facetResult = facetSearchResult.results[0];
                const availableFacets = 'facets' in facetResult ? facetResult.facets : {};

                // Build filter string with OR for same key, AND between different keys
                for (const [key, values] of facetGroups.entries()) {
                    const realValues: string[] = [];

                    for (const value of values) {
                        const normalizedValue = normalize(value);
                        let realValue = null;

                        // Buscar en los facets obtenidos
                        if (availableFacets && availableFacets[key]) {
                            for (const [facetValue] of Object.entries(availableFacets[key])) {
                                if (normalize(facetValue) === normalizedValue) {
                                    realValue = facetValue;
                                    break;
                                }
                            }
                        }

                        if (realValue) {
                            realValues.push(realValue);
                            console.log(`✅ Facet mapping: ${value} → ${realValue} (${key})`);
                        } else {
                            // Usar el valor original como fallback
                            realValues.push(value);
                            console.warn(`⚠️ No real value found for: ${value} in ${key}, using original`);
                        }
                    }

                    // Construir filtro con los valores reales
                    if (realValues.length === 1) {
                        filterArray.push(`${key}:"${realValues[0]}"`);
                    } else if (realValues.length > 1) {
                        const orConditions = realValues.map(v => `${key}:"${v}"`).join(' OR ');
                        filterArray.push(`(${orConditions})`);
                    }
                }
            }

            if (filters?.minPrice !== undefined) {
                filterArray.push(`price.amount >= ${filters.minPrice}`);
            }
            if (filters?.maxPrice !== undefined) {
                filterArray.push(`price.amount <= ${filters.maxPrice}`);
            }
            if (filterArray.length > 0) {
                searchParams.filters = filterArray.join(' AND ');
                console.log('✅ Final Algolia filter:', searchParams.filters);
            }

            const { results } = await this.client.search({
                requests: [
                    {
                        indexName: indexName,
                        query,
                        ...searchParams,
                    },
                ],
            });

            const result = results[0];
            if ('hits' in result) {
                const searchResult: SearchResult = {
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    hits: result.hits.map((hit: any) => this.mapToDomain(hit)),
                    totalHits: result.nbHits ?? 0,
                    page: result.page ?? 0,
                    totalPages: result.nbPages ?? 0,
                };

                // Guardar en caché
                searchCache.set(cacheKey, searchResult);

                return searchResult;
            }

            return this.getMockSearchResult(query, filters);
        } catch (error) {
            const appError = new AppError(
                ErrorCode.ALGOLIA_ERROR,
                'Failed to search products in Algolia',
                error
            );
            logError(appError, { method: 'searchProducts', query, filters });
            return this.getMockSearchResult(query, filters);
        }
    }

    async getProductBySlug(slug: string): Promise<Product | null> {
        if (!this.client) {
            console.warn('Algolia credentials not found. Returning mock data.');
            return this.getMockProduct(slug);
        }

        try {
            // Extract objectID from slug (format: product-name-objectID)
            // Example: lala-leche-100-sin-lactosa-proteina-light-1-l-596940
            const parts = slug.split('-');
            const objectID = parts[parts.length - 1]; // Get last part (the ID)

            // First, try to search by objectID (most reliable)
            let result = await this.client.search({
                requests: [
                    {
                        indexName: this.indexName,
                        query: '',
                        filters: `objectID:${objectID}`,
                    },
                ],
            });

            let hits = result.results[0];

            // If no results by objectID, try searching by full slug
            if (!('hits' in hits) || hits.hits.length === 0) {
                console.log(`No product found by objectID "${objectID}", trying full slug...`);
                result = await this.client.search({
                    requests: [
                        {
                            indexName: this.indexName,
                            query: '',
                            filters: `slug:${slug}`,
                        },
                    ],
                });
                hits = result.results[0];
            }

            if ('hits' in hits && hits.hits.length > 0) {
                return this.mapToDomain(hits.hits[0]);
            }

            console.warn(`No product found for slug: ${slug}`);
            return this.getMockProduct(slug);
        } catch (error) {
            const appError = new AppError(
                ErrorCode.ALGOLIA_ERROR,
                `Failed to fetch product by slug: ${slug}`,
                error
            );
            logError(appError, { method: 'getProductBySlug', slug });
            return this.getMockProduct(slug);
        }
    }

    async getAllFacets(categoryPath?: string, selectedFacets?: Array<{ key: string; value: string }>): Promise<import('../../core/application/ports/ProductRepositoryPort').Facet[]> {
        if (!this.client) {
            console.warn('Algolia credentials not found. Returning empty facets.');
            return [];
        }

        try {
            // Verificar caché primero
            const cacheKey = {
                method: 'getAllFacets',
                categoryPath,
                // Serializar facets para que la clave sea consistente
                selectedFacets: selectedFacets && selectedFacets.length > 0
                    ? JSON.stringify([...selectedFacets].sort((a, b) =>
                        `${a.key}:${a.value}`.localeCompare(`${b.key}:${b.value}`)
                    ))
                    : undefined,
            };

            const cachedResult = searchCache.get<import('../../core/application/ports/ProductRepositoryPort').Facet[]>(cacheKey);
            if (cachedResult) {
                console.log('✅ Cache hit para getAllFacets', { categoryPath, facets: selectedFacets?.length });
                return cachedResult;
            }

            // Función para normalizar texto
            const normalize = (text: string) => {
                return text
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '')
                    .replace(/[,\s\-]+/g, '-')
                    .replace(/^-+|-+$/g, '')
                    .toLowerCase();
            };

            // Configurar filtros si hay una categoría
            const searchParams: Record<string, unknown> = {
                query: '',
                hitsPerPage: 0,
                facets: [
                    'brandName',
                    'department',
                    'category0',
                    'category1',
                    'category2',
                    'category3',
                    'productSpecifications.Tamaño Raza',
                    'productSpecifications.Marca Propia'
                ],
            };

            // Construir filtros
            const filterArray: string[] = [];

            // Si hay categoryPath, buscar los valores reales en Algolia (igual que en searchProducts)
            if (categoryPath) {
                const categoryParts = categoryPath.split('/');
                const categoryFilters: string[] = [];

                for (let i = 0; i < categoryParts.length; i++) {
                    const normalizedPart = categoryParts[i];

                    // Construir filtro para niveles previos
                    let previousFilters = '';
                    if (i > 0) {
                        previousFilters = categoryFilters.slice(0, i).join(' AND ');
                    }

                    // Buscar valores reales en este nivel
                    const facetResult = await this.client.search({
                        requests: [{
                            indexName: this.indexName,
                            query: '',
                            hitsPerPage: 0,
                            facets: [`category${i}`],
                            filters: previousFilters || undefined,
                        }],
                    });

                    const facetSearchResult = facetResult.results[0];
                    if ('facets' in facetSearchResult && facetSearchResult.facets && facetSearchResult.facets[`category${i}`]) {
                        const facetValues = facetSearchResult.facets[`category${i}`];

                        // Buscar el valor real que coincida con el slug normalizado
                        let realValue = null;
                        for (const [facetValue] of Object.entries(facetValues)) {
                            if (normalize(facetValue) === normalizedPart) {
                                realValue = facetValue;
                                break;
                            }
                        }

                        if (realValue) {
                            categoryFilters.push(`category${i}:"${realValue}"`);
                        } else {
                            // Fallback: usar el slug normalizado
                            categoryFilters.push(`category${i}:"${normalizedPart}"`);
                        }
                    } else {
                        // Fallback: usar el slug normalizado
                        categoryFilters.push(`category${i}:"${normalizedPart}"`);
                    }
                }

                if (categoryFilters.length > 0) {
                    filterArray.push(categoryFilters.join(' AND '));
                }
            }

            // Aplicar filtros seleccionados (excepto categorys que ya están en categoryPath)
            if (selectedFacets && selectedFacets.length > 0) {
                const facetGroups = new Map<string, string[]>();
                selectedFacets.forEach(facet => {
                    // No duplicar filtros de categoría que ya están en el path
                    if (categoryPath && facet.key.startsWith('category')) {
                        return;
                    }
                    if (!facetGroups.has(facet.key)) {
                        facetGroups.set(facet.key, []);
                    }
                    facetGroups.get(facet.key)!.push(facet.value);
                });

                facetGroups.forEach((values, key) => {
                    if (values.length === 1) {
                        filterArray.push(`${key}:"${values[0]}"`);
                    } else {
                        const orConditions = values.map(v => `${key}:"${v}"`).join(' OR ');
                        filterArray.push(`(${orConditions})`);
                    }
                });
            }

            if (filterArray.length > 0) {
                searchParams.filters = filterArray.join(' AND ');
            }

            const { results } = await this.client.search({
                requests: [
                    {
                        indexName: this.indexName,
                        ...searchParams,
                    },
                ],
            });

            const result = results[0];
            const facets: import('../../core/application/ports/ProductRepositoryPort').Facet[] = [];

            if ('facets' in result && result.facets) {
                // Mapeo de nombres de facets a nombres amigables
                const facetMapping: Record<string, string> = {
                    'brandName': 'Marca',
                    'department': 'Departamento',
                    'category0': 'Departamento',
                    'category1': 'Categoría',
                    'category2': 'Subcategoría',
                    'category3': 'Subcategoría',
                    'productSpecifications.Tamaño Raza': 'Tamaño Raza',
                    'productSpecifications.Marca Propia': 'Marca Propia',
                };

                // Determinar qué niveles de categoría mostrar según el categoryPath
                const categoryParts = categoryPath ? categoryPath.split('/') : [];
                const currentLevel = categoryParts.length;

                // Procesar cada facet
                Object.entries(result.facets).forEach(([facetKey, facetData]) => {
                    // Filtrar categorías: siempre mostrar category0 (Departamento) y el siguiente nivel
                    if (facetKey.startsWith('category')) {
                        const facetLevel = parseInt(facetKey.replace('category', ''));

                        // Siempre mostrar category0 (Departamento)
                        // Y también mostrar el siguiente nivel de categoría
                        if (facetLevel !== 0 && facetLevel !== currentLevel) {
                            return;
                        }
                    }

                    if (facetData && Object.keys(facetData).length > 0) {
                        const values: import('../../core/application/ports/ProductRepositoryPort').FacetValue[] = [];

                        Object.entries(facetData).forEach(([label, count]) => {
                            // Check if this value is selected
                            const isSelected = selectedFacets?.some(
                                f => f.key === facetKey && f.value === label
                            ) || false;

                            values.push({
                                value: normalize(label),
                                label: label,
                                count: count as number,
                                selected: isSelected,
                            });
                        });

                        facets.push({
                            key: facetKey,
                            name: facetMapping[facetKey] || facetKey,
                            values: values,
                            type: 'TEXT',
                        });
                    }
                });
            }

            // Guardar en caché antes de retornar
            searchCache.set(cacheKey, facets);

            return facets;
        } catch (error) {
            const appError = new AppError(
                ErrorCode.ALGOLIA_ERROR,
                'Failed to fetch facets from Algolia',
                error
            );
            logError(appError, { method: 'getAllFacets', categoryPath });
            return [];
        }
    }

    async getCategoryFacets(categorySlug?: string): Promise<import('../../core/application/ports/ProductRepositoryPort').CategoryFacet[]> {
        if (!this.client) {
            console.warn('Algolia credentials not found. Returning mock category facets.');
            return this.getMockCategoryFacets();
        }

        try {
            // Función para normalizar texto (igual que en VTEX)
            const normalize = (text: string) => {
                return text
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '') // Remover acentos
                    .replace(/[,\s\-]+/g, '-') // Convertir comas, espacios y guiones múltiples a un solo guión
                    .replace(/^-+|-+$/g, '') // Remover guiones al inicio y final
                    .toLowerCase();
            };

            // Siempre obtener las categorías principales (category0)
            const mainCategoriesResult = await this.client.search({
                requests: [
                    {
                        indexName: this.indexName,
                        query: '',
                        hitsPerPage: 0,
                        facets: ['category0'],
                    },
                ],
            });

            const categoryFacets: import('../../core/application/ports/ProductRepositoryPort').CategoryFacet[] = [];
            const mainResult = mainCategoriesResult.results[0];

            // Procesar categorías principales
            if ('facets' in mainResult && mainResult.facets && mainResult.facets.category0) {
                const mainFacets = mainResult.facets.category0;

                for (const [categoryName, count] of Object.entries(mainFacets)) {
                    const slug = normalize(categoryName);

                    const categoryFacet: import('../../core/application/ports/ProductRepositoryPort').CategoryFacet = {
                        value: slug,
                        label: categoryName,
                        count: count as number,
                        subcategories: [],
                    };

                    // Si esta es la categoría actual, obtener sus subcategorías (category1)
                    if (categorySlug && slug === normalize(categorySlug)) {
                        const subCategoriesResult = await this.client.search({
                            requests: [
                                {
                                    indexName: this.indexName,
                                    query: '',
                                    hitsPerPage: 0,
                                    filters: `category0:"${categoryName}"`,
                                    facets: ['category1'],
                                },
                            ],
                        });

                        const subResult = subCategoriesResult.results[0];
                        if ('facets' in subResult && subResult.facets && subResult.facets.category1) {
                            const subFacets = subResult.facets.category1;
                            categoryFacet.subcategories = Object.entries(subFacets).map(([subName, subCount]) => ({
                                value: normalize(subName),
                                label: subName,
                                count: subCount as number,
                            }));
                        }
                    }

                    categoryFacets.push(categoryFacet);
                }
            }

            return categoryFacets;
        } catch (error) {
            const appError = new AppError(
                ErrorCode.ALGOLIA_ERROR,
                'Failed to fetch category facets from Algolia',
                error
            );
            logError(appError, { method: 'getCategoryFacets', categorySlug });
            return this.getMockCategoryFacets();
        }
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    private mapToDomain(hit: any): Product {
        // Handle Algolia's category structure (category0, category1, etc.)
        let category;
        if (hit.category0 || hit.category1) {
            // Use category1 if available (more specific), otherwise category0
            const categoryName = hit.category1 || hit.category0 || 'Uncategorized';
            category = {
                id: categoryName.toLowerCase().replace(/\s+/g, '-'),
                name: categoryName,
                slug: categoryName.toLowerCase().replace(/\s+/g, '-'),
                category0: hit.category0,
                category1: hit.category1,
                category2: hit.category2,
                category3: hit.category3,
            };
        } else if (hit.category && typeof hit.category === 'object' && hit.category.name) {
            // Fallback: Category is already an object with id, name, slug
            category = {
                ...hit.category,
                category0: hit.category0,
                category1: hit.category1,
                category2: hit.category2,
                category3: hit.category3,
            };
        } else if (typeof hit.category === 'string') {
            // Fallback: Category is just a string
            category = {
                id: hit.category.toLowerCase().replace(/\s+/g, '-'),
                name: hit.category,
                slug: hit.category.toLowerCase().replace(/\s+/g, '-'),
                category0: hit.category0,
                category1: hit.category1,
                category2: hit.category2,
                category3: hit.category3,
            };
        } else {
            // Default fallback
            category = {
                id: 'uncategorized',
                name: 'Uncategorized',
                slug: 'uncategorized',
            };
        }

        // Handle Algolia's price structure (priceAv.basePrice)
        let price;
        if (hit.priceAv?.basePrice) {
            const priceValue = typeof hit.priceAv.basePrice === 'string'
                ? parseFloat(hit.priceAv.basePrice)
                : hit.priceAv.basePrice;
            price = {
                amount: priceValue || 0,
                currency: 'MXN', // Assuming Mexican Pesos for HEB
            };
        } else if (hit.price && typeof hit.price === 'object' && hit.price.amount !== undefined) {
            price = hit.price;
        } else if (typeof hit.price === 'number') {
            price = {
                amount: hit.price,
                currency: 'MXN',
            };
        } else {
            price = {
                amount: 0,
                currency: 'MXN',
            };
        }

        // Handle product name - try different possible fields
        const productName = hit.productName || hit.name || hit.title || hit.description || 'Producto sin nombre';

        // Handle images - Algolia returns array of objects with ImageUrl, ImageName, FileId
        let images: string[] = [];
        if (Array.isArray(hit.images) && hit.images.length > 0) {
            // Check if images are objects with ImageUrl property
            if (typeof hit.images[0] === 'object' && hit.images[0].ImageUrl) {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                images = hit.images.map((img: any) => img.ImageUrl);
            } else if (typeof hit.images[0] === 'string') {
                images = hit.images;
            }
        } else if (Array.isArray(hit.image) && hit.image.length > 0) {
            // Check if image array contains objects with ImageUrl
            if (typeof hit.image[0] === 'object' && hit.image[0].ImageUrl) {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                images = hit.image.map((img: any) => img.ImageUrl);
            } else if (typeof hit.image[0] === 'string') {
                images = hit.image;
            }
        } else if (typeof hit.image === 'string' && hit.image) {
            images = [hit.image];
        } else if (typeof hit.imageUrl === 'string' && hit.imageUrl) {
            images = [hit.imageUrl];
        }

        // If still no images, use placeholder
        if (images.length === 0) {
            images = ['https://placehold.co/400x400?text=No+Image'];
        }

        // Create slug from name + objectID if not provided (SEO-friendly format)
        // Example: lala-leche-100-sin-lactosa-proteina-light-1-l-596940
        let slug;
        if (hit.slug) {
            slug = hit.slug;
        } else {
            // Generate slug: product-name-objectID
            const nameSlug = productName
                .toLowerCase()
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '') // Remove accents
                .replace(/[^a-z0-9\s-]/g, '') // Remove special chars
                .replace(/\s+/g, '-') // Replace spaces with hyphens
                .replace(/-+/g, '-') // Remove duplicate hyphens
                .trim();
            const productId = hit.objectID || hit.id || '';
            slug = `${nameSlug}-${productId}`;
        }

        return {
            id: hit.objectID || hit.id || String(Math.random()),
            name: productName,
            slug: slug,
            description: hit.description || hit.productName || productName,
            price: price,
            images: images,
            category: category,
        };
    }

    private getMockSearchResult(query: string, filters?: SearchFilters): SearchResult {
        const allProducts = this.getMockProducts();

        let filteredProducts = allProducts;

        // Apply category filter
        if (filters?.category && filters.category !== 'all') {
            filteredProducts = filteredProducts.filter(
                (p) => p.category.slug === filters.category
            );
        }

        // Apply price filters
        if (filters?.minPrice !== undefined) {
            filteredProducts = filteredProducts.filter(
                (p) => p.price.amount >= filters.minPrice!
            );
        }
        if (filters?.maxPrice !== undefined) {
            filteredProducts = filteredProducts.filter(
                (p) => p.price.amount <= filters.maxPrice!
            );
        }

        // Apply search query
        if (query) {
            const lowerQuery = query.toLowerCase();
            filteredProducts = filteredProducts.filter(
                (p) =>
                    p.name.toLowerCase().includes(lowerQuery) ||
                    p.description.toLowerCase().includes(lowerQuery)
            );
        }

        // Pagination
        const page = filters?.page ?? 0;
        const hitsPerPage = filters?.hitsPerPage ?? 12;
        const start = page * hitsPerPage;
        const end = start + hitsPerPage;
        const paginatedProducts = filteredProducts.slice(start, end);

        return {
            hits: paginatedProducts,
            totalHits: filteredProducts.length,
            page,
            totalPages: Math.ceil(filteredProducts.length / hitsPerPage),
        };
    }

    private getMockProduct(slug: string): Product | null {
        const products = this.getMockProducts();
        return products.find((p) => p.slug === slug) || null;
    }

    private getMockProducts(): Product[] {
        return [
            {
                id: '1',
                name: 'Wireless Headphones',
                slug: 'wireless-headphones',
                description: 'High-quality wireless headphones with noise cancellation',
                price: { amount: 199.99, currency: 'USD' },
                images: ['https://placehold.co/600x400?text=Headphones'],
                category: { id: 'electronics', name: 'Electronics', slug: 'electronics' },
            },
            {
                id: '2',
                name: 'Smart Watch',
                slug: 'smart-watch',
                description: 'Feature-rich smartwatch with fitness tracking',
                price: { amount: 299.99, currency: 'USD' },
                images: ['https://placehold.co/600x400?text=Smart+Watch'],
                category: { id: 'electronics', name: 'Electronics', slug: 'electronics' },
            },
            {
                id: '3',
                name: 'Laptop Stand',
                slug: 'laptop-stand',
                description: 'Ergonomic aluminum laptop stand',
                price: { amount: 49.99, currency: 'USD' },
                images: ['https://placehold.co/600x400?text=Laptop+Stand'],
                category: { id: 'electronics', name: 'Electronics', slug: 'electronics' },
            },
            {
                id: '4',
                name: 'Cotton T-Shirt',
                slug: 'cotton-t-shirt',
                description: 'Comfortable 100% cotton t-shirt',
                price: { amount: 24.99, currency: 'USD' },
                images: ['https://placehold.co/600x400?text=T-Shirt'],
                category: { id: 'clothing', name: 'Clothing', slug: 'clothing' },
            },
            {
                id: '5',
                name: 'Denim Jeans',
                slug: 'denim-jeans',
                description: 'Classic fit denim jeans',
                price: { amount: 59.99, currency: 'USD' },
                images: ['https://placehold.co/600x400?text=Jeans'],
                category: { id: 'clothing', name: 'Clothing', slug: 'clothing' },
            },
            {
                id: '6',
                name: 'Running Shoes',
                slug: 'running-shoes',
                description: 'Lightweight running shoes with cushioned sole',
                price: { amount: 89.99, currency: 'USD' },
                images: ['https://placehold.co/600x400?text=Running+Shoes'],
                category: { id: 'clothing', name: 'Clothing', slug: 'clothing' },
            },
            {
                id: '7',
                name: 'Garden Tools Set',
                slug: 'garden-tools-set',
                description: 'Complete set of essential garden tools',
                price: { amount: 79.99, currency: 'USD' },
                images: ['https://placehold.co/600x400?text=Garden+Tools'],
                category: { id: 'home', name: 'Home & Garden', slug: 'home' },
            },
            {
                id: '8',
                name: 'Throw Pillow',
                slug: 'throw-pillow',
                description: 'Decorative throw pillow with premium fabric',
                price: { amount: 29.99, currency: 'USD' },
                images: ['https://placehold.co/600x400?text=Throw+Pillow'],
                category: { id: 'home', name: 'Home & Garden', slug: 'home' },
            },
        ];
    }

    private getMockCategoryFacets(): import('../../core/application/ports/ProductRepositoryPort').CategoryFacet[] {
        const products = this.getMockProducts();
        const categoryMap = new Map<string, { name: string; count: number }>();

        products.forEach((product) => {
            const slug = product.category.slug;
            if (categoryMap.has(slug)) {
                categoryMap.get(slug)!.count++;
            } else {
                categoryMap.set(slug, {
                    name: product.category.name,
                    count: 1,
                });
            }
        });

        return Array.from(categoryMap.entries()).map(([slug, data]) => ({
            value: slug,
            label: data.name,
            count: data.count,
        }));
    }
}
