import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getProductDetailUseCase } from '../../../infrastructure/di/container';
import { formatMoney } from '../../../core/domain/value-objects/Money';
import { AddToCartButton } from '../../../infrastructure/ui/components/cart/AddToCartButton';
import { ImageGallery } from '@/infrastructure/ui/components/product/ImageGallery';
import { generateProductMetadata, generateProductJsonLd } from '../../../lib/seo/metadata';
import { sanitizeSlug } from '../../../lib/validation/sanitize';
import { generateBreadcrumb } from '../../../infrastructure/ui/utils/breadcrumbs';
import { searchSlugify } from '../../../lib/utils/normalize';
import './pdp.css';

interface PDPProps {
    params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PDPProps): Promise<Metadata> {
    const { slug } = await params;
    const sanitizedSlug = sanitizeSlug(slug);
    const product = await getProductDetailUseCase.execute(sanitizedSlug);

    if (!product) {
        return {
            title: 'Producto no encontrado',
        };
    }

    return generateProductMetadata(product);
}

export default async function ProductDetailPage({ params }: PDPProps) {
    const { slug } = await params;
    const sanitizedSlug = sanitizeSlug(slug);
    const product = await getProductDetailUseCase.execute(sanitizedSlug);

    if (!product) {
        notFound();
    }

    const jsonLd = generateProductJsonLd(product);

    // Construir breadcrumb desde las categorías jerárquicas del product
    const categorySegments: string[] = [];

    // Extraer todos los niveles de categoría que existan y normalizarlos
    if (product.category.category0) categorySegments.push(searchSlugify(product.category.category0));
    if (product.category.category1) categorySegments.push(searchSlugify(product.category.category1));
    if (product.category.category2) categorySegments.push(searchSlugify(product.category.category2));
    if (product.category.category3) categorySegments.push(searchSlugify(product.category.category3));

    // Generar breadcrumbs usando la función centralizada
    const breadcrumbs = generateBreadcrumb(categorySegments, []);

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <main className="pdp-container">
                {/* Breadcrumb jerárquico */}
                <nav className="pdp-breadcrumb">
                    <Link href="/">Inicio</Link>
                    {breadcrumbs.map((crumb, index) => (
                        <span key={`${crumb.href}-${index}`}>
                            <span> / </span>
                            <Link href={crumb.href}>{crumb.name}</Link>
                        </span>
                    ))}
                    <span> / </span>
                    <span>{product.name}</span>
                </nav>
                <div className="pdp-content">
                    <ImageGallery images={product.images} productName={product.name} />

                    <div className="pdp-details">
                        <h1>{product.name}</h1>
                        <p className="pdp-price">{formatMoney(product.price)}</p>
                        <p className="pdp-description">{product.description}</p>
                        <AddToCartButton product={product} />

                        <div className="pdp-info">
                            <p><strong>Category:</strong> {product.category.name}</p>
                            <p><strong>SKU:</strong> {product.id}</p>
                        </div>
                    </div>
                </div>
            </main>
        </>
    );
}
