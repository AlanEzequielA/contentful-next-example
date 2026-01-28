import { Money } from '../value-objects/Money';
import { Category } from './Category';

export interface Product {
    id: string;
    name: string;
    slug: string;
    description: string;
    price: Money;
    images: string[];
    category: Category;
}
