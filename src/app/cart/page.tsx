'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '../../infrastructure/ui/context/CartContext';
import { formatMoney } from '../../core/domain/value-objects/Money';
import styles from './cart.module.css';

export default function CartPage() {
    const { cart, removeFromCart, updateQuantity, isLoading } = useCart();

    if (isLoading) {
        return <div className={styles.cartContainer}>Loading cart...</div>;
    }

    if (!cart || cart.items.length === 0) {
        return (
            <div className={`${styles.cartContainer} ${styles.emptyCart}`}>
                <h1>Your Cart is Empty</h1>
                <p>Looks like you haven&apos;t added any items to your cart yet.</p>
                <Link href="/" className={styles.continueShoppingBtn}>
                    Start Shopping
                </Link>
            </div>
        );
    }

    return (
        <main className={styles.cartContainer}>
            <h1>Shopping Cart</h1>

            <div className={styles.cartLayout}>
                <div className={styles.cartItems}>
                    {cart.items.map((item) => (
                        <div key={item.productId} className={styles.cartItem}>
                            <div className={styles.cartItemImage}>
                                <Image
                                    src={item.product.images[0] || 'https://placehold.co/100x100?text=No+Image'}
                                    alt={item.product.name}
                                    width={100}
                                    height={100}
                                    style={{ objectFit: 'cover' }}
                                />
                            </div>

                            <div className={styles.cartItemDetails}>
                                <h3><Link href={`/${item.product.slug}/p`}>{item.product.name}</Link></h3>
                                <p className={styles.cartItemPrice}>{formatMoney(item.product.price)}</p>
                            </div>

                            <div className={styles.cartItemQuantity}>
                                <button
                                    onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                                    disabled={item.quantity <= 1}
                                >
                                    -
                                </button>
                                <span>{item.quantity}</span>
                                <button onClick={() => updateQuantity(item.productId, item.quantity + 1)}>
                                    +
                                </button>
                            </div>

                            <div className={styles.cartItemTotal}>
                                {formatMoney(item.subtotal)}
                            </div>

                            <button
                                className={styles.removeItemBtn}
                                onClick={() => removeFromCart(item.productId)}
                            >
                                ×
                            </button>
                        </div>
                    ))}
                </div>

                <div className={styles.cartSummary}>
                    <h2>Order Summary</h2>
                    <div className={styles.summaryRow}>
                        <span>Subtotal ({cart.totalItems} items)</span>
                        <span>{formatMoney(cart.total)}</span>
                    </div>
                    <div className={`${styles.summaryRow} ${styles.total}`}>
                        <span>Total</span>
                        <span>{formatMoney(cart.total)}</span>
                    </div>
                    <button className={styles.checkoutBtn}>
                        Proceed to Checkout
                    </button>
                </div>
            </div>
        </main>
    );
}
