import { ShoppingCartItem } from './ShoppingCartItem';
import { Money, createMoney } from '../value-objects/Money';
import { Product } from './Product';

/**
 * ShoppingCart - Rich Domain Entity
 * Encapsulates cart business logic and invariants
 */
export class ShoppingCart {
    private static readonly MAX_ITEMS = 50;
    private static readonly MAX_QUANTITY_PER_PRODUCT = 99;

    private constructor(
        private _items: ShoppingCartItem[],
        private _total: Money,
        private _totalItems: number
    ) {}

    /**
     * Factory method to create an empty cart
     */
    static createEmpty(): ShoppingCart {
        return new ShoppingCart([], createMoney(0), 0);
    }

    /**
     * Factory method to restore cart from storage
     */
    static restore(items: ShoppingCartItem[], total: Money, totalItems: number): ShoppingCart {
        return new ShoppingCart(items, total, totalItems);
    }

    /**
     * Add a product to the cart
     */
    addProduct(product: Product, quantity: number): void {
        this.validateQuantity(quantity);

        const existingItem = this._items.find(item => item.productId === product.id);

        if (existingItem) {
            const newQuantity = existingItem.quantity + quantity;
            
            if (newQuantity > ShoppingCart.MAX_QUANTITY_PER_PRODUCT) {
                throw new Error(`Cannot add more than ${ShoppingCart.MAX_QUANTITY_PER_PRODUCT} units of the same product`);
            }

            existingItem.updateQuantity(newQuantity);
        } else {
            if (this._items.length >= ShoppingCart.MAX_ITEMS) {
                throw new Error(`Cart is full. Maximum ${ShoppingCart.MAX_ITEMS} different products allowed`);
            }

            const newItem = ShoppingCartItem.create(product, quantity);
            this._items.push(newItem);
        }

        this.recalculate();
    }

    /**
     * Remove a product from the cart
     */
    removeProduct(productId: string): void {
        const initialLength = this._items.length;
        this._items = this._items.filter(item => item.productId !== productId);

        if (this._items.length === initialLength) {
            throw new Error('Product not found in cart');
        }

        this.recalculate();
    }

    /**
     * Update quantity of a product in the cart
     */
    updateProductQuantity(productId: string, quantity: number): void {
        if (quantity === 0) {
            this.removeProduct(productId);
            return;
        }

        this.validateQuantity(quantity);

        if (quantity > ShoppingCart.MAX_QUANTITY_PER_PRODUCT) {
            throw new Error(`Maximum quantity per product is ${ShoppingCart.MAX_QUANTITY_PER_PRODUCT}`);
        }

        const item = this._items.find(item => item.productId === productId);
        
        if (!item) {
            throw new Error('Product not found in cart');
        }

        item.updateQuantity(quantity);
        this.recalculate();
    }

    /**
     * Clear all items from cart
     */
    clear(): void {
        this._items = [];
        this.recalculate();
    }

    /**
     * Check if cart is empty
     */
    isEmpty(): boolean {
        return this._items.length === 0;
    }

    /**
     * Get cart item by product ID
     */
    getItem(productId: string): ShoppingCartItem | undefined {
        return this._items.find(item => item.productId === productId);
    }

    /**
     * Check if product is in cart
     */
    hasProduct(productId: string): boolean {
        return this._items.some(item => item.productId === productId);
    }

    // Getters
    get items(): readonly ShoppingCartItem[] {
        return [...this._items]; // Return copy to maintain encapsulation
    }

    get total(): Money {
        return this._total;
    }

    get totalItems(): number {
        return this._totalItems;
    }

    /**
     * Recalculate cart totals
     */
    private recalculate(): void {
        const totalAmount = this._items.reduce((sum, item) => sum + item.subtotal.amount, 0);
        this._total = createMoney(totalAmount, this._items[0]?.subtotal.currency || 'USD');
        this._totalItems = this._items.reduce((sum, item) => sum + item.quantity, 0);
    }

    /**
     * Validate quantity is positive
     */
    private validateQuantity(quantity: number): void {
        if (!Number.isInteger(quantity)) {
            throw new Error('Quantity must be an integer');
        }

        if (quantity <= 0) {
            throw new Error('Quantity must be greater than 0');
        }
    }

    /**
     * Convert to plain object for serialization
     */
    toJSON(): {
        items: ReturnType<ShoppingCartItem['toJSON']>[];
        total: Money;
        totalItems: number;
    } {
        return {
            items: this._items.map(item => item.toJSON()),
            total: this._total,
            totalItems: this._totalItems,
        };
    }
}
