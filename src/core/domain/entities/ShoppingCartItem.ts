import { Product } from './Product';
import { Money, createMoney } from '../value-objects/Money';

/**
 * ShoppingCartItem - Rich Domain Entity
 * Represents a product in the shopping cart with quantity
 */
export class ShoppingCartItem {
    private constructor(
        private readonly _productId: string,
        private readonly _product: Product,
        private _quantity: number,
        private _subtotal: Money
    ) {}

    /**
     * Factory method to create a new cart item
     */
    static create(product: Product, quantity: number): ShoppingCartItem {
        if (quantity <= 0) {
            throw new Error('Quantity must be greater than 0');
        }

        if (!Number.isInteger(quantity)) {
            throw new Error('Quantity must be an integer');
        }

        const subtotal = createMoney(
            product.price.amount * quantity,
            product.price.currency
        );

        return new ShoppingCartItem(product.id, product, quantity, subtotal);
    }

    /**
     * Update the quantity of this item
     */
    updateQuantity(newQuantity: number): void {
        if (newQuantity <= 0) {
            throw new Error('Quantity must be greater than 0');
        }

        if (!Number.isInteger(newQuantity)) {
            throw new Error('Quantity must be an integer');
        }

        this._quantity = newQuantity;
        this._subtotal = createMoney(
            this._product.price.amount * newQuantity,
            this._product.price.currency
        );
    }

    /**
     * Increase quantity by amount
     */
    increaseQuantity(amount: number): void {
        this.updateQuantity(this._quantity + amount);
    }

    /**
     * Decrease quantity by amount
     */
    decreaseQuantity(amount: number): void {
        const newQuantity = this._quantity - amount;
        if (newQuantity < 0) {
            throw new Error('Quantity cannot be negative');
        }
        this.updateQuantity(newQuantity);
    }

    // Getters
    get productId(): string {
        return this._productId;
    }

    get product(): Product {
        return this._product;
    }

    get quantity(): number {
        return this._quantity;
    }

    get subtotal(): Money {
        return this._subtotal;
    }

    get unitPrice(): Money {
        return this._product.price;
    }

    /**
     * Convert to plain object for serialization
     */
    toJSON(): {
        id: string;
        product: Product;
        quantity: number;
        total: Money;
    } {
        return {
            id: this._productId,
            product: this._product,
            quantity: this._quantity,
            total: this._subtotal,
        };
    }
}
