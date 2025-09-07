import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";

export function HeroBrand() {
  const heroRef = useScrollAnimation();
  
  const scrollToNext = () => {
    window.scrollTo({
      top: window.innerHeight,
      behavior: 'smooth'
    });
  };

  return (
    <section 
      ref={heroRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden scroll-reveal"
    >
      {/* Luxe gradient background */}
      <div className="absolute inset-0 brand-gradient opacity-20"></div>
      <div className="absolute inset-0 bg-gradient-to-br from-background/80 via-background/60 to-card/40"></div>
      
      {/* Sophisticated floating elements */}
      <div className="absolute inset-0">
        <div className="absolute top-1/3 left-1/5 w-80 h-80 bg-gradient-radial from-dellore-champagne-gold/20 to-transparent rounded-full blur-3xl animate-float-gentle animate-luxe-glow"></div>
        <div className="absolute bottom-1/3 right-1/5 w-96 h-96 bg-gradient-radial from-dellore-warm-taupe/15 to-transparent rounded-full blur-3xl animate-float-gentle" style={{animationDelay: '-2s'}}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-radial from-dellore-soft-beige/10 to-transparent rounded-full blur-3xl animate-float-gentle" style={{animationDelay: '-4s'}}></div>
      </div>

      <div className="relative z-10 text-center max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* SVG Brand Logo */}
        <div className="animate-scale-in">
          <div className="mb-8">
            <img 
              src="/logo-wordmark.svg" 
              alt="Dellore" 
              className="h-24 md:h-32 lg:h-40 mx-auto text-foreground animate-text-shimmer"
              style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.1))' }}
              data-testid="logo-wordmark"
            />
          </div>
        </div>

        {/* Brand Vision Statement */}
        <div className="mt-16 animate-fade-in-up space-y-8" style={{animationDelay: '600ms'}}>
          <p className="text-2xl md:text-3xl lg:text-4xl font-display font-light text-muted-foreground max-w-3xl mx-auto leading-relaxed tracking-wide" data-testid="text-brand-vision">
            Where elegance meets innovation, crafting timeless pieces for the discerning modern individual
          </p>
          
          <div className="relative">
            <div className="absolute inset-0 brand-gradient rounded-full blur-xl opacity-30"></div>
            <div className="relative bg-gradient-to-r from-dellore-warm-taupe via-dellore-champagne-gold to-dellore-warm-taupe bg-clip-text text-transparent">
              <p className="text-xl font-medium tracking-[0.2em] font-display" data-testid="text-brand-values">
                LUXURY • CRAFTSMANSHIP • HERITAGE
              </p>
            </div>
          </div>
        </div>

        {/* Luxe CTA Buttons */}
        <div className="mt-20 flex flex-col sm:flex-row gap-8 justify-center animate-fade-in-up" style={{animationDelay: '1000ms'}}>
          <Button 
            size="lg"
            className="group bg-gradient-to-r from-dellore-warm-taupe to-dellore-champagne-gold text-dellore-matte-black px-12 py-6 text-lg font-medium rounded-full shadow-2xl hover:shadow-3xl transition-all duration-500 luxe-glow border border-dellore-champagne-gold/20"
            data-testid="button-explore-collections"
            onClick={() => window.location.href = '/collections'}
          >
            <span className="group-hover:tracking-wider transition-all duration-300">Explore Collections</span>
          </Button>
          <Button 
            variant="outline"
            size="lg"
            className="group border-2 border-dellore-warm-taupe text-dellore-warm-taupe px-12 py-6 text-lg font-medium rounded-full hover:bg-dellore-warm-taupe hover:text-dellore-soft-beige transition-all duration-500 backdrop-blur-sm"
            data-testid="button-our-story"
            onClick={scrollToNext}
          >
            <span className="group-hover:tracking-wider transition-all duration-300">Our Story</span>
          </Button>
        </div>
      </div>

      {/* Elegant scroll indicator */}
      <div className="absolute bottom-12 left-1/2 transform -translate-x-1/2 animate-fade-in-up" style={{animationDelay: '1400ms'}}>
        <button 
          onClick={scrollToNext}
          className="group flex flex-col items-center space-y-2 animate-bounce"
          data-testid="button-scroll-indicator"
        >
          <div className="w-px h-16 bg-gradient-to-b from-transparent via-dellore-warm-taupe to-transparent opacity-60"></div>
          <ChevronDown className="w-5 h-5 text-dellore-warm-taupe group-hover:text-dellore-champagne-gold transition-colors duration-300" />
          <span className="text-xs text-muted-foreground font-light tracking-widest opacity-60">SCROLL</span>
        </button>
      </div>
    </section>
  );
}
