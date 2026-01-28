// ...código movido desde HeroSection.tsx...
'use client';

import React from 'react';
import Image from 'next/image';
import { LandingPageSection } from '@/core/domain/content/LandingPage';
import styles from './HeroSection.module.css';

interface HeroSectionProps {
    section: LandingPageSection;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ section }) => {
    const { heroSectionData } = section;

    if (!heroSectionData) return null;

    const { heroActionMainImages = [], heroActionModules = [] } = heroSectionData;

    return (
        <section className={styles.heroSection}>
            {/* Main Images */}
            {heroActionMainImages.length > 0 && (
                <div className={styles.mainImagesContainer}>
                    {heroActionMainImages.map((image, index) => {
                        const uniqueKey = image.internalNameTitle || `hero-main-${index}`;
                        return (
                            <div key={uniqueKey} className={styles.mainImageWrapper}>
                                {image.action?.desktopUrl ? (
                                    <a
                                        href={image.action.desktopUrl}
                                        className={styles.imageLink}
                                        title={image.action.actionText || 'Ver más'}
                                    >
                                        {image.imageUrl && (
                                            <Image
                                                src={image.imageUrl}
                                                alt={image.internalNameTitle || 'Hero image'}
                                                fill
                                                sizes="100vw"
                                                className={styles.mainImage}
                                                priority={index === 0}
                                            />
                                        )}
                                    </a>
                                ) : (
                                    image.imageUrl && (
                                        <Image
                                            src={image.imageUrl}
                                            alt={image.internalNameTitle || 'Hero image'}
                                            fill
                                            sizes="100vw"
                                            className={styles.mainImage}
                                            priority={index === 0}
                                        />
                                    )
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Hero Modules */}
            {heroActionModules.length > 0 && (
                <div className={styles.modulesContainer}>
                    {heroActionModules.map((module, index) => {
                        const uniqueKey = module.internalNameTitle || module.titleDescription || `hero-module-${index}`;
                        return (
                            <div
                                key={uniqueKey}
                                className={styles.moduleCard}
                                style={{ backgroundColor: module.backgroundColor }}
                            >
                                {module.imageUrl && (
                                    <div className={styles.moduleImageWrapper}>
                                        <Image
                                            src={module.imageUrl}
                                            alt={module.titleDescription || 'Module image'}
                                            fill
                                            sizes="(max-width: 768px) 100vw, 50vw"
                                            className={styles.moduleImage}
                                        />
                                    </div>
                                )}

                                {module.titleDescription && (
                                    <h3 className={styles.moduleTitle}>
                                        {module.titleDescription}
                                    </h3>
                                )}

                                {module.badge && (
                                    <div
                                        className={styles.badge}
                                        style={{
                                            backgroundColor: module.badge.style?.backgroundColor,
                                            color: module.badge.style?.textColor,
                                        }}
                                    >
                                        {module.badge.text}
                                    </div>
                                )}

                                {module.action && (
                                    <a
                                        href={module.action.desktopUrl || '#'}
                                        className={styles.moduleAction}
                                        style={{
                                            backgroundColor: module.action.style?.backgroundColor,
                                            color: module.action.style?.textColor,
                                        }}
                                    >
                                        {module.action.actionText || 'Ver más'}
                                    </a>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
};

