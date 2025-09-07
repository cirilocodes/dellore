import { Button } from "@/components/ui/button";
import { useScrollReveal } from "@/hooks/use-scroll-animation";

export function BrandVision() {
  const sectionRef = useScrollReveal();
  
  return (
    <section ref={sectionRef} className="py-24 bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 gap-16 items-center stagger-reveal">
          <div className="space-y-8 scroll-reveal-left">
            <h2 className="text-5xl md:text-6xl font-display font-light text-foreground">
              Fashion
              <span className="bg-gradient-to-r from-dellore-warm-taupe to-dellore-champagne-gold bg-clip-text text-transparent"> Reimagined</span>
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed" data-testid="text-brand-description">
              Where innovative design meets timeless elegance. Each garment is a masterpiece 
              of contemporary fashion, crafted with precision and passion to elevate your 
              personal style to extraordinary heights.
            </p>
            <div className="space-y-4">
              <div className="flex items-center space-x-3" data-testid="feature-handcrafted">
                <div className="w-2 h-2 bg-dellore-warm-taupe rounded-full"></div>
                <span className="text-foreground">Innovative Tailoring</span>
              </div>
              <div className="flex items-center space-x-3" data-testid="feature-sustainable">
                <div className="w-2 h-2 bg-dellore-warm-taupe rounded-full"></div>
                <span className="text-foreground">Premium Fabrics</span>
              </div>
              <div className="flex items-center space-x-3" data-testid="feature-timeless">
                <div className="w-2 h-2 bg-dellore-warm-taupe rounded-full"></div>
                <span className="text-foreground">Contemporary Elegance</span>
              </div>
            </div>
          </div>
          <div className="relative scroll-reveal-right">
            <img 
              src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&h=1000" 
              alt="Sophisticated fashion design and luxury clothing craftsmanship" 
              className="rounded-lg shadow-2xl w-full h-auto hover:shadow-3xl transition-shadow duration-300" 
              data-testid="image-brand-vision"
            />
            <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-gradient-to-br from-dellore-champagne-gold/20 to-dellore-warm-taupe/20 rounded-full opacity-60"></div>
          </div>
        </div>
      </div>
    </section>
  );
}