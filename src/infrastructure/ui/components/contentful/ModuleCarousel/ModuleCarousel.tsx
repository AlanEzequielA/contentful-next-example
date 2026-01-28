// ...código movido desde ModuleCarousel.tsx...
'use client';

import React from 'react';
import Image from 'next/image';
import { LandingPageSection, ModuleItem } from '@/core/domain/content/LandingPage';
import { documentToReactComponents } from '@contentful/rich-text-react-renderer';
import styles from './ModuleCarousel.module.css';

interface ModuleCarouselProps {
    section: LandingPageSection;
}

export const ModuleCarousel: React.FC<ModuleCarouselProps> = ({ section }) => {
    const { title, items = [] } = section;

    if (!items.length) return null;

    return (
        <section className={styles.moduleCarousel}>
            {title && <h2 className={styles.title}>{title}</h2>}

            <div className={styles.modulesGrid}>
                {items.map((module, index) => {
                    const moduleItem = module as ModuleItem;
                    // Use unique identifier instead of index to avoid duplicate key warnings
                    const uniqueKey = moduleItem.internalNameTitle || moduleItem.moduleTitle || `module-${index}`;

                    return (
                        <div
                            key={uniqueKey}
                            className={styles.moduleCard}
                            style={{ backgroundColor: moduleItem.backgroundColor }}
                        >
                            {moduleItem.imageUrl && (
                                <div className={styles.imageWrapper}>
                                    <Image
                                        src={moduleItem.imageUrl}
                                        alt={moduleItem.moduleTitle || 'Module'}
                                        fill
                                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                        className={styles.moduleImage}
                                    />
                                </div>
                            )}

                            <div className={styles.content}>
                                {moduleItem.badge && (
                                    <div
                                        className={styles.badge}
                                        style={{
                                            backgroundColor: moduleItem.badge.style?.backgroundColor,
                                            color: moduleItem.badge.style?.textColor,
                                        }}
                                    >
                                        {moduleItem.badge.text}
                                    </div>
                                )}

                                {moduleItem.moduleTitleRichText && (
                                    <div
                                        className={styles.moduleTitle}
                                        style={{
                                            color: moduleItem.textCustomStyle?.textColor,
                                            fontSize: moduleItem.textCustomStyle?.fontSize,
                                        }}
                                    >
                                        {documentToReactComponents(moduleItem.moduleTitleRichText)}
                                    </div>
                                )}

                                {moduleItem.moduleSubtitleRichText && (
                                    <div
                                        className={styles.moduleSubtitle}
                                        style={{
                                            color: moduleItem.textSubtitleCustomStyle?.textColor,
                                            fontSize: moduleItem.textSubtitleCustomStyle?.fontSize,
                                        }}
                                    >
                                        {documentToReactComponents(moduleItem.moduleSubtitleRichText)}
                                    </div>
                                )}

                                {moduleItem.action && (
                                    <a
                                        href={moduleItem.action.desktopUrl || '#'}
                                        className={styles.moduleAction}
                                        style={{
                                            backgroundColor: moduleItem.action.style?.backgroundColor,
                                            color: moduleItem.action.style?.textColor,
                                        }}
                                    >
                                        {moduleItem.action.actionText || 'Ver más'}
                                    </a>
                                )}

                                {moduleItem.isSponsored && (
                                    <div className={styles.sponsoredBadge}>Patrocinado</div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
};


