'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import styles from './ImageGallery.module.css';

interface ImageGalleryProps {
    images: string[];
    productName: string;
}

export function ImageGallery({ images, productName }: ImageGalleryProps) {
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);

    return (
        <div className={styles.pdpImageGallery}>
            {/* Thumbnails on the left */}
            <div className={styles.pdpThumbnails}>
                {images.map((image, index) => (
                    <button
                        key={index}
                        className={`${styles.pdpThumbnail} ${index === selectedImageIndex ? styles.active : ''}`}
                        onClick={() => setSelectedImageIndex(index)}
                    >
                        <Image
                            src={image}
                            alt={`${productName} - imagen ${index + 1}`}
                            width={80}
                            height={80}
                            style={{ objectFit: 'cover' }}
                        />
                    </button>
                ))}
            </div>

            {/* Main image on the right */}
            <div className={styles.pdpImageMain}>
                <Image
                    src={images[selectedImageIndex] || 'https://placehold.co/600x600?text=No+Image'}
                    alt={productName}
                    width={600}
                    height={600}
                    style={{ objectFit: 'contain' }}
                    priority
                />
            </div>
        </div>
    );
}
