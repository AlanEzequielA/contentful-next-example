import { ContentManagementPort } from '../ports/ContentManagementPort';
import { LandingPage } from '../../domain/content/LandingPage';

export class GetLandingPageBySlugUseCase {
    constructor(private readonly cmsPort: ContentManagementPort) { }

    async execute(slug: string): Promise<LandingPage | null> {
        return this.cmsPort.getLandingPageBySlug(slug);
    }
}
