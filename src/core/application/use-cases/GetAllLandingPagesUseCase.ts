import { ContentManagementPort } from '../ports/ContentManagementPort';
import { LandingPage } from '../../domain/content/LandingPage';

export class GetAllLandingPagesUseCase {
    constructor(private readonly cmsPort: ContentManagementPort) { }

    async execute(): Promise<LandingPage[]> {
        return this.cmsPort.getAllLandingPages();
    }
}
