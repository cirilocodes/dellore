import { useState, useEffect } from "react";

export function BrandStory() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    const handleMouseMove = (e: MouseEvent) => {
      const rect = document.getElementById('brand-story')?.getBoundingClientRect();
      if (rect) {
        setMousePosition({
          x: ((e.clientX - rect.left) / rect.width - 0.5) * 20,
          y: ((e.clientY - rect.top) / rect.height - 0.5) * 20,
        });
      }
    };

    window.addEventListener('scroll', handleScroll);
    const container = document.getElementById('brand-story');
    container?.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      container?.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <section className="relative py-24 bg-gradient-to-br from-gray-100 via-white to-gray-50 overflow-hidden" id="brand-story">
      {/* Motion Background Elements */}
      <div className="absolute inset-0">
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="absolute transition-all duration-700 opacity-5"
            style={{
              width: `${40 + i * 10}px`,
              height: `${40 + i * 10}px`,
              left: `${(i * 9) % 90}%`,
              top: `${(i * 17) % 90}%`,
              transform: `translate(${mousePosition.x * (i + 1) * 0.06}px, ${mousePosition.y * (i + 1) * 0.04}px) rotate(${scrollY * 0.05 + i * 30}deg)`,
              background: i % 2 === 0 ? 'linear-gradient(45deg, #000, #333)' : 'linear-gradient(135deg, #666, #999)',
              borderRadius: i % 3 === 0 ? '50%' : '0%',
            }}
          />
        ))}
      </div>
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="order-2 lg:order-1">
            <img 
              src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600" 
              alt="Luxury fashion atelier with elegant clothing designs" 
              className="rounded-lg shadow-2xl w-full h-auto hover-lift" 
              data-testid="image-brand-story"
            />
          </div>
          <div className="order-1 lg:order-2 space-y-8">
            <div>
              <h2 
                className="text-4xl md:text-5xl font-display font-light mb-6 text-black transition-all duration-300" 
                data-testid="text-heritage-title"
                style={{
                  transform: `translateX(${mousePosition.x * 0.02}px)`,
                }}
              >
                Our Heritage
              </h2>
              <div className="w-24 h-1 bg-black mb-8"></div>
            </div>
            <p className="text-lg text-gray-600 leading-relaxed" data-testid="text-heritage-description-1">
              Founded on the principles of exceptional craftsmanship and timeless elegance, 
              Dellore represents the perfect fusion of traditional techniques and contemporary design. 
              Each piece is born from a deep respect for artisanal heritage.
            </p>
            <p className="text-lg text-gray-600 leading-relaxed" data-testid="text-heritage-description-2">
              Our journey began with a simple belief: that luxury should be sustainable, 
              beautiful, and meaningful. We partner with skilled artisans who share our 
              commitment to excellence and ethical practices.
            </p>
            
            <div className="grid grid-cols-3 gap-8 pt-8">
              <div className="text-center" data-testid="stat-years">
                <div className="text-3xl font-display font-light text-black">15+</div>
                <div className="text-sm text-gray-600">Years of Excellence</div>
              </div>
              <div className="text-center" data-testid="stat-artisans">
                <div className="text-3xl font-display font-light text-black">50+</div>
                <div className="text-sm text-gray-600">Master Artisans</div>
              </div>
              <div className="text-center" data-testid="stat-sourcing">
                <div className="text-3xl font-display font-light text-black">100%</div>
                <div className="text-sm text-gray-600">Ethical Sourcing</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
