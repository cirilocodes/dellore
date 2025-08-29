import { Navigation } from "@/components/navigation";
import { HeroBrand } from "@/components/hero-brand";
import { BrandVision } from "@/components/brand-vision";
import { FeaturedProducts } from "@/components/featured-products";
import { BrandStory } from "@/components/brand-story";
import { CollectionsPreview } from "@/components/collections-preview";
import { Footer } from "@/components/footer";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      <HeroBrand />
      <BrandVision />
      <FeaturedProducts />
      <BrandStory />
      <CollectionsPreview />
      <Footer />
    </div>
  );
}
