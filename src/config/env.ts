/**
 * Environment configuration with validation
 * Ensures all required environment variables are present
 */

interface EnvConfig {
  // Contentful
  contentful: {
    spaceId?: string;
    deliveryToken?: string;
    previewToken?: string;
    usePreview: boolean;
  };
  // Algolia
  algolia: {
    appId?: string;
    searchApiKey?: string;
    indexName: string;
  };
  // App
  app: {
    nodeEnv: string;
    isDevelopment: boolean;
    isProduction: boolean;
  };
}

class EnvironmentValidator {
  private errors: string[] = [];
  private warnings: string[] = [];

  /**
   * Validates and returns the environment configuration
   */
  validate(): EnvConfig {
    const config: EnvConfig = {
      contentful: {
        spaceId: process.env.CONTENTFUL_SPACE_ID,
        deliveryToken: process.env.CONTENTFUL_DELIVERY_TOKEN,
        previewToken: process.env.CONTENTFUL_PREVIEW_TOKEN,
        usePreview: process.env.CONTENTFUL_USE_PREVIEW === 'true',
      },
      algolia: {
        appId: process.env.NEXT_PUBLIC_ALGOLIA_APP_ID,
        searchApiKey: process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY,
        indexName: process.env.NEXT_PUBLIC_ALGOLIA_INDEX_NAME || 'products',
      },
      app: {
        nodeEnv: process.env.NODE_ENV || 'development',
        isDevelopment: process.env.NODE_ENV !== 'production',
        isProduction: process.env.NODE_ENV === 'production',
      },
    };

    // Validate Contentful
    if (!config.contentful.spaceId) {
      this.warnings.push('CONTENTFUL_SPACE_ID is not set. Using mock data.');
    }
    if (!config.contentful.deliveryToken && !config.contentful.previewToken) {
      this.warnings.push('CONTENTFUL_DELIVERY_TOKEN or CONTENTFUL_PREVIEW_TOKEN not set. Using mock data.');
    }
    if (config.contentful.usePreview && !config.contentful.previewToken) {
      this.warnings.push('CONTENTFUL_USE_PREVIEW is true but CONTENTFUL_PREVIEW_TOKEN is not set.');
    }

    // Validate Algolia
    if (!config.algolia.appId) {
      this.warnings.push('NEXT_PUBLIC_ALGOLIA_APP_ID is not set. Using mock data.');
    }
    if (!config.algolia.searchApiKey) {
      this.warnings.push('NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY is not set. Using mock data.');
    }

    // Log warnings and errors
    if (this.warnings.length > 0 && config.app.isDevelopment) {
      console.warn('⚠️  Environment Configuration Warnings:');
      this.warnings.forEach((warning) => console.warn(`   - ${warning}`));
      console.warn('   Check .env.local file and ensure all variables are set.\n');
    }

    if (this.errors.length > 0) {
      console.error('❌ Environment Configuration Errors:');
      this.errors.forEach((error) => console.error(`   - ${error}`));
      throw new Error('Invalid environment configuration. Please check your .env file.');
    }

    return config;
  }
}

// Validate and export configuration
const validator = new EnvironmentValidator();
export const env = validator.validate();

// Helper functions for type-safe access
export const getContentfulConfig = () => env.contentful;
export const getAlgoliaConfig = () => env.algolia;
export const isProduction = () => env.app.isProduction;
export const isDevelopment = () => env.app.isDevelopment;
