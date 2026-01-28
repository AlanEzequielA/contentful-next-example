'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { ShoppingCart } from '../../../core/domain/entities/ShoppingCart';
import { Product } from '../../../core/domain/entities/Product';
import {
    getCartUseCase,
    addToCartUseCase,
    removeFromCartUseCase,
    updateCartQuantityUseCase,
} from '../../di/container';
import { useToast } from './ToastContext';
import { normalizeError } from '../../../lib/errors/AppError';
import { logError } from '../../../lib/errors/errorLogger';

interface CartContextType {
    cart: ShoppingCart | null;
    addToCart: (product: Product, quantity: number) => Promise<void>;
    removeFromCart: (productId: string) => Promise<void>;
    updateQuantity: (productId: string, quantity: number) => Promise<void>;
    isLoading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [cart, setCart] = useState<ShoppingCart | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const toast = useToast();

    useEffect(() => {
        const loadCart = async () => {
            try {
                const loadedCart = await getCartUseCase.execute();
                setCart(loadedCart);
            } catch (error) {
                const appError = normalizeError(error);
                logError(appError, { method: 'loadCart' });
                toast.showError('No se pudo cargar el carrito');
            } finally {
                setIsLoading(false);
            }
        };

        loadCart();
    }, [toast]);

    const addToCart = async (product: Product, quantity: number) => {
        try {
            // Validation is now in use case
            const updatedCart = await addToCartUseCase.execute(product, quantity);
            setCart(updatedCart);
            toast.showSuccess(`${product.name} agregado al carrito`);
        } catch (error) {
            const appError = normalizeError(error);
            logError(appError, { method: 'addToCart', productId: product.id, quantity });
            toast.showError(appError.getUserMessage());
        }
    };

    const removeFromCart = async (productId: string) => {
        try {
            const updatedCart = await removeFromCartUseCase.execute(productId);
            setCart(updatedCart);
            toast.showSuccess('Producto eliminado del carrito');
        } catch (error) {
            const appError = normalizeError(error);
            logError(appError, { method: 'removeFromCart', productId });
            toast.showError(appError.getUserMessage());
        }
    };

    const updateQuantity = async (productId: string, quantity: number) => {
        try {
            // Validation is now in use case
            const updatedCart = await updateCartQuantityUseCase.execute(productId, quantity);
            setCart(updatedCart);
            toast.showSuccess('Cantidad actualizada');
        } catch (error) {
            const appError = normalizeError(error);
            logError(appError, { method: 'updateQuantity', productId, quantity });
            toast.showError(appError.getUserMessage());
        }
    };

    return (
        <CartContext.Provider
            value={{
                cart,
                addToCart,
                removeFromCart,
                updateQuantity,
                isLoading,
            }}
        >
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (context === undefined) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};
