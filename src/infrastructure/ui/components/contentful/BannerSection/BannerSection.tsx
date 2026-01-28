// ...código movido desde BannerSection.tsx...
'use client';

import React from 'react';
import Image from 'next/image';
import { LandingPageSection } from '@/core/domain/content/LandingPage';
import { documentToReactComponents } from '@contentful/rich-text-react-renderer';
import styles from './BannerSection.module.css';

interface BannerSectionProps {
    section: LandingPageSection;
}

export const BannerSection: React.FC<BannerSectionProps> = ({ section }) => {
    const { bannerData, type } = section;

    if (!bannerData) return null;

    const isSkinny = type === 'skinny-banner';

    return (
        <section className={`${styles.bannerSection} ${isSkinny ? styles.skinny : styles.default}`}>
            <div
                className={styles.bannerContainer}
                style={{ backgroundColor: bannerData.backgroundColor }}
            >
                {/* Images */}
                <div className={styles.bannerImageWrapper}>
                    {bannerData.desktopImageUrl && (
                        <Image
                            src={bannerData.desktopImageUrl}
                            alt={bannerData.internalNameTitle || 'Banner'}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 100vw, 1200px"
                            className={styles.bannerImage}
                            priority
                        />
                    )}
                </div>

                {/* Text Content */}
                <div
                    className={styles.textContent}
                    data-position={bannerData.textPosition}
                    style={{ color: bannerData.titleColor }}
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
                            className={styles.bannerAction}
                            style={{
                                backgroundColor: bannerData.action.style?.backgroundColor,
                                color: bannerData.action.style?.textColor,
                                borderColor: bannerData.action.style?.borderColor,
                            }}
                        >
                            {bannerData.action.actionText || 'Ver más'}
                        </a>
                    )}
                </div>

                {/* Terms and Conditions */}
                {bannerData.termsAndConditions && (
                    <div className={styles.termsAndConditions}>
                        {bannerData.termsAndConditions}
                    </div>
                )}
            </div>
        </section>
    );
};


