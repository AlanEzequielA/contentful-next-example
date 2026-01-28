import React from 'react';
import styles from './ProductListTitle.module.css';

interface ProductListTitleProps {
    title: string;
}

export function ProductListTitle({ title }: ProductListTitleProps) {
    return (
        <div className="plp-header-title">
            <h1 className={styles.title}>{title}</h1>
        </div>
    );
}
