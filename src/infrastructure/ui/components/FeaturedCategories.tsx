import React from 'react';
import { FeaturedSection } from '../../../core/domain/content/HomePageContent';
import Link from 'next/link';
import Image from 'next/image';

interface FeaturedCategoriesProps {
    data: FeaturedSection;
}

export const FeaturedCategories: React.FC<FeaturedCategoriesProps> = ({ data }) => {
    return (
        <section className="featured-categories">
            <h2>{data.title}</h2>
            <p>{data.description}</p>
            <div className="grid">
                {data.items.map((item, index) => (
                    <Link key={index} href={item.link} className="category-card">
                        <div style={{ position: 'relative', width: '100%', height: '300px' }}>
                            <Image
                                src={item.imageUrl}
                                alt={item.title}
                                fill
                                style={{ objectFit: 'cover', borderRadius: '8px' }}
                            />
                        </div>
                        <h3>{item.title}</h3>
                    </Link>
                ))}
            </div>
        </section>
    );
};
