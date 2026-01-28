'use client';

import React from 'react';
import { LandingPage, LandingPageSection } from '@/core/domain/content/LandingPage';
import { HeroSection } from '../HeroSection/HeroSection';
import { BannerSection } from '../BannerSection/BannerSection';
import { ModuleCarousel } from '../ModuleCarousel/ModuleCarousel';
import { ShortcutGrid } from '../ShortcutGrid/ShortcutGrid';
import { CouponCarousel } from '../CouponCarousel/CouponCarousel';
import { BannerCarousel } from '../BannerCarousel/BannerCarousel';
import { SearchProductsSection } from '../SearchProductsSection/SearchProductsSection';
import { BannerShoppable } from '../BannerShoppable/BannerShoppable';
import { PromotionalCarousel } from '../PromotionalCarousel/PromotionalCarousel';
import { BloomreachWidget } from '../BloomreachWidget/BloomreachWidget';
import { SeoTextSection } from '../SeoTextSection/SeoTextSection';

interface LandingPageRendererProps {
    landing: LandingPage;
}

export const LandingPageRenderer: React.FC<LandingPageRendererProps> = ({ landing }) => {
    const renderSection = (section: LandingPageSection) => {
        switch (section.type) {
            case 'hero-section':
                return <HeroSection key={section.id} section={section} />;

            case 'skinny-banner':
            case 'default-banner':
                return <BannerSection key={section.id} section={section} />;

            case 'module':
                return <ModuleCarousel key={section.id} section={section} />;

            case 'shortcut':
                return <ShortcutGrid key={section.id} section={section} />;

            case 'coupon':
                return <CouponCarousel key={section.id} section={section} />;

            case 'banner-carousel':
                return <BannerCarousel key={section.id} section={section} />;

            case 'search-products':
                return <SearchProductsSection key={section.id} section={section} />;

            case 'banner-shoppable':
                return <BannerShoppable key={section.id} section={section} />;

            case 'promotional-carousel':
                return <PromotionalCarousel key={section.id} section={section} />;

            case 'bloomreach':
                return <BloomreachWidget key={section.id} section={section} />;

            case 'seo-text':
                return <SeoTextSection key={section.id} section={section} />;

            default:
                console.warn(`Unknown section type: ${section.type}`);
                return null;
        }
    };

    return (
        <div className="landing-page">
            {landing.sections.map((section) => renderSection(section))}
        </div>
    );
};


