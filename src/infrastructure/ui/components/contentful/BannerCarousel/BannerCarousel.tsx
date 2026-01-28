'use client';

import React from 'react';
import Image from 'next/image';
import { LandingPageSection, BannerData } from '@/core/domain/content/LandingPage';
import { documentToReactComponents } from '@contentful/rich-text-react-renderer';
import styles from './BannerCarousel.module.css';

export const BannerCarousel: React.FC<{ section: LandingPageSection }> = ({ section }) => {
    const { title, items = [], slider } = section;

    if (!items.length) return null;

    const gridColumns = slider?.itemsPerPage
        ? { gridTemplateColumns: `repeat(${slider.itemsPerPage}, 1fr)` }
        : {};

    return (
        <section className={styles.bannerCarousel}>
            {title && <h2 className={styles.title}>{title}</h2>}

            <div className={styles.bannersGrid} style={gridColumns}>
                {items.map((item, index) => {
                    const banner = item as unknown as BannerData;
                    const uniqueKey = banner.internalNameTitle || `banner-${index}`;

                    return (
                        <div
                            key={uniqueKey}
                            className={styles.bannerCard}
                            style={{ backgroundColor: banner.backgroundColor || '#f5f5f5' }}
                        >
                            {banner.desktopImageUrl && (
                                <Image
                                    src={banner.desktopImageUrl}
                                    alt={banner.internalNameTitle || 'Banner'}
                                    fill
                                    sizes="(max-width: 768px) 100vw, 33vw"
                                    className={styles.bannerImage}
                                />
                            )}

                            {(banner.bannerTitle || banner.action) && (
                                <div className={styles.bannerOverlay}>
                                    {banner.bannerTitle && (
                                        <div className={styles.bannerTitle}>
                                            {documentToReactComponents(banner.bannerTitle)}
                                        </div>
                                    )}
                                    {banner.action && (
                                        <a
                                            href={banner.action.desktopUrl || '#'}
                                            className={styles.bannerAction}
                                            style={{
                                                backgroundColor: banner.action.style?.backgroundColor || '#fff',
                                                color: banner.action.style?.textColor || '#000',
                                            }}
                                        >
                                            {banner.action.actionText || 'Ver más'}
                                        </a>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </section>
    );
};

export default BannerCarousel;
