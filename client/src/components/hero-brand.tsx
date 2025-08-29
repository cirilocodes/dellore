import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";

export function HeroBrand() {
  const scrollToNext = () => {
    window.scrollTo({
      top: window.innerHeight,
      behavior: 'smooth'
    });
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background with subtle pattern */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-card to-muted opacity-50"></div>
      
      {/* Animated background elements */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-accent/5 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-float" style={{animationDelay: '-3s'}}></div>
      </div>

      <div className="relative z-10 text-center max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Brand Logo */}
        <div className="animate-fade-in">
          <h1 className="text-8xl md:text-9xl lg:text-[12rem] font-display font-light tracking-wider text-shadow diamond-accent" data-testid="text-brand-logo">
            Dellore
          </h1>
        </div>

        {/* Brand Vision Statement */}
        <div className="mt-12 animate-slide-up space-y-6" style={{animationDelay: '200ms'}}>
          <p className="text-xl md:text-2xl font-display font-light text-muted-foreground max-w-2xl mx-auto leading-relaxed" data-testid="text-brand-vision">
            Where elegance meets innovation, crafting timeless pieces for the discerning modern woman
          </p>
          
          <div className="brand-gradient bg-clip-text text-transparent">
            <p className="text-lg font-medium tracking-wide" data-testid="text-brand-values">
              LUXURY • CRAFTSMANSHIP • HERITAGE
            </p>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="mt-16 flex flex-col sm:flex-row gap-6 justify-center animate-slide-up" style={{animationDelay: '400ms'}}>
          <Button 
            size="lg"
            className="bg-primary text-primary-foreground px-8 py-4 text-lg font-medium hover:bg-primary/90 hover-lift"
            data-testid="button-explore-collections"
            onClick={() => window.location.href = '/collections'}
          >
            Explore Collections
          </Button>
          <Button 
            variant="outline"
            size="lg"
            className="border border-border text-foreground px-8 py-4 text-lg font-medium hover:bg-card hover-lift"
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
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce"
        data-testid="button-scroll-indicator"
      >
        <ChevronDown className="w-6 h-6 text-muted-foreground" />
      </button>
    </section>
  );
}
