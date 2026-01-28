'use client';

import React from 'react';
import Link from 'next/link';
import styles from './Footer/Footer.module.css';

export const Footer: React.FC = () => {
    return (
        <footer className={styles.mainFooter}>
            <div className={styles.footerContent}>
                <div className={styles.footerSection}>
                    <h3>HexShop</h3>
                    <p>Your premium destination for quality products. Built with modern architecture.</p>
                </div>

                <div className={styles.footerSection}>
                    <h3>Quick Links</h3>
                    <ul>
                        <li><Link href="/">Home</Link></li>
                        <li><Link href="/all/c">Catalog</Link></li>
                        <li><Link href="/cart">Cart</Link></li>
                        <li><Link href="/profile">My Profile</Link></li>
                    </ul>
                </div>

                <div className={styles.footerSection}>
                    <h3>Categories</h3>
                    <ul>
                        <li><Link href="/electronics/c">Electronics</Link></li>
                        <li><Link href="/clothing/c">Clothing</Link></li>
                        <li><Link href="/home/c">Home & Garden</Link></li>
                    </ul>
                </div>

                <div className={styles.footerSection}>
                    <h3>Newsletter</h3>
                    <p>Subscribe to get the latest updates.</p>
                    <form className={styles.newsletterForm} onSubmit={(e) => e.preventDefault()}>
                        <input type="email" placeholder="Enter your email" />
                        <button type="submit">Subscribe</button>
                    </form>
                </div>
            </div>

            <div className={styles.footerBottom}>
                <p>&copy; {new Date().getFullYear()} HexShop. All rights reserved.</p>
                <div className={styles.socialLinks}>
                    <span>Twitter</span>
                    <span>Instagram</span>
                    <span>Facebook</span>
                </div>
            </div>
        </footer>
    );
};
