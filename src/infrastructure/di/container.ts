import { GetHomePageContentUseCase } from '../../core/application/use-cases/GetHomePageContentUseCase';
import { GetLandingPageBySlugUseCase } from '../../core/application/use-cases/GetLandingPageBySlugUseCase';
import { GetAllLandingPagesUseCase } from '../../core/application/use-cases/GetAllLandingPagesUseCase';
import { SearchProductsUseCase } from '../../core/application/use-cases/SearchProductsUseCase';
import { GetProductDetailUseCase } from '../../core/application/use-cases/GetProductDetailUseCase';
import { GetCategoryFacetsUseCase } from '../../core/application/use-cases/GetCategoryFacetsUseCase';
import { GetAllFacetsUseCase } from '../../core/application/use-cases/GetAllFacetsUseCase';
import { GetCartUseCase } from '../../core/application/use-cases/shopping-cart/GetCartUseCase';
import { AddToCartUseCase } from '../../core/application/use-cases/shopping-cart/AddToCartUseCase';
import { RemoveFromCartUseCase } from '../../core/application/use-cases/shopping-cart/RemoveFromCartUseCase';
import { UpdateCartQuantityUseCase } from '../../core/application/use-cases/shopping-cart/UpdateCartQuantityUseCase';
import { ClearCartUseCase } from '../../core/application/use-cases/shopping-cart/ClearCartUseCase';
import { ContentfulCmsAdapter } from '../adapters/ContentfulCmsAdapter';
import { AlgoliaProductAdapter } from '../adapters/AlgoliaProductAdapter';
import { LocalStorageCartAdapter } from '../adapters/LocalStorageCartAdapter';

const contentCmsAdapter = new ContentfulCmsAdapter();
const productRepository = new AlgoliaProductAdapter();
const cartStorage = new LocalStorageCartAdapter();

export const getHomePageContentUseCase = new GetHomePageContentUseCase(contentCmsAdapter);
export const getLandingPageBySlugUseCase = new GetLandingPageBySlugUseCase(contentCmsAdapter);
export const getAllLandingPagesUseCase = new GetAllLandingPagesUseCase(contentCmsAdapter);
export const searchProductsUseCase = new SearchProductsUseCase(productRepository);
export const getProductDetailUseCase = new GetProductDetailUseCase(productRepository);
export const getCategoryFacetsUseCase = new GetCategoryFacetsUseCase(productRepository);
export const getAllFacetsUseCase = new GetAllFacetsUseCase(productRepository);

export const getCartUseCase = new GetCartUseCase(cartStorage);
export const addToCartUseCase = new AddToCartUseCase(cartStorage);
export const removeFromCartUseCase = new RemoveFromCartUseCase(cartStorage);
export const updateCartQuantityUseCase = new UpdateCartQuantityUseCase(cartStorage);
export const clearCartUseCase = new ClearCartUseCase(cartStorage);
