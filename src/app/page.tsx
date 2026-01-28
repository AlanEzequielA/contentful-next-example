import { getHomePageContentUseCase, getAllLandingPagesUseCase } from '../infrastructure/di/container';
import { Hero } from '../infrastructure/ui/components/Hero';
import { FeaturedCategories } from '../infrastructure/ui/components/FeaturedCategories';
import { LandingPagesList } from '../infrastructure/ui/components/contentful';

export default async function Home() {
  // Temporalmente usando mock data hasta que se cree el content type 'homePage' en Contentful
  const content = {
    hero: {
      title: 'Bienvenido a HEB',
      subtitle: 'Descubre los mejores products',
      ctaText: 'Ver Productos',
      ctaLink: '/products/all',
      backgroundImageUrl: 'https://placehold.co/1200x600?text=Hero',
    },
    featuredCategories: {
      title: 'Categorías Destacadas',
      description: 'Explora nuestras categorías',
      items: [],
    },
  };
  
  const landingPages = await getAllLandingPagesUseCase.execute();

  return (
    <main>
      <Hero data={content.hero} />
      <FeaturedCategories data={content.featuredCategories} />
      <LandingPagesList landingPages={landingPages} />
    </main>
  );
}
