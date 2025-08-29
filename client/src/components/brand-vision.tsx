import { Button } from "@/components/ui/button";

export function BrandVision() {
  return (
    <section className="py-24 bg-card">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <h2 className="text-5xl md:text-6xl font-display font-light text-foreground">
              Crafted for the
              <span className="brand-gradient bg-clip-text text-transparent"> Extraordinary</span>
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed" data-testid="text-brand-description">
              Every piece in our collection tells a story of meticulous attention to detail, 
              sourcing the finest materials from around the world, and working with artisans 
              who have perfected their craft over generations.
            </p>
            <div className="space-y-4">
              <div className="flex items-center space-x-3" data-testid="feature-handcrafted">
                <div className="w-2 h-2 bg-accent rounded-full"></div>
                <span className="text-foreground">Handcrafted Excellence</span>
              </div>
              <div className="flex items-center space-x-3" data-testid="feature-sustainable">
                <div className="w-2 h-2 bg-accent rounded-full"></div>
                <span className="text-foreground">Sustainable Luxury</span>
              </div>
              <div className="flex items-center space-x-3" data-testid="feature-timeless">
                <div className="w-2 h-2 bg-accent rounded-full"></div>
                <span className="text-foreground">Timeless Design</span>
              </div>
            </div>
          </div>
          <div className="relative">
            <img 
              src="https://images.unsplash.com/photo-1594736797933-d0501ba2fe65?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=1000" 
              alt="Elegant woman in sophisticated black attire" 
              className="rounded-lg shadow-2xl w-full h-auto hover-lift" 
              data-testid="image-brand-vision"
            />
            
            <div className="absolute -bottom-6 -right-6 w-24 h-24 brand-gradient rounded-full opacity-20"></div>
          </div>
        </div>
      </div>
    </section>
  );
}
