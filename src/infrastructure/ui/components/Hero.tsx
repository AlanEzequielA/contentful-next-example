import React from 'react';
import { HeroSection } from '../../../core/domain/content/HomePageContent';
import Link from 'next/link';
import styles from './Hero.module.css';

interface HeroProps {
    data: HeroSection;
}

export const Hero: React.FC<HeroProps> = ({ data }) => {
    return (
        <section className={styles.hero} style={{ backgroundImage: `url(${data.backgroundImageUrl})` }}>
            <div className={styles.heroContent}>
                <h1>{data.title}</h1>
                <p>{data.subtitle}</p>
                <Link href={data.ctaLink} className={styles.ctaButton}>
                    {data.ctaText}
                </Link>
            </div>
        </section>
    );
};
