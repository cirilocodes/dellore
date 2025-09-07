import { Navigation } from "@/components/navigation";
import { HeroBrand } from "@/components/hero-brand";
import { BrandVision } from "@/components/brand-vision";
import { FeaturedCollections } from "@/components/featured-collections";
import { Footer } from "@/components/footer";

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <HeroBrand />
      <BrandVision />
      <FeaturedCollections />
      <Footer />
    </div>
  );
}