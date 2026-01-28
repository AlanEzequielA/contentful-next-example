// ...código movido desde LandingPagesList.tsx...
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { LandingPage } from '@/core/domain/content/LandingPage';
import styles from './LandingPagesList.module.css';

interface LandingPagesListProps {
    landingPages: LandingPage[];
}

export function LandingPagesList({ landingPages }: LandingPagesListProps) {
    if (landingPages.length === 0) {
        return null;
    }

    return (
        <section className={styles.landingPagesSection}>
            <div className={styles.landingPagesContainer}>
                <h2>Descubre Nuestras Ofertas Especiales</h2>
                <div className={styles.landingPagesGrid}>
                    {landingPages.map((landing) => (
                        <Link 
                            key={landing.slug} 
                            href={`/landing/${landing.slug}`}
                            className={styles.landingPageCard}
                        >
                            {landing.hero?.imageUrl && (
                                <div className={styles.landingCardImage}>
                                    <Image
                                        src={landing.hero.imageUrl}
                                        alt={landing.title}
                                        fill
                                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                        style={{ objectFit: 'cover' }}
                                    />
                                </div>
                            )}
                            <div className={styles.landingCardContent}>
                                <h3>{landing.title}</h3>
                                {landing.description && (
                                    <p>{landing.description}</p>
                                )}
                                <span className={styles.landingCardCta}>
                                    Ver más →
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}

