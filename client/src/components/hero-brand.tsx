import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";
import { useScrollReveal } from "@/hooks/use-scroll-animation";

export function HeroBrand() {
  const heroRef = useScrollReveal();
  
  const scrollToNext = () => {
    window.scrollTo({
      top: window.innerHeight,
      behavior: 'smooth'
    });
  };

  return (
    <section 
      ref={heroRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden paint-splash-bg"
    >
      {/* Paint splash elements - inspired by the reference image */}
      <div className="absolute inset-0 paint-splash-bg"></div>
      
      {/* Subtle floating elements */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/6 w-64 h-64 bg-gradient-radial from-dellore-champagne-gold/10 to-transparent rounded-full blur-2xl animate-float"></div>
        <div className="absolute bottom-1/4 right-1/6 w-80 h-80 bg-gradient-radial from-dellore-warm-taupe/8 to-transparent rounded-full blur-2xl animate-float" style={{animationDelay: '-3s'}}></div>
      </div>

      <div className="relative z-10 text-center max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Dellore Brand Logo */}
        <div className="scroll-reveal-scale">
          <div className="mb-12">
            <img 
              src="/logo-wordmark.svg" 
              alt="Dellore" 
              className="h-20 md:h-28 lg:h-36 mx-auto text-dellore-matte-black"
              style={{ 
                filter: 'drop-shadow(0 8px 16px rgba(28, 28, 28, 0.15))'
              }}
              data-testid="logo-wordmark"
            />
          </div>
        </div>

        {/* Brand Vision Statement */}
        <div className="mt-16 space-y-12">
          <p className="scroll-reveal text-2xl md:text-3xl lg:text-4xl font-display font-light text-dellore-matte-black max-w-4xl mx-auto leading-relaxed" data-testid="text-brand-vision">
            Where elegance meets innovation, crafting timeless pieces for the discerning modern individual
          </p>
          
          <div className="scroll-reveal">
            <p className="text-lg font-medium tracking-[0.3em] font-display text-dellore-warm-taupe" data-testid="text-brand-values">
              LUXURY • CRAFTSMANSHIP • HERITAGE
            </p>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="mt-20 flex flex-col sm:flex-row gap-6 justify-center">
          <Button 
            size="lg"
            className="scroll-reveal bg-dellore-warm-taupe hover:bg-dellore-champagne-gold text-white px-10 py-4 text-lg font-medium transition-all duration-300 shadow-lg hover:shadow-xl"
            data-testid="button-explore-collections"
            onClick={() => window.location.href = '/collections'}
          >
            Explore Collections
          </Button>
          <Button 
            variant="outline"
            size="lg"
            className="scroll-reveal border-2 border-dellore-warm-taupe text-dellore-warm-taupe px-10 py-4 text-lg font-medium hover:bg-dellore-warm-taupe hover:text-white transition-all duration-300"
            data-testid="button-our-story"
            onClick={scrollToNext}
          >
            Our Story
          </Button>
        </div>
      </div>

      {/* Scroll indicator */}
      <button 
        onClick={scrollToNext}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce scroll-reveal"
        data-testid="button-scroll-indicator"
      >
        <ChevronDown className="w-6 h-6 text-dellore-warm-taupe hover:text-dellore-champagne-gold transition-colors duration-300" />
      </button>
    </section>
  );
}
