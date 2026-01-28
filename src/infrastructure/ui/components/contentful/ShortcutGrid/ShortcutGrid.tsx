// ...código movido desde ShortcutGrid.tsx...
'use client';

import React from 'react';
import Image from 'next/image';
import { LandingPageSection, ShortcutItem } from '@/core/domain/content/LandingPage';
import styles from './ShortcutGrid.module.css';

interface ShortcutGridProps {
    section: LandingPageSection;
}

export const ShortcutGrid: React.FC<ShortcutGridProps> = ({ section }) => {
    const { title, items = [], slider } = section;

    if (!items.length) return null;

    return (
        <section className={styles.shortcutGrid}>
            {title && <h2 className={styles.title}>{title}</h2>}

            <div className={slider ? styles.carousel : styles.grid}>
                {items.map((item, index) => {
                    const shortcut = item as ShortcutItem;
                    const uniqueKey = shortcut.internalNameTitle || shortcut.shortcutTitle || `shortcut-${index}`;
                    const content = (
                        <>
                            {shortcut.imageUrl && (
                                <div className={styles.imageWrapper}>
                                    <Image
                                        src={shortcut.imageUrl}
                                        alt={shortcut.shortcutTitle || 'Shortcut'}
                                        fill
                                        sizes="(max-width: 768px) 25vw, 15vw"
                                        className={styles.image}
                                        style={{ borderRadius: shortcut.rounded ? '50%' : '8px' }}
                                    />
                                </div>
                            )}
                            {shortcut.shortcutTitle && (
                                <span className={styles.label}>{shortcut.shortcutTitle}</span>
                            )}
                        </>
                    );

                    return shortcut.action?.desktopUrl ? (
                        <a
                            key={uniqueKey}
                            href={shortcut.action.desktopUrl}
                            className={styles.shortcut}
                            style={{ backgroundColor: shortcut.backgroundColor }}
                        >
                            {content}
                        </a>
                    ) : (
                        <div
                            key={uniqueKey}
                            className={styles.shortcut}
                            style={{ backgroundColor: shortcut.backgroundColor }}
                        >
                            {content}
                        </div>
                    );
                })}
            </div>
        </section>
    );
};


