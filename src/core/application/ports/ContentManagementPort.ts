import { HomePageContent } from '../../domain/content/HomePageContent';
import { LandingPage } from '../../domain/content/LandingPage';

/**
 * ContentManagementPort - Port for CMS content retrieval
 */
export interface ContentManagementPort {
    /**
     * Get home page content from CMS
     */
    getHomePageContent(): Promise<HomePageContent>;
    
    /**
     * Get landing page by slug
     */
    getLandingPageBySlug(slug: string): Promise<LandingPage | null>;
    
    /**
     * Get all landing pages
     */
    getAllLandingPages(): Promise<LandingPage[]>;
}
