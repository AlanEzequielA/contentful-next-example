import { createClient, Entry, EntrySkeletonType, EntryFieldTypes } from 'contentful';
import { ContentManagementPort } from '../../core/application/ports/ContentManagementPort';
import { HomePageContent } from '../../core/domain/content/HomePageContent';
import {
    LandingPage,
    LandingPageSection,
    LandingPageHero,
    Badge,
    Action,
    ActionStyle
} from '../../core/domain/content/LandingPage';
import { getContentfulConfig } from '../../config/env';
import { AppError, ErrorCode } from '../../lib/errors/AppError';
import { logError } from '../../lib/errors/errorLogger';

interface ContentfulHomePageSkeleton extends EntrySkeletonType {
    contentTypeId: 'homePage';
    fields: {
        heroTitle: EntryFieldTypes.Text;
        heroSubtitle: EntryFieldTypes.Text;
        heroCtaText: EntryFieldTypes.Text;
        heroCtaLink: EntryFieldTypes.Text;
        heroImage: EntryFieldTypes.AssetLink;
        featuredTitle: EntryFieldTypes.Text;
        featuredDescription: EntryFieldTypes.Text;
        featuredItems: EntryFieldTypes.Array<EntryFieldTypes.EntryLink<EntrySkeletonType>>;
        bannerText: EntryFieldTypes.Text;
        bannerLink: EntryFieldTypes.Text;
    };
}

interface ContentfulLandingPageSkeleton extends EntrySkeletonType {
    contentTypeId: 'landingPage';
    fields: {
        slug?: EntryFieldTypes.Text;
        tituloDeLaPagina?: EntryFieldTypes.Text;
        ttulo?: EntryFieldTypes.RichText;
        contentLanding?: EntryFieldTypes.Array<EntryFieldTypes.EntryLink<EntrySkeletonType>>;
        textSeo?: EntryFieldTypes.RichText;
        seoContent?: EntryFieldTypes.EntryLink<EntrySkeletonType>;
    };
}

export class ContentfulCmsAdapter implements ContentManagementPort {
    private client;

    constructor() {
        const config = getContentfulConfig();
        const { spaceId, usePreview, deliveryToken, previewToken } = config;

        // Use preview token if enabled and available, otherwise use delivery token
        const accessToken = usePreview && previewToken ? previewToken : deliveryToken;
        const host = usePreview ? 'preview.contentful.com' : 'cdn.contentful.com';

        if (spaceId && accessToken) {
            this.client = createClient({
                space: spaceId,
                accessToken: accessToken,
                host: host,
            });
        }
    }

    async getHomePageContent(): Promise<HomePageContent> {
        if (!this.client) {
            console.warn('Contentful credentials not found. Returning mock data.');
            return this.getMockHomePageContent();
        }

        try {
            // This assumes a content model in Contentful with content_type 'homePage'
            // Adjust based on actual Contentful setup
            const response = await this.client.getEntries<ContentfulHomePageSkeleton>({
                content_type: 'homePage',
                limit: 1,
            });

            if (response.items.length === 0) {
                console.warn('No Home Page content found in Contentful. Returning mock data.');
                return this.getMockHomePageContent();
            }

            const item = response.items[0];
            return this.mapToDomain(item);
        } catch (error) {
            const appError = new AppError(
                ErrorCode.CONTENTFUL_ERROR,
                'Failed to fetch home page content from Contentful',
                error
            );
            logError(appError, { method: 'getHomePageContent' });
            return this.getMockHomePageContent();
        }
    }

    async getLandingPageBySlug(slug: string): Promise<LandingPage | null> {
        if (!this.client) {
            console.warn('Contentful credentials not found.');
            return null;
        }

        try {
            const response = await this.client.getEntries<ContentfulLandingPageSkeleton>({
                content_type: 'landingPage',
                'fields.slug': slug,
                limit: 1,
                include: 4, // Aumentado para incluir: LandingPage → contentLanding → CarruselContent → modules → Shortcuts
            });

            if (response.items.length === 0) {
                console.warn(`No landing page found with slug: "${slug}"`);
                return null;
            }

            return this.mapLandingPageToDomain(response.items[0], response.includes);
        } catch (error) {
            console.error('❌ Error fetching landing page:', error);
            const appError = new AppError(
                ErrorCode.CONTENTFUL_ERROR,
                `Failed to fetch landing page with slug: ${slug}`,
                error
            );
            logError(appError, { method: 'getLandingPageBySlug', slug });
            return null;
        }
    }

