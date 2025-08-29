export function BrandStory() {
  return (
    <section className="py-24 bg-card">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="order-2 lg:order-1">
            <img 
              src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=600" 
              alt="Artisan crafting luxury fashion items" 
              className="rounded-lg shadow-2xl w-full h-auto hover-lift" 
              data-testid="image-brand-story"
            />
          </div>
          <div className="order-1 lg:order-2 space-y-8">
            <div>
              <h2 className="text-4xl md:text-5xl font-display font-light mb-6" data-testid="text-heritage-title">
                Our Heritage
              </h2>
              <div className="w-24 h-1 brand-gradient mb-8"></div>
            </div>
            <p className="text-lg text-muted-foreground leading-relaxed" data-testid="text-heritage-description-1">
              Founded on the principles of exceptional craftsmanship and timeless elegance, 
              Dellore represents the perfect fusion of traditional techniques and contemporary design. 
              Each piece is born from a deep respect for artisanal heritage.
            </p>
            <p className="text-lg text-muted-foreground leading-relaxed" data-testid="text-heritage-description-2">
              Our journey began with a simple belief: that luxury should be sustainable, 
              beautiful, and meaningful. We partner with skilled artisans who share our 
              commitment to excellence and ethical practices.
            </p>
            
            <div className="grid grid-cols-3 gap-8 pt-8">
              <div className="text-center" data-testid="stat-years">
                <div className="text-3xl font-display font-light text-accent">15+</div>
                <div className="text-sm text-muted-foreground">Years of Excellence</div>
              </div>
              <div className="text-center" data-testid="stat-artisans">
                <div className="text-3xl font-display font-light text-accent">50+</div>
                <div className="text-sm text-muted-foreground">Master Artisans</div>
              </div>
              <div className="text-center" data-testid="stat-sourcing">
                <div className="text-3xl font-display font-light text-accent">100%</div>
                <div className="text-sm text-muted-foreground">Ethical Sourcing</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
