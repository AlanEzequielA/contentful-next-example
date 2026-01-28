import React from 'react';
import Link from 'next/link';
import styles from './CategorySidebar.module.css';

interface Category {
    id: string;
    name: string;
    slug: string;
    count?: number;
    subcategories?: {
        id: string;
        name: string;
        slug: string;
        count?: number;
    }[];
}

interface CategorySidebarProps {
    categories: Category[];
    currentCategory: string;
    currentSubcategory?: string;
}

export const CategorySidebar: React.FC<CategorySidebarProps> = ({ 
    categories, 
    currentCategory,
    currentSubcategory 
}) => {
    return (
        <aside className={styles.categorySidebar}>
            <h3>Categories</h3>
            <ul className={styles.categoryList}>
                <li>
                    <Link
                        href="/all/c"
                        className={currentCategory === 'all' ? styles.active : ''}
                    >
                        All Products
                    </Link>
                </li>
                {categories.map((category) => (
                    <li key={category.id}>
                        <Link
                            href={`/${category.slug}/c`}
                            className={currentCategory === category.slug && !currentSubcategory ? styles.active : ''}
                        >
                            {category.name}
                            {category.count !== undefined && (
                                <span className={styles.categoryCount}>({category.count})</span>
                            )}
                        </Link>
                        
                        {/* Subcategories */}
                        {category.subcategories && category.subcategories.length > 0 && 
                            currentCategory === category.slug && (
                            <ul className={styles.subcategoryList}>
                                {category.subcategories.map((sub) => (
                                    <li key={sub.id}>
                                        <Link
                                            href={`/${category.slug}/${sub.slug}/c`}
                                            className={currentSubcategory === sub.slug ? styles.active : ''}
                                        >
                                            {sub.name}
                                            {sub.count !== undefined && (
                                                <span className={styles.categoryCount}>({sub.count})</span>
                                            )}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </li>
                ))}
            </ul>
        </aside>
    );
};
