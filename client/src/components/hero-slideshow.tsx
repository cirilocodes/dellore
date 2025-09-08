import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface SlideData {
  image: string;
  title: string;
  subtitle: string;
  cta: string;
  href: string;
}

const slides: SlideData[] = [
  {
    image: "https://images.unsplash.com/photo-1594736797933-d0401ba2fe65?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80",
    title: "Summer Luxe",
    subtitle: "Redefining elegance for the modern wardrobe",
    cta: "Shop Now",
    href: "/collections?season=summer"
  },
  {
    image: "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80",
    title: "Signature Pieces",
    subtitle: "Timeless designs that speak volumes",
    cta: "Discover",
    href: "/collections?filter=signature"
  },
  {
    image: "https://images.unsplash.com/photo-1594736797933-d0401ba2fe65?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80",
    title: "Urban Essentials",
    subtitle: "Contemporary fashion for city life",
    cta: "Explore",
    href: "/collections?filter=essentials"
  }
];

export function HeroSlideshow() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX - window.innerWidth / 2) / 50,
        y: (e.clientY - window.innerHeight / 2) / 50,
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    if (!isAutoPlaying) return;
    
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
    setIsAutoPlaying(false);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    setIsAutoPlaying(false);
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
    setIsAutoPlaying(false);
  };

  return (
    <div className="relative w-full h-screen overflow-hidden group">
      {/* Slide Images */}
      <div className="relative w-full h-full">
        {slides.map((slide, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
              index === currentSlide ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
            }`}
            style={{
              transform: index === currentSlide 
                ? `translate(${mousePosition.x * 0.5}px, ${mousePosition.y * 0.5}px) scale(1)` 
                : `scale(1.1)`,
            }}
          >
            <img
              src={slide.image}
              alt={slide.title}
              className="w-full h-full object-cover"
            />
            {/* Sophisticated Overlay */}
            <div 
              className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/20 to-black/40"
              style={{
                background: `linear-gradient(135deg, 
                  rgba(0,0,0,0.7) 0%, 
                  rgba(0,0,0,0.2) 40%, 
                  rgba(0,0,0,0.5) 100%)`,
              }}
            ></div>
          </div>
        ))}
      </div>

      {/* Content Overlay */}
      <div className="absolute inset-0 flex items-center justify-center text-center text-white z-10">
        <div 
          className="max-w-4xl mx-auto px-6 transform transition-all duration-700"
          style={{
            transform: `translateY(${mousePosition.y * -0.2}px)`,
          }}
        >
          {slides.map((slide, index) => (
            <div
              key={index}
              className={`transition-all duration-700 ${
                index === currentSlide 
                  ? 'opacity-100 translate-y-0' 
                  : 'opacity-0 translate-y-8'
              }`}
              style={{ display: index === currentSlide ? 'block' : 'none' }}
            >
              <h1 
                className="text-6xl md:text-8xl font-display font-light mb-6 leading-none"
                style={{
                  textShadow: '0 4px 20px rgba(0,0,0,0.5)',
                  transform: `translateX(${mousePosition.x * 0.1}px)`,
                }}
              >
                {slide.title}
              </h1>
              <p 
                className="text-xl md:text-2xl font-light mb-8 opacity-90"
                style={{
                  transform: `translateX(${mousePosition.x * -0.05}px)`,
                }}
              >
                {slide.subtitle}
              </p>
              <button
                onClick={() => window.location.href = slide.href}
                className="bg-white text-black px-12 py-4 text-lg font-medium tracking-wide hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl"
                data-testid={`button-${slide.title.toLowerCase().replace(' ', '-')}`}
                style={{
                  transform: `translate(${mousePosition.x * 0.08}px, ${mousePosition.y * 0.05}px)`,
                }}
              >
                {slide.cta}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={prevSlide}
        className="absolute left-8 top-1/2 -translate-y-1/2 z-20 w-12 h-12 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 flex items-center justify-center transition-all duration-300 group-hover:opacity-100 opacity-60 hover:scale-110"
        data-testid="button-prev-slide"
      >
        <ChevronLeft className="w-6 h-6 text-white" />
      </button>
      <button
        onClick={nextSlide}
        className="absolute right-8 top-1/2 -translate-y-1/2 z-20 w-12 h-12 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 flex items-center justify-center transition-all duration-300 group-hover:opacity-100 opacity-60 hover:scale-110"
        data-testid="button-next-slide"
      >
        <ChevronRight className="w-6 h-6 text-white" />
      </button>

      {/* Slide Indicators */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex space-x-3">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-3 h-3 transition-all duration-300 ${
              index === currentSlide 
                ? 'bg-white scale-125' 
                : 'bg-white/40 hover:bg-white/70'
            }`}
            data-testid={`indicator-${index}`}
            style={{
              clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
            }}
          />
        ))}
      </div>

      {/* Enhanced Interactive Geometric Elements */}
      <div className="absolute inset-0 pointer-events-none z-5">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute border border-white/15 transition-all duration-300 hover:border-white/30"
            style={{
              width: `${40 + i * 15}px`,
              height: `${40 + i * 15}px`,
              left: `${5 + i * 12}%`,
              top: `${15 + (i % 3) * 30}%`,
              transform: `rotate(${45 + i * 15}deg) translate(${mousePosition.x * (i + 1) * 0.3}px, ${mousePosition.y * (i + 1) * 0.2}px) scale(${1 + Math.abs(mousePosition.x) * 0.01}) skew(${mousePosition.x * 0.1}deg, ${mousePosition.y * 0.05}deg)`,
              clipPath: i % 3 === 0 
                ? 'polygon(50% 0%, 0% 100%, 100% 100%)' 
                : i % 3 === 1 
                ? 'polygon(0% 0%, 100% 0%, 50% 100%)'
                : 'polygon(0% 50%, 50% 0%, 100% 50%, 50% 100%)',
              opacity: 0.6 + Math.abs(mousePosition.x + mousePosition.y) * 0.01,
            }}
          />
        ))}
      </div>
    </div>
  );
}