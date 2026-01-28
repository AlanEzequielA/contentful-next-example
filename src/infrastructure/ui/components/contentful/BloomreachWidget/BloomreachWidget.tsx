'use client';

import React from 'react';
import styles from './BloomreachWidget.module.css';
import { LandingPageSection } from '@/core/domain/content/LandingPage';
import { documentToReactComponents } from '@contentful/rich-text-react-renderer';

export const BloomreachWidget: React.FC<{ section: LandingPageSection }> = ({ section }) => {
    const { bloomreachData } = section;

    if (!bloomreachData) return null;

    return (
        <section className={styles.bloomreachWidget}>
            {bloomreachData.carouselTitle && (
                <div className={styles.titleContainer}>
                    {documentToReactComponents(bloomreachData.carouselTitle)}
                </div>
            )}

            <div className={styles.placeholder}>
                <h3 className={styles.widgetTitle}>Bloomreach Widget</h3>
                <p className={styles.widgetInfo}>Tipo: <span className={styles.widgetValue}>{bloomreachData.type}</span></p>
                <p className={styles.widgetInfo}>ID: <span className={styles.widgetValue}>{bloomreachData.bloomreachId}</span></p>
                <p className={styles.widgetDescription}>Este componente requiere integración con Bloomreach API</p>
            </div>
        </section>
    );
};

export default BloomreachWidget;
