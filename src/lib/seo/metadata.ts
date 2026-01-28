import { Metadata } from 'next';
import { Product } from '../../core/domain/entities/Product';

interface SEOConfig {
  siteName: string;
  siteUrl: string;
  defaultImage: string;
  twitterHandle?: string;
}

const seoConfig: SEOConfig = {
  siteName: 'HexShop',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://hexshop.com',
  defaultImage: '/og-image.jpg',
  twitterHandle: '@hexshop',
};

/**
 * Generate metadata for product pages
 */
export function generateProductMetadata(product: Product): Metadata {
  const title = `${product.name} | ${seoConfig.siteName}`;
  const description = product.description.length > 160 
    ? `${product.description.substring(0, 157)}...` 
    : product.description;
  
  const image = product.images[0] || seoConfig.defaultImage;
  const url = `${seoConfig.siteUrl}/${product.slug}/p`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url,
      siteName: seoConfig.siteName,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: product.name,
        },
      ],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
      creator: seoConfig.twitterHandle,
    },
    alternates: {
      canonical: url,
    },
  };
}

/**
 * Generate metadata for category pages
 */
export function generateCategoryMetadata(
  categoryName: string,
  totalProducts: number
): Metadata {
  const title = `${categoryName} - ${totalProducts} productos | ${seoConfig.siteName}`;
  const description = `Explora nuestra colección de ${categoryName.toLowerCase()} con ${totalProducts} productos disponibles.`;
  const url = `${seoConfig.siteUrl}/productos/${categoryName.toLowerCase().replace(/\s+/g, '-')}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url,
      siteName: seoConfig.siteName,
      images: [
        {
          url: seoConfig.defaultImage,
          width: 1200,
          height: 630,
          alt: categoryName,
        },
      ],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [seoConfig.defaultImage],
      creator: seoConfig.twitterHandle,
    },
    alternates: {
      canonical: url,
    },
  };
}

/**
 * Generate JSON-LD structured data for products
 */
export function generateProductJsonLd(product: Product) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.images,
    sku: product.id,
    offers: {
      '@type': 'Offer',
      price: product.price.amount,
      priceCurrency: product.price.currency,
      availability: 'https://schema.org/InStock',
      url: `${seoConfig.siteUrl}/${product.slug}/p`,
    },
    brand: {
      '@type': 'Brand',
      name: seoConfig.siteName,
    },
  };
}
