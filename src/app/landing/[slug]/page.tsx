import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLandingPageBySlugUseCase, getAllLandingPagesUseCase } from '../../../infrastructure/di/container';
import { LandingPageRenderer } from '../../../infrastructure/ui/components/contentful';
import './landing.css';

interface LandingPageProps {
    params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
    try {
        const landingPages = await getAllLandingPagesUseCase.execute();
        return landingPages.map((page) => ({
            slug: page.slug,
        }));
    } catch (error) {
        console.error('Error generating static params for landing pages:', error);
        return [];
    }
}

export async function generateMetadata({ params }: LandingPageProps): Promise<Metadata> {
    const { slug } = await params;
    const landingPage = await getLandingPageBySlugUseCase.execute(slug);

    if (!landingPage) {
        return {
            title: 'Página no encontrada',
        };
    }

    return {
        title: landingPage.seo?.metaTitle || landingPage.title,
        description: landingPage.seo?.metaDescription || landingPage.description,
        keywords: landingPage.seo?.metaKeywords,
    };
}

export default async function LandingPage({ params }: LandingPageProps) {
    const { slug } = await params;
    const landingPage = await getLandingPageBySlugUseCase.execute(slug);

    if (!landingPage) {
        notFound();
    }

    return (
        <main className="landing-page">
            <LandingPageRenderer landing={landingPage} />
        </main>
    );
}
