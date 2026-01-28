'use client';

import React from 'react';
import styles from './SeoTextSection.module.css';
import { LandingPageSection } from '@/core/domain/content/LandingPage';
import { documentToReactComponents } from '@contentful/rich-text-react-renderer';

export const SeoTextSection: React.FC<{ section: LandingPageSection }> = ({ section }) => {
    const { content, richTextContent } = section;

    if (!content && !richTextContent) return null;

    return (
        <section className={styles.seoTextSection}>
            {richTextContent ? (
                <div className={styles.content}>{documentToReactComponents(richTextContent)}</div>
            ) : (
                <div className={styles.content} dangerouslySetInnerHTML={{ __html: content || '' }} />
            )}
        </section>
    );
};

export default SeoTextSection;
