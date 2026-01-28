import { ContentManagementPort } from '../ports/ContentManagementPort';
import { HomePageContent } from '../../domain/content/HomePageContent';

export class GetHomePageContentUseCase {
    constructor(private readonly cmsPort: ContentManagementPort) { }

    async execute(): Promise<HomePageContent> {
        return this.cmsPort.getHomePageContent();
    }
}
