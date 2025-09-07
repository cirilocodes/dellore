import { Button } from "@/components/ui/button";
import { useScrollAnimation, useStaggeredScrollAnimation } from "@/hooks/use-scroll-animation";

export function BrandVision() {
  const sectionRef = useScrollAnimation();
  const staggerRef = useStaggeredScrollAnimation();
  
  return (
    <section ref={sectionRef} className="py-32 bg-gradient-to-br from-dellore-soft-beige via-background to-dellore-champagne-gold/30 scroll-reveal">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div ref={staggerRef} className="grid md:grid-cols-2 gap-20 items-center">
          <div className="space-y-10 scroll-trigger">
            <h2 className="text-6xl md:text-7xl font-display font-light text-foreground leading-tight">
              Fashion
              <span className="block bg-gradient-to-r from-dellore-warm-taupe to-dellore-champagne-gold bg-clip-text text-transparent"> Reimagined</span>
            </h2>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-lg font-light tracking-wide" data-testid="text-brand-description">
              Where innovative design meets timeless elegance. Each garment is a masterpiece 
              of contemporary fashion, crafted with precision and passion to elevate your 
              personal style to extraordinary heights.
            </p>
            <div className="space-y-6">
              <div className="flex items-center space-x-4" data-testid="feature-handcrafted">
                <div className="w-3 h-3 bg-gradient-to-r from-dellore-warm-taupe to-dellore-champagne-gold rounded-full shadow-sm"></div>
                <span className="text-foreground font-medium tracking-wide">Innovative Tailoring</span>
              </div>
              <div className="flex items-center space-x-4" data-testid="feature-sustainable">
                <div className="w-3 h-3 bg-gradient-to-r from-dellore-warm-taupe to-dellore-champagne-gold rounded-full shadow-sm"></div>
                <span className="text-foreground font-medium tracking-wide">Premium Fabrics</span>
              </div>
              <div className="flex items-center space-x-4" data-testid="feature-timeless">
                <div className="w-3 h-3 bg-gradient-to-r from-dellore-warm-taupe to-dellore-champagne-gold rounded-full shadow-sm"></div>
                <span className="text-foreground font-medium tracking-wide">Contemporary Elegance</span>
              </div>
            </div>
          </div>
          <div className="relative scroll-trigger">
            <div className="relative overflow-hidden rounded-2xl shadow-2xl luxe-glow group">
              <img 
                src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&h=1000" 
                alt="Sophisticated fashion design and luxury clothing craftsmanship" 
                className="w-full h-auto group-hover:scale-105 transition-transform duration-700 ease-out" 
                data-testid="image-brand-vision"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-dellore-matte-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            </div>
            
            <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-gradient-to-br from-dellore-champagne-gold/30 to-dellore-warm-taupe/20 rounded-full blur-2xl animate-float-gentle"></div>
            <div className="absolute -top-8 -left-8 w-24 h-24 bg-gradient-to-br from-dellore-warm-taupe/20 to-dellore-champagne-gold/30 rounded-full blur-2xl animate-float-gentle" style={{animationDelay: '-2s'}}></div>
          </div>
        </div>
      </div>
    </section>
  );
}
