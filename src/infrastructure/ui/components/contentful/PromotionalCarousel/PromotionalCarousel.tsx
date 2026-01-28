'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { LandingPageSection } from '@/core/domain/content/LandingPage';
import { useSearchProducts } from '../../../hooks/useSearchProducts';
import { ProductGrid } from '@/infrastructure/ui/components/product/shared/ProductGrid';
import styles from './PromotionalCarousel.module.css';

export const PromotionalCarousel: React.FC<{ section: LandingPageSection }> = ({ section }) => {
    const { promotionalCarouselData } = section;
    const [activeTabIndex, setActiveTabIndex] = useState(0);

    const activeTab = promotionalCarouselData?.productTabs?.[activeTabIndex];

    const { products, loading, error } = useSearchProducts({
        queryField: activeTab?.queryField,
        maxItemsPerPage: activeTab?.maxItemsPerPage || 12,
        enabled: !!activeTab?.queryField,
    });

    if (!promotionalCarouselData) return null;

    return (
        <section className={styles.promotionalCarousel}>
            {promotionalCarouselData.imageHeaderUrl && (
                <div className={styles.headerImage}>
                    <Image
                        src={promotionalCarouselData.imageHeaderUrl}
                        alt={promotionalCarouselData.title || 'Promotional Header'}
                        fill
                        sizes="(max-width: 768px) 100vw, 1200px"
                        className={styles.headerImageContent}
                    />
                </div>
            )}

            {promotionalCarouselData.title && (
                <h2
                    className={styles.title}
                    style={{ color: promotionalCarouselData.headerStyle?.textColor }}
                >
                    {promotionalCarouselData.title}
                </h2>
            )}

            {promotionalCarouselData.productTabs && promotionalCarouselData.productTabs.length > 0 && (
                <div className={styles.tabsContainer}>
                    <div className={styles.tabsNav}>
                        {promotionalCarouselData.productTabs.map((tab, index) => (
                            <button
                                key={tab.internalName || `tab-${index}`}
                                className={`${styles.tab} ${index === activeTabIndex ? styles.tabActive : styles.tabInactive}`}
                                onClick={() => setActiveTabIndex(index)}
                            >
                                {tab.title || `Tab ${index + 1}`}
                            </button>
                        ))}
                    </div>

                    <div className={styles.tabContent}>
                        {loading && (
                            <div className={styles.loadingState}>
                                <p>Cargando productos...</p>
                            </div>
                        )}

                        {error && (
                            <div className={styles.errorState}>
                                <p>{error}</p>
                            </div>
                        )}

                        {!loading && !error && products.length > 0 && (
                            <ProductGrid products={products} />
                        )}

                        {!loading && !error && products.length === 0 && (
                            <div className={styles.emptyState}>
                                <p>No se encontraron productos</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {promotionalCarouselData.redirect && (
                <div className={styles.redirectContainer}>
                    <a
                        href={promotionalCarouselData.redirect.desktopUrl || '#'}
                        className={styles.redirectButton}
                        style={{
                            backgroundColor: promotionalCarouselData.redirect.style?.backgroundColor || '#007bff',
                            color: promotionalCarouselData.redirect.style?.textColor || '#fff',
                        }}
                    >
                        {promotionalCarouselData.redirect.actionText || 'Ver más'}
                    </a>
                </div>
            )}
        </section>
    );
};

export default PromotionalCarousel;
