export interface HeroSection {
    title: string;
    subtitle: string;
    ctaText: string;
    ctaLink: string;
    backgroundImageUrl: string;
}

export interface FeaturedSection {
    title: string;
    description: string;
    items: Array<{
        title: string;
        imageUrl: string;
        link: string;
    }>;
}

export interface HomePageContent {
    hero: HeroSection;
    featuredCategories: FeaturedSection;
    promotionalBanner?: {
        text: string;
        link: string;
    };
}