    async getAllLandingPages(): Promise<LandingPage[]> {
        if (!this.client) {
            console.warn('Contentful credentials not found.');
            return [];
        }

        try {
            const response = await this.client.getEntries<ContentfulLandingPageSkeleton>({
                content_type: 'landingPage',
                include: 4, // Aumentado para incluir entries anidados
            });

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            return response.items.map((item: any) => 
                this.mapLandingPageToDomain(item, response.includes)
            );
        } catch (error) {
            console.error('❌ Error fetching landing pages:', error);
            const appError = new AppError(
                ErrorCode.CONTENTFUL_ERROR,
                'Failed to fetch all landing pages',
                error
            );
            logError(appError, { method: 'getAllLandingPages' });
            return [];
        }
    }

    private mapToDomain(entry: Entry<ContentfulHomePageSkeleton, undefined, string>): HomePageContent {
        const fields = entry.fields;

        // Helper to safely get string value
        const getString = (val: unknown): string => typeof val === 'string' ? val : '';

        // Helper to safely get image URL
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const getImageUrl = (asset: any): string => {
            return asset?.fields?.file?.url ? `https:${asset.fields.file.url}` : '';
        };

        return {
            hero: {
                title: getString(fields.heroTitle),
                subtitle: getString(fields.heroSubtitle),
                ctaText: getString(fields.heroCtaText),
                ctaLink: getString(fields.heroCtaLink),
                backgroundImageUrl: getImageUrl(fields.heroImage),
            },
            featuredCategories: {
                title: getString(fields.featuredTitle),
                description: getString(fields.featuredDescription),
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                items: Array.isArray(fields.featuredItems) ? fields.featuredItems.map((item: any) => ({
                    title: getString(item.fields?.title),
                    imageUrl: getImageUrl(item.fields?.image),
                    link: getString(item.fields?.link),
                })) : [],
            },
            promotionalBanner: fields.bannerText ? {
                text: getString(fields.bannerText),
                link: getString(fields.bannerLink),
            } : undefined,
        };
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    private mapLandingPageToDomain(entry: Entry<ContentfulLandingPageSkeleton, undefined, string>, includes?: any): LandingPage {
        const fields = entry.fields;
        
        const getString = (val: unknown): string => typeof val === 'string' ? val : '';
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const getImageUrl = (asset: any): string => {
            return asset?.fields?.file?.url ? `https:${asset.fields.file.url}` : '';
        };

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const getRichTextContent = (richText: any): string => {
            if (!richText || !richText.content) return '';
            return richText.content
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                .map((node: any) => {
                    if (node.nodeType === 'paragraph' || node.nodeType === 'heading-1' || node.nodeType === 'heading-2' || node.nodeType === 'heading-3' || node.nodeType === 'heading-4') {
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        return node.content?.map((c: any) => c.value || '').join('') || '';
                    }
                    return '';
                })
                .filter(Boolean)
                .join(' ');
        };

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const getEntryById = (id: string): any => {
            return includes?.Entry?.find((e: any) => e.sys.id === id);
        };

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const getAssetById = (id: string): any => {
            return includes?.Asset?.find((a: any) => a.sys.id === id);
        };

        const sections: LandingPageSection[] = [];
        let heroData: LandingPageHero | undefined = undefined;
        
        // Extract title from fields
        const title = getString(fields.tituloDeLaPagina) || getRichTextContent(fields.ttulo) || '';
        const description = getRichTextContent(fields.textSeo) || '';
        
        // Extract SEO data if exists
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const seoContent = fields.seoContent ? includes?.Entry?.find((e: any) => e.sys.id === (fields.seoContent as any)?.sys?.id) : null;
        const metaTitle = seoContent?.fields?.pageTitle || title;
        const metaDescription = seoContent?.fields?.pageDescription || description;

        // Process content components (contentLanding)
        if (Array.isArray(fields.contentLanding) && includes) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            fields.contentLanding.forEach((componentRef: any, index: number) => {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const component = getEntryById(componentRef.sys.id);

                if (!component || !component.fields) return;

                const contentType = component.sys.contentType?.sys?.id;

                // Handle Hero Section
                if (contentType === 'heroSection') {
                    const heroActionMainImages = component.fields.heroActionMainImagesCollection?.items || [];
                    const heroActionModules = component.fields.heroActionModulesCollection?.items || [];

                    // Extract first main image for hero data
                    if (heroActionMainImages.length > 0) {
                        const firstMainImageEntry = getEntryById(heroActionMainImages[0].sys?.id);
                        if (firstMainImageEntry) {
                            const imageAsset = getAssetById(firstMainImageEntry.fields.image?.sys?.id);
                            heroData = {
                                title: title || 'Bienvenido',
                                subtitle: description || '',
                                imageUrl: imageAsset ? getImageUrl(imageAsset) : '',
                            };
                        }
                    }

                    // Process hero section
                    const mainImages = heroActionMainImages.map((imgRef: any) => {
                        const imgEntry = getEntryById(imgRef.sys?.id);
                        if (!imgEntry) return null;
                        const imgAsset = getAssetById(imgEntry.fields.image?.sys?.id);
                        const actionEntry = imgEntry.fields.action?.sys?.id ? getEntryById(imgEntry.fields.action.sys.id) : null;
                        return {
                            internalNameTitle: imgEntry.fields.internalNameTitle,
                            imageUrl: imgAsset ? getImageUrl(imgAsset) : '',
                            action: actionEntry ? this.mapAction(actionEntry) : undefined,
                        };
                    }).filter(Boolean);

                    const modules = heroActionModules.map((modRef: any) => {
                        const modEntry = getEntryById(modRef.sys?.id);
                        if (!modEntry) return null;
                        const imgAsset = getAssetById(modEntry.fields.image?.sys?.id);
                        const badgeEntry = modEntry.fields.badge?.sys?.id ? getEntryById(modEntry.fields.badge.sys.id) : null;
                        const actionEntry = modEntry.fields.action?.sys?.id ? getEntryById(modEntry.fields.action.sys.id) : null;
                        return {
                            internalNameTitle: modEntry.fields.internalNameTitle,
                            imageUrl: imgAsset ? getImageUrl(imgAsset) : '',
                            titleDescription: modEntry.fields.titleDescription,
                            imagePosition: modEntry.fields.imagePosition,
                            backgroundColor: modEntry.fields.backgroundColor,
                            badge: badgeEntry ? this.mapBadge(badgeEntry, includes) : undefined,
                            action: actionEntry ? this.mapAction(actionEntry) : undefined,
                        };
                    }).filter(Boolean);

                    sections.push({
                        id: `hero-section-${index}`,
                        type: 'hero-section',
                        heroSectionData: {
                            internalNameTitle: component.fields.internalNameTitle,
                            heroActionMainImages: mainImages,
                            heroActionModules: modules,
                            heroActionMainImageSlider: component.fields.heroActionMainImageSlider,
                            heroActionModuleSlider: component.fields.heroActionModuleSlider,
                        },
                    });
                }

                // Handle Banner (Skinny, Default)
                if (contentType === 'banner') {
                    const bannerTitle = getRichTextContent(component.fields.bannerTitle);
                    const bannerDescription = getRichTextContent(component.fields.bannerDescription);
                    
                    const desktopImage = getAssetById(component.fields.desktopImage?.sys?.id);
                    const tabletImage = getAssetById(component.fields.tabletImage?.sys?.id);
                    const mobileImage = getAssetById(component.fields.mobileImagen?.sys?.id);

                    const actionEntry = component.fields.action?.sys?.id ? getEntryById(component.fields.action.sys.id) : null;
                    const action = actionEntry ? this.mapAction(actionEntry) : undefined;

                    const bannerType = component.fields.typeBanner === 'Skinny' ? 'skinny-banner' : 'default-banner';

                    sections.push({
                        id: `banner-${index}`,
                        type: bannerType,
                        title: bannerTitle,
                        content: bannerDescription,
                        richTextContent: component.fields.bannerDescription,
                        imageUrl: desktopImage ? getImageUrl(desktopImage) : '',
                        tabletImageUrl: tabletImage ? getImageUrl(tabletImage) : '',
                        mobileImageUrl: mobileImage ? getImageUrl(mobileImage) : '',
                        backgroundColor: component.fields.backgroundColor || '#f8f9fa',
                        textColor: component.fields.titleColor || '#ffffff',
                        textPosition: (component.fields.textPosition?.toLowerCase() || 'center') as LandingPageSection['textPosition'],
                        action,
                        termsAndConditions: component.fields.termsAndConditions,
                        bannerData: {
                            internalNameTitle: component.fields.internalNameTitle,
                            typeBanner: component.fields.typeBanner,
                            bannerTitle: component.fields.bannerTitle,
                            bannerDescription: component.fields.bannerDescription,
                            backgroundColor: component.fields.backgroundColor,
                            termsAndConditions: component.fields.termsAndConditions,
                            textPosition: component.fields.textPosition,
                            textPositionMobile: component.fields.textPositionMobile,
                            titleColor: component.fields.titleColor,
                            action,
                            desktopImageUrl: desktopImage ? getImageUrl(desktopImage) : '',
                            tabletImageUrl: tabletImage ? getImageUrl(tabletImage) : '',
                            mobileImageUrl: mobileImage ? getImageUrl(mobileImage) : '',
                        },
                    });
                }

                // Handle CarruselContent
                if (contentType === 'carruselContent') {
                    const typeOfContent = component.fields.typeOfContent;
                    const internalName = component.fields.internalName;
                    
                    // El campo correcto es contentCarrusel (sin Collection) y viene como array directo
                    const modules = component.fields.contentCarrusel || [];
                    const slider = component.fields.slider;
                    const distanceBetweenElements = component.fields.distanceBetweenElements;
                    const topsort = component.fields.topsort;

                    // Handle Modules
                    if (typeOfContent === 'Modules') {
                        const items = modules.map((moduleRef: any) => {
                            const moduleEntry = getEntryById(moduleRef.sys?.id);
                            if (!moduleEntry || !moduleEntry.fields) return null;

                            const imageAsset = getAssetById(moduleEntry.fields.moduleImage?.sys?.id);
                            const mobileImageAsset = getAssetById(moduleEntry.fields.moduleMobileImage?.sys?.id);
                            const badgeEntry = moduleEntry.fields.badge?.sys?.id ? getEntryById(moduleEntry.fields.badge.sys.id) : null;
                            const actionEntry = moduleEntry.fields.action?.sys?.id ? getEntryById(moduleEntry.fields.action.sys.id) : null;
                            const textCustomStyle = moduleEntry.fields.textCustomStyle?.sys?.id ? getEntryById(moduleEntry.fields.textCustomStyle.sys.id) : null;
                            const textSubtitleCustomStyle = moduleEntry.fields.textSubtitleCustomStyle?.sys?.id ? getEntryById(moduleEntry.fields.textSubtitleCustomStyle.sys.id) : null;

                            return {
                                internalNameTitle: moduleEntry.fields.internalNameTitle,
                                moduleTitle: moduleEntry.fields.moduleTitle,
                                moduleTitleRichText: moduleEntry.fields.moduleTitleRichText,
                                moduleSubtitleRichText: moduleEntry.fields.moduleSubtitleRichText,
                                typeList: moduleEntry.fields.typeList,
                                backgroundColor: moduleEntry.fields.backgroundColor,
                                imageUrl: imageAsset ? getImageUrl(imageAsset) : '',
                                mobileImageUrl: mobileImageAsset ? getImageUrl(mobileImageAsset) : '',
                                badge: badgeEntry ? this.mapBadge(badgeEntry, includes) : undefined,
                                action: actionEntry ? this.mapAction(actionEntry) : undefined,
                                isSponsored: moduleEntry.fields.isSponsored,
                                textCustomStyle: textCustomStyle ? this.mapStyle(textCustomStyle) : undefined,
                                textSubtitleCustomStyle: textSubtitleCustomStyle ? this.mapStyle(textSubtitleCustomStyle) : undefined,
                            };
                        }).filter(Boolean);

                        sections.push({
                            id: `module-section-${index}`,
                            type: 'module',
                            title: internalName,
                            items,
                            slider,
                            distanceBetweenElements,
                            topsort,
                        });
                    }

                    // Handle Shortcuts
                    if (typeOfContent === 'Shortcuts') {
                        const items = modules.map((shortcutRef: any) => {
                            const shortcutEntry = getEntryById(shortcutRef.sys?.id);
                            
                            if (!shortcutEntry || !shortcutEntry.fields) return null;

                            // El campo es shortcutImage y viene como array directo
                            const imageAsset = shortcutEntry.fields.shortcutImage?.[0] || 
                                getAssetById(
                                    shortcutEntry.fields.shortcutImage?.[0]?.sys?.id ||
                                    shortcutEntry.fields.image?.sys?.id
                                );
                            const actionEntry = shortcutEntry.fields.action?.sys?.id ? getEntryById(shortcutEntry.fields.action.sys.id) : null;

                            const item = {
                                internalNameTitle: shortcutEntry.fields.internalNameTitle,
                                shortcutTitle: actionEntry?.fields?.actionText || shortcutEntry.fields.internalNameTitle,
                                imageUrl: imageAsset ? getImageUrl(imageAsset) : '',
                                action: actionEntry ? this.mapAction(actionEntry) : undefined,
                                backgroundColor: shortcutEntry.fields.backgroundColor,
                                rounded: shortcutEntry.fields.rounded,
                                imageAsBackground: shortcutEntry.fields.imageAsBackground,
                            };
                            
                            return item;
                        }).filter(Boolean);

                        sections.push({
                            id: `shortcut-section-${index}`,
                            type: 'shortcut',
                            title: internalName,
                            items,
                            slider,
                            distanceBetweenElements,
                        });
                    }

                    // Handle Banners carousel
                    if (typeOfContent === 'Banners') {
                        const bannerItems = modules.map((bannerRef: any) => {
                            const bannerEntry = getEntryById(bannerRef.sys?.id);
                            if (!bannerEntry || !bannerEntry.fields) return null;

                            const desktopImage = getAssetById(bannerEntry.fields.desktopImage?.sys?.id);
                            const tabletImage = getAssetById(bannerEntry.fields.tabletImage?.sys?.id);
                            const mobileImage = getAssetById(bannerEntry.fields.mobileImagen?.sys?.id);
                            const actionEntry = bannerEntry.fields.action?.sys?.id ? getEntryById(bannerEntry.fields.action.sys.id) : null;

                            return {
                                internalNameTitle: bannerEntry.fields.internalNameTitle,
                                typeBanner: bannerEntry.fields.typeBanner,
                                bannerTitle: bannerEntry.fields.bannerTitle,
                                bannerDescription: bannerEntry.fields.bannerDescription,
                                backgroundColor: bannerEntry.fields.backgroundColor,
                                imageUrl: desktopImage ? getImageUrl(desktopImage) : '',
                                tabletImageUrl: tabletImage ? getImageUrl(tabletImage) : '',
                                mobileImageUrl: mobileImage ? getImageUrl(mobileImage) : '',
                                action: actionEntry ? this.mapAction(actionEntry) : undefined,
                            };
                        }).filter(Boolean);

                        sections.push({
                            id: `banner-carousel-${index}`,
                            type: 'banner-carousel',
                            title: internalName,
                            items: bannerItems,
                            slider,
                        });
                    }

                    // Handle Coupons
                    if (typeOfContent === 'Coupons') {
                        const items = modules.map((couponRef: any) => {
                            const couponEntry = getEntryById(couponRef.sys?.id);
                            if (!couponEntry || !couponEntry.fields) return null;

                            const referenceImage = getAssetById(couponEntry.fields.referenceImage?.sys?.id);
                            const actionEntry = couponEntry.fields.action?.sys?.id ? getEntryById(couponEntry.fields.action.sys.id) : null;

                            return {
                                internalName: couponEntry.fields.internalName,
                                couponTitle: couponEntry.fields.couponTitle,
                                couponDescription: couponEntry.fields.couponDescription,
                                expirationDate: couponEntry.fields.expirationDate,
                                coupon: couponEntry.fields.coupon,
                                backgroundColorCoupon: couponEntry.fields.backgroundColorCoupon,
                                referenceImageUrl: referenceImage ? getImageUrl(referenceImage) : '',
                                isExclusive: couponEntry.fields.isExclusive,
                                action: actionEntry ? this.mapAction(actionEntry) : undefined,
                            };
                        }).filter(Boolean);

                        sections.push({
                            id: `coupon-section-${index}`,
                            type: 'coupon',
                            title: internalName,
                            items,
                            slider,
                        });
                    }
                }

                // Handle SearchProducts
                if (contentType === 'searchProducts') {
                    const redirectEntry = component.fields.redirect?.sys?.id ? getEntryById(component.fields.redirect.sys.id) : null;

                    sections.push({
                        id: `search-products-${index}`,
                        type: 'search-products',
                        searchProducts: {
                            internalName: component.fields.internalName,
                            title: component.fields.title,
                            queryField: component.fields.queryField,
                            mapField: component.fields.mapField,
                            hideUnavailableItems: component.fields.hideUnavailableItems,
                            maxItemsPerPage: component.fields.maxItemsPerPage,
                            slider: component.fields.slider,
                            redirect: redirectEntry ? this.mapAction(redirectEntry) : undefined,
                        },
                    });
                }

                // Handle BannerShoppable
                if (contentType === 'bannerShoppable') {
                    const bannerEntry = component.fields.banner?.sys?.id ? getEntryById(component.fields.banner.sys.id) : null;
                    const productsEntry = component.fields.products?.sys?.id ? getEntryById(component.fields.products.sys.id) : null;

                    if (bannerEntry) {
                        const desktopImage = getAssetById(bannerEntry.fields.desktopImage?.sys?.id);
                        const tabletImage = getAssetById(bannerEntry.fields.tabletImage?.sys?.id);
                        const mobileImage = getAssetById(bannerEntry.fields.mobileImagen?.sys?.id);
                        const actionEntry = bannerEntry.fields.action?.sys?.id ? getEntryById(bannerEntry.fields.action.sys.id) : null;

                        sections.push({
                            id: `banner-shoppable-${index}`,
                            type: 'banner-shoppable',
                            bannerData: {
                                internalNameTitle: bannerEntry.fields.internalNameTitle,
                                typeBanner: bannerEntry.fields.typeBanner,
                                bannerTitle: bannerEntry.fields.bannerTitle,
                                bannerDescription: bannerEntry.fields.bannerDescription,
                                backgroundColor: bannerEntry.fields.backgroundColor,
                                termsAndConditions: bannerEntry.fields.termsAndConditions,
                                textPosition: bannerEntry.fields.textPosition,
                                textPositionMobile: bannerEntry.fields.textPositionMobile,
                                titleColor: bannerEntry.fields.titleColor,
                                action: actionEntry ? this.mapAction(actionEntry) : undefined,
                                desktopImageUrl: desktopImage ? getImageUrl(desktopImage) : '',
                                tabletImageUrl: tabletImage ? getImageUrl(tabletImage) : '',
                                mobileImageUrl: mobileImage ? getImageUrl(mobileImage) : '',
                            },
                            searchProducts: productsEntry ? {
                                internalName: productsEntry.fields.internalName,
                                title: productsEntry.fields.title,
                                queryField: productsEntry.fields.queryField,
                                mapField: productsEntry.fields.mapField,
                                hideUnavailableItems: productsEntry.fields.hideUnavailableItems,
                                maxItemsPerPage: productsEntry.fields.maxItemsPerPage,
                                slider: productsEntry.fields.slider,
                            } : undefined,
                        });
                    }
                }

                // Handle PromotionalCarrusel
                if (contentType === 'promotionalCarrusel') {
                    const imageHeader = getAssetById(component.fields.imageHeader?.sys?.id);
                    const headerStyleEntry = component.fields.headerStyle?.sys?.id ? getEntryById(component.fields.headerStyle.sys.id) : null;
                    const redirectEntry = component.fields.redirect?.sys?.id ? getEntryById(component.fields.redirect.sys.id) : null;

                    const productTabs = (component.fields.productTabsCollection?.items || []).map((tabRef: any) => {
                        const tabEntry = getEntryById(tabRef.sys?.id);
                        if (!tabEntry) return null;
                        const tabRedirectEntry = tabEntry.fields.redirect?.sys?.id ? getEntryById(tabEntry.fields.redirect.sys.id) : null;
                        return {
                            internalName: tabEntry.fields.internalName,
                            title: tabEntry.fields.title,
                            queryField: tabEntry.fields.queryField,
                            mapField: tabEntry.fields.mapField,
                            hideUnavailableItems: tabEntry.fields.hideUnavailableItems,
                            maxItemsPerPage: tabEntry.fields.maxItemsPerPage,
                            slider: tabEntry.fields.slider,
                            redirect: tabRedirectEntry ? this.mapAction(tabRedirectEntry) : undefined,
                        };
                    }).filter(Boolean);

                    sections.push({
                        id: `promotional-carousel-${index}`,
                        type: 'promotional-carousel',
                        promotionalCarouselData: {
                            internalName: component.fields.internalName,
                            title: component.fields.title,
                            imageHeaderUrl: imageHeader ? getImageUrl(imageHeader) : '',
                            headerStyle: headerStyleEntry ? this.mapStyle(headerStyleEntry) : undefined,
                            redirect: redirectEntry ? this.mapAction(redirectEntry) : undefined,
                            productTabs,
                        },
                    });
                }

                // Handle Bloomreach
                if (contentType === 'bloomreach') {
                    sections.push({
                        id: `bloomreach-${index}`,
                        type: 'bloomreach',
                        bloomreachData: {
                            internalNameTitle: component.fields.internalNameTitle,
                            carouselTitle: component.fields.carouselTitle,
                            type: component.fields.type,
                            bloomreachHeaders: component.fields.bloomreachHeaders,
                            bloomreachId: component.fields.bloomreachId,
                            fillWithRandom: component.fields.fillWithRandom,
                            size: component.fields.size,
                            items: component.fields.items,
                            sliderSettings: component.fields.sliderSettings,
                        },
                    });
                }

                // Handle SeoText
                if (contentType === 'seoText') {
                    sections.push({
                        id: `seo-text-${index}`,
                        type: 'seo-text',
                        title: component.fields.title,
                        richTextContent: component.fields.content,
                        content: getRichTextContent(component.fields.content),
                    });
                }
            });
        }

        return {
            slug: getString(fields.slug),
            title,
            description,
            hero: heroData,
            sections,
            seo: {
                metaTitle,
                metaDescription,
            },
        };
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    private mapAction(actionEntry: any): Action {
        if (!actionEntry || !actionEntry.fields) return {};

        const styleEntry = actionEntry.fields.style?.sys?.id ? this.mapStyle(actionEntry.fields.style) : undefined;

        return {
            internalNameTitle: actionEntry.fields.internalNameTitle,
            actionType: actionEntry.fields.actionType,
            style: styleEntry,
            actionText: actionEntry.fields.actionText,
            desktopUrl: actionEntry.fields.desktopUrl,
            mobileUrl: actionEntry.fields.mobileUrl,
        };
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    private mapBadge(badgeEntry: any, includes: any): Badge {
        if (!badgeEntry || !badgeEntry.fields) return { text: '' };

        const imageAsset = includes?.Asset?.find((a: any) => a.sys.id === badgeEntry.fields.image?.sys?.id);
        const styleEntry = badgeEntry.fields.style?.sys?.id ?
            includes?.Entry?.find((e: any) => e.sys.id === badgeEntry.fields.style.sys.id) : null;

        return {
            text: badgeEntry.fields.text || '',
            imageUrl: imageAsset?.fields?.file?.url ? `https:${imageAsset.fields.file.url}` : undefined,
            style: styleEntry ? this.mapStyle(styleEntry) : undefined,
        };
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    private mapStyle(styleEntry: any): ActionStyle {
        if (!styleEntry || !styleEntry.fields) return {};

        return {
            backgroundColor: styleEntry.fields.backgroundColor,
            borderColor: styleEntry.fields.borderColor,
            textColor: styleEntry.fields.textColor,
            fontSize: styleEntry.fields.fontSize,
            fontWeight: styleEntry.fields.fontWeight,
            isActive: styleEntry.fields.isActive,
        };
    }

    private getMockHomePageContent(): HomePageContent {
        return {
            hero: {
                title: 'Welcome to Our Store',
                subtitle: 'Discover the best products for your needs',
                ctaText: 'Shop Now',
                ctaLink: '/products/all',
                backgroundImageUrl: 'https://placehold.co/1200x600?text=Hero+Image',
            },
            featuredCategories: {
                title: 'Featured Categories',
                description: 'Browse our most popular collections',
                items: [
                    {
                        title: 'Electronics',
                        imageUrl: 'https://placehold.co/400x300?text=Electronics',
                        link: '/products/electronics',
                    },
                    {
                        title: 'Clothing',
                        imageUrl: 'https://placehold.co/400x300?text=Clothing',
                        link: '/products/clothing',
                    },
                    {
                        title: 'Home & Garden',
                        imageUrl: 'https://placehold.co/400x300?text=Home',
                        link: '/products/home',
                    },
                ],
            },
            promotionalBanner: {
                text: 'Free shipping on orders over $50!',
                link: '/shipping-policy',
            },
        };
    }
}
