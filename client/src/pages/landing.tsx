import { Navigation } from "@/components/navigation";
import { HeroBrand } from "@/components/hero-brand";
import { HeroSlideshow } from "@/components/hero-slideshow";
import { BrandVision } from "@/components/brand-vision";
import { FeaturedProducts } from "@/components/featured-products";
import { BrandStory } from "@/components/brand-story";
import { CollectionsPreview } from "@/components/collections-preview";
import { FashionRunway } from "@/components/fashion-runway";
import { Footer } from "@/components/footer";
import { useState } from "react";

export default function Landing() {
  const [showSlideshow, setShowSlideshow] = useState(true);

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      
      {/* Dynamic Hero Section */}
      <div className="relative">
        {showSlideshow ? <HeroSlideshow /> : <HeroBrand />}
        <button 
          className="absolute top-4 right-4 z-40 bg-black/20 backdrop-blur-sm text-white px-3 py-1 text-xs hover:bg-black/30 transition-all duration-300"
          onClick={() => setShowSlideshow(!showSlideshow)}
          data-testid="toggle-hero-view"
        >
          {showSlideshow ? 'Brand View' : 'Gallery'}
        </button>
      </div>
      
      <BrandVision />
      <FeaturedProducts />
      <BrandStory />
      <CollectionsPreview />
      <FashionRunway />
      <Footer />
    </div>
  );
}