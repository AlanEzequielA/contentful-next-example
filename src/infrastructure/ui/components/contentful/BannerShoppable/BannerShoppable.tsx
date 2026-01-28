'use client';

import React from 'react';
import Image from 'next/image';
import { LandingPageSection } from '@/core/domain/content/LandingPage';
import { documentToReactComponents } from '@contentful/rich-text-react-renderer';
import { useSearchProducts } from '../../../hooks/useSearchProducts';
import { ProductGrid } from '@/infrastructure/ui/components/product/shared/ProductGrid';
import styles from './BannerShoppable.module.css';

export const BannerShoppable: React.FC<{ section: LandingPageSection }> = ({ section }) => {
    const { bannerData, searchProducts } = section;

    const { products, loading, error } = useSearchProducts({
        queryField: searchProducts?.queryField,
        maxItemsPerPage: searchProducts?.maxItemsPerPage || 12,
        enabled: !!searchProducts?.queryField,
    });

    if (!bannerData) return null;

    const positionClass = bannerData.textPosition || 'center';

    return (
        <section className={styles.bannerShoppable}>
            <div
                className={styles.bannerContainer}
                style={{ backgroundColor: bannerData.backgroundColor || '#f5f5f5' }}
            >
                {bannerData.desktopImageUrl && (
                    <Image
                        src={bannerData.desktopImageUrl}
                        alt={bannerData.internalNameTitle || 'Shoppable Banner'}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 100vw, 1200px"
                        className={styles.bannerImage}
                        priority
                    />
                )}

                <div
                    className={styles.contentOverlay}
                    data-position={positionClass}
                    style={{ color: bannerData.titleColor || 'white' }}
                >
                    {bannerData.bannerTitle && (
                        <div className={styles.bannerTitle}>
                            {documentToReactComponents(bannerData.bannerTitle)}
                        </div>
                    )}
                    {bannerData.bannerDescription && (
                        <div className={styles.bannerDescription}>
                            {documentToReactComponents(bannerData.bannerDescription)}
                        </div>
                    )}
                    {bannerData.action && (
                        <a
                            href={bannerData.action.desktopUrl || '#'}
                            className={styles.ctaButton}
                            style={{
                                backgroundColor: bannerData.action.style?.backgroundColor || '#fff',
                                color: bannerData.action.style?.textColor || '#000',
                            }}
                        >
                            {bannerData.action.actionText || 'Comprar ahora'}
                        </a>
                    )}
                </div>
            </div>

            {searchProducts && (
                <div className={styles.productsSection}>
                    {searchProducts.title && (
                        <h3 className={styles.productsTitle}>{searchProducts.title}</h3>
                    )}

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
            )}
        </section>
    );
};

export default BannerShoppable;
