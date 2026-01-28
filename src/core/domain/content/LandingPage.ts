import { Document } from '@contentful/rich-text-types';

export interface LandingPageHero {
    title: string;
    subtitle?: string;
    description?: string;
    ctaText?: string;
    ctaLink?: string;
    backgroundImageUrl?: string;
    imageUrl?: string;
}

export interface BadgeStyle {
    backgroundColor?: string;
    borderColor?: string;
    textColor?: string;
    fontSize?: string;
    fontWeight?: string;
}

export interface Badge {
    text: string;
    imageUrl?: string;
    style?: BadgeStyle;
}

export interface ActionStyle {
    backgroundColor?: string;
    borderColor?: string;
    textColor?: string;
    fontSize?: string;
    fontWeight?: string;
    isActive?: boolean;
}

export interface Action {
    internalNameTitle?: string;
    actionType?: string;
    style?: ActionStyle;
    actionText?: string;
    desktopUrl?: string;
    mobileUrl?: string;
}

export interface SliderConfig {
    internalName?: string;
    itemsPerPage?: number;
    infinite?: boolean;
    showNavigationArrows?: string;
    showPaginationDots?: string;
    centerMode?: boolean;
}

export interface ModuleItem {
    internalNameTitle?: string;
    moduleTitle?: string;
    moduleTitleRichText?: Document;
    moduleSubtitleRichText?: Document;
    typeList?: string;
    backgroundColor?: string;
    imageUrl?: string;
    mobileImageUrl?: string;
    badge?: Badge;
    action?: Action;
    isSponsored?: boolean;
    textCustomStyle?: ActionStyle;
    textSubtitleCustomStyle?: ActionStyle;
}

export interface ShortcutItem {
    internalNameTitle?: string;
    shortcutTitle?: string;
    imageUrl?: string;
    action?: Action;
    backgroundColor?: string;
    rounded?: boolean;
    imageAsBackground?: boolean;
}

export interface CouponItem {
    internalName?: string;
    couponTitle?: string;
    couponDescription?: Document;
    expirationDate?: string;
    coupon?: string;
    backgroundColorCoupon?: string;
    referenceImageUrl?: string;
    isExclusive?: boolean;
    action?: Action;
}

export interface SearchProductsConfig {
    internalName?: string;
    title?: string;
    queryField?: string;
    mapField?: string;
    hideUnavailableItems?: boolean;
    maxItemsPerPage?: number;
    slider?: SliderConfig;
    redirect?: Action;
}

export interface TopsortConfig {
    slots?: number;
    slotId?: string;
}

export interface LandingPageSection {
    id: string;
    type: 'hero' | 'content' | 'grid' | 'banner' | 'custom' | 'module' | 'skinny-banner' | 'default-banner' |
          'shortcut' | 'coupon' | 'banner-carousel' | 'search-products' | 'banner-shoppable' |
          'promotional-carousel' | 'hero-section' | 'bloomreach' | 'seo-text';
    title?: string;
    content?: string;
    richTextContent?: Document;
    imageUrl?: string;
    mobileImageUrl?: string;
    tabletImageUrl?: string;
    items?: Array<ModuleItem | ShortcutItem | CouponItem>;
    backgroundColor?: string;
    ctaText?: string;
    ctaLink?: string;
    badge?: Badge;
    textColor?: string;
    textPosition?: 'left' | 'center' | 'right' | 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
    action?: Action;
    termsAndConditions?: string;
    slider?: SliderConfig;
    distanceBetweenElements?: number;
    searchProducts?: SearchProductsConfig;
    bannerData?: BannerData;
    heroSectionData?: HeroSectionData;
    promotionalCarouselData?: PromotionalCarouselData;
    bloomreachData?: BloomreachData;
    topsort?: TopsortConfig;
}

export interface BannerData {
    internalNameTitle?: string;
    typeBanner?: string;
    bannerTitle?: Document;
    bannerDescription?: Document;
    backgroundColor?: string;
    termsAndConditions?: string;
    textPosition?: string;
    textPositionMobile?: string;
    titleColor?: string;
    action?: Action;
    desktopImageUrl?: string;
    tabletImageUrl?: string;
    mobileImageUrl?: string;
}

export interface HeroSectionData {
    internalNameTitle?: string;
    heroActionMainImages?: Array<{
        internalNameTitle?: string;
        imageUrl?: string;
        action?: Action;
    }>;
    heroActionModules?: Array<{
        internalNameTitle?: string;
        imageUrl?: string;
        titleDescription?: string;
        imagePosition?: string;
        backgroundColor?: string;
        badge?: Badge;
        action?: Action;
    }>;
    heroActionMainImageSlider?: SliderConfig;
    heroActionModuleSlider?: SliderConfig;
}

export interface PromotionalCarouselData {
    internalName?: string;
    title?: string;
    imageHeaderUrl?: string;
    headerStyle?: ActionStyle;
    redirect?: Action;
    productTabs?: Array<SearchProductsConfig>;
}

export interface BloomreachData {
    internalNameTitle?: string;
    carouselTitle?: Document;
    type?: string;
    bloomreachHeaders?: string[];
    bloomreachId?: string;
    fillWithRandom?: boolean;
    size?: number;
    items?: any;
    sliderSettings?: SliderConfig;
}

export interface LandingPage {
    slug: string;
    title: string;
    description?: string;
    hero?: LandingPageHero;
    sections: LandingPageSection[];
    seo?: {
        metaTitle?: string;
        metaDescription?: string;
        metaKeywords?: string;
        imageUrl?: string;
        canonicalUrl?: string;
        viewport?: string;
    };
}
