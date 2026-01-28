// ...código movido desde CouponCarousel.tsx...
'use client';

import React from 'react';
import Image from 'next/image';
import { LandingPageSection, CouponItem } from '@/core/domain/content/LandingPage';
import { documentToReactComponents } from '@contentful/rich-text-react-renderer';
import styles from './CouponCarousel.module.css';

interface CouponCarouselProps {
    section: LandingPageSection;
}

export const CouponCarousel: React.FC<CouponCarouselProps> = ({ section }) => {
    const { title, items = [] } = section;

    if (!items.length) return null;

    return (
        <section className={styles.couponCarousel}>
            {title && <h2 className={styles.title}>{title}</h2>}

            <div className={styles.couponsGrid}>
                {items.map((item, index) => {
                    const coupon = item as CouponItem;
                    const uniqueKey = coupon.internalName || `coupon-${index}`;

                    return (
                        <div
                            key={uniqueKey}
                            className={styles.couponCard}
                            style={{ backgroundColor: coupon.backgroundColorCoupon || '#fff' }}
                        >
                            {coupon.isExclusive && (
                                <div className={styles.exclusiveBadge}>Exclusivo</div>
                            )}

                            {coupon.referenceImageUrl && (
                                <div className={styles.imageWrapper}>
                                    <Image
                                        src={coupon.referenceImageUrl}
                                        alt={coupon.couponTitle || 'Cupón'}
                                        fill
                                        sizes="(max-width: 768px) 100vw, 33vw"
                                        className={styles.couponImage}
                                    />
                                </div>
                            )}

                            <div className={styles.content}>
                                {coupon.couponTitle && (
                                    <h3 className={styles.couponTitle}>{coupon.couponTitle}</h3>
                                )}

                                {coupon.couponDescription && (
                                    <div className={styles.couponDescription}>
                                        {documentToReactComponents(coupon.couponDescription)}
                                    </div>
                                )}

                                {coupon.coupon && (
                                    <div className={styles.couponCode}>{coupon.coupon}</div>
                                )}

                                {coupon.expirationDate && (
                                    <div className={styles.expirationDate}>
                                        Válido hasta: {new Date(coupon.expirationDate).toLocaleDateString('es-MX')}
                                    </div>
                                )}

                                {coupon.action && (
                                    <a
                                        href={coupon.action.desktopUrl || '#'}
                                        className={styles.couponAction}
                                        style={{
                                            backgroundColor: coupon.action.style?.backgroundColor || '#007bff',
                                            color: coupon.action.style?.textColor || '#fff',
                                        }}
                                    >
                                        {coupon.action.actionText || 'Usar cupón'}
                                    </a>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
};

