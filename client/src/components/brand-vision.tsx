import { useScrollReveal } from "@/hooks/use-scroll-reveal";

export function BrandVision() {
  const sectionRef = useScrollReveal();
  
  return (
    <section ref={sectionRef} className="py-32 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-20 items-center">
          {/* Text Content */}
          <div className="fade-in-left">
            <h2 className="text-5xl md:text-6xl font-display font-light text-black mb-8 leading-tight">
              Crafted with
              <br />
              <em className="text-gray-500">Purpose</em>
            </h2>
            <p className="text-xl text-gray-600 leading-relaxed mb-12 max-w-lg">
              Every piece tells a story of exceptional craftsmanship, 
              sustainable practices, and timeless design that transcends seasons.
            </p>
            
            <div className="space-y-6 stagger">
              <div className="fade-in-up flex items-start space-x-4">
                <div className="w-1 h-1 bg-black rounded-full mt-3"></div>
                <div>
                  <h3 className="font-medium text-black mb-2">Sustainable Materials</h3>
                  <p className="text-gray-600">Ethically sourced fabrics and responsible production methods</p>
                </div>
              </div>
              <div className="fade-in-up flex items-start space-x-4">
                <div className="w-1 h-1 bg-black rounded-full mt-3"></div>
                <div>
                  <h3 className="font-medium text-black mb-2">Artisan Craftsmanship</h3>
                  <p className="text-gray-600">Hand-finished details by skilled artisans</p>
                </div>
              </div>
              <div className="fade-in-up flex items-start space-x-4">
                <div className="w-1 h-1 bg-black rounded-full mt-3"></div>
                <div>
                  <h3 className="font-medium text-black mb-2">Timeless Design</h3>
                  <p className="text-gray-600">Classic silhouettes with contemporary touches</p>
                </div>
              </div>
            </div>
          </div>

          {/* Image */}
          <div className="fade-in-right">
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                alt="Luxury fashion craftsmanship" 
                className="w-full h-[600px] object-cover luxury-hover"
                data-testid="image-brand-vision"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}