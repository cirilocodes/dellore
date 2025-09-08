import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { useEffect, useState } from "react";

export function HeroBrand() {
  const heroRef = useScrollReveal();
  const [scrollY, setScrollY] = useState(0);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  
  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX - window.innerWidth / 2) / 20,
        y: (e.clientY - window.innerHeight / 2) / 20,
      });
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);
  
  const scrollToNext = () => {
    window.scrollTo({
      top: window.innerHeight,
      behavior: 'smooth'
    });
  };

  return (
    <section 
      ref={heroRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Dynamic Background Layers */}
      <div className="absolute inset-0">
        {/* Base Gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-50 via-white to-gray-100"></div>
        
        {/* Animated Paint Splash Background */}
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url("@assets/WhatsApp Image 2025-09-01 at 21.03.15_06fc6f36_1757257833114.jpg")`,
            backgroundSize: '120% 120%',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            transform: `translate(${mousePosition.x}px, ${mousePosition.y}px) scale(${1 + scrollY * 0.0001})`,
            transition: 'transform 0.1s ease-out',
          }}
        ></div>

        {/* Bold Fashion Elements */}
        <div className="absolute inset-0">
          {[...Array(8)].map((_, i) => {
            const effects = [
              'from-black/30 via-gray-800/20 to-white/10',
              'from-white/25 via-gray-200/15 to-black/5',
              'from-amber-600/20 via-yellow-500/10 to-gold/5',
              'from-gray-900/25 via-slate-700/15 to-gray-300/8'
            ];
            const shapes = ['', 'rotate-45', 'rotate-12', '-rotate-12'];
            return (
              <div
                key={i}
                className={`absolute bg-gradient-to-br ${effects[i % effects.length]} ${shapes[i % shapes.length]} transition-all duration-300`}
                style={{
                  width: `${40 + i * 25}px`,
                  height: `${120 + i * 20}px`,
                  left: `${8 + i * 12}%`,
                  top: `${5 + (i % 3) * 25}%`,
                  transform: `translate(${mousePosition.x * (i + 1) * 0.2}px, ${mousePosition.y * (i + 1) * 0.1}px) rotate(${scrollY * 0.15 * (i + 1) + (i * 45)}deg)`,
                  transition: 'transform 0.2s ease-out',
                  clipPath: i % 2 === 0 ? 'polygon(0 0, 100% 0, 85% 100%, 0% 100%)' : 'polygon(15% 0, 100% 0, 100% 100%, 0% 100%)',
                  filter: `blur(0.5px) contrast(1.2)`,
                }}
              ></div>
            );
          })}
          
          {/* Fashion Grid Pattern */}
          <div 
            className="absolute inset-0 opacity-5"
            style={{
              backgroundImage: `linear-gradient(0deg, transparent 24%, rgba(0,0,0,0.1) 25%, rgba(0,0,0,0.1) 26%, transparent 27%, transparent 74%, rgba(0,0,0,0.1) 75%, rgba(0,0,0,0.1) 76%, transparent 77%), 
                               linear-gradient(90deg, transparent 24%, rgba(0,0,0,0.1) 25%, rgba(0,0,0,0.1) 26%, transparent 27%, transparent 74%, rgba(0,0,0,0.1) 75%, rgba(0,0,0,0.1) 76%, transparent 77%)`,
              backgroundSize: '50px 50px',
              transform: `rotate(${scrollY * 0.05}deg) scale(${1 + scrollY * 0.0001})`,
            }}
          ></div>
        </div>

        {/* High-Fashion Silhouettes with Diverse Models */}
        <div 
          className="absolute top-1/6 right-8 opacity-20 group cursor-none"
          style={{
            transform: `translateY(${scrollY * 0.4}px) rotateY(${mousePosition.x * 0.3}deg) rotateX(${mousePosition.y * 0.2}deg) scale(${1 + Math.abs(mousePosition.x) * 0.02})`,
          }}
        >
          <div className="relative overflow-hidden" style={{ clipPath: 'polygon(0 0, 100% 15%, 85% 100%, 0% 85%)' }}>
            <img 
              src="https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" 
              alt=""
              className="w-64 h-80 object-cover transition-all duration-700 grayscale group-hover:grayscale-0"
            />
            <div 
              className="absolute inset-0 bg-gradient-to-br from-black/40 via-transparent to-white/20 mix-blend-overlay transition-all duration-300"
              style={{
                opacity: 0.8 + Math.abs(mousePosition.x) * 0.2,
              }}
            ></div>
            <div className="absolute inset-0 border border-white/10 group-hover:border-gold/30 transition-all duration-500"></div>
          </div>
        </div>

        <div 
          className="absolute bottom-1/6 left-8 opacity-15 group cursor-none"
          style={{
            transform: `translateY(${scrollY * -0.3}px) rotateY(${mousePosition.x * -0.2}deg) scale(${1 + Math.abs(mousePosition.y) * 0.02})`,
          }}
        >
          <div className="relative overflow-hidden" style={{ clipPath: 'polygon(15% 0, 100% 0, 100% 85%, 0% 100%)' }}>
            <img 
              src="https://images.unsplash.com/photo-1531482615713-2afd69097998?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" 
              alt=""
              className="w-56 h-72 object-cover transition-all duration-700 grayscale group-hover:grayscale-0"
            />
            <div className="absolute inset-0 bg-gradient-to-tl from-gray-900/50 via-transparent to-gray-100/30 mix-blend-overlay"></div>
            <div className="absolute inset-0 border border-white/10 group-hover:border-gold/30 transition-all duration-500"></div>
          </div>
        </div>
      </div>

      {/* Dellore Logo */}
      <div 
        className="absolute top-8 left-8 z-20 transform transition-all duration-500"
        style={{
          transform: `translate(${mousePosition.x * 0.05}px, ${mousePosition.y * 0.05}px) scale(${1 + scrollY * 0.0001})`,
        }}
      >
        <img 
          src="@assets/Dellore_1757297270011.jpg" 
          alt="Dellore" 
          className="h-12 md:h-16 opacity-90 hover:opacity-100 transition-opacity duration-300 filter invert"
          data-testid="logo-dellore"
        />
      </div>

      {/* Animated Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 text-center">
        {/* Main Headline with Staggered Animation */}
        <div className="fade-in-up mb-12">
          <h1 className="relative">
            {/* Animated Text Layers */}
            <span 
              className="block text-6xl md:text-8xl lg:text-9xl font-display font-light tracking-tight text-black leading-none transform transition-transform duration-700"
              style={{
                transform: `translateX(${mousePosition.x * 0.5}px) translateY(${mousePosition.y * 0.3}px)`,
              }}
            >
              Timeless
            </span>
            
            {/* Striking Letter Effects */}
            <div className="absolute inset-0 pointer-events-none">
              {"Timeless".split("").map((letter, i) => {
                const effects = ['text-black/15', 'text-white/10', 'text-gray-800/12', 'text-gray-200/8', 'text-amber-600/10', 'text-gray-900/15', 'text-slate-700/12', 'text-gray-300/8'];
                return (
                  <span
                    key={i}
                    className={`absolute ${effects[i % effects.length]} text-6xl md:text-8xl lg:text-9xl font-display font-light`}
                    style={{
                      left: `${i * 12}%`,
                      transform: `translate(${mousePosition.x * (i + 1) * 0.3}px, ${mousePosition.y * (i + 1) * 0.2}px) rotate(${scrollY * 0.03 * (i + 1)}deg) scale(${1 + Math.sin(Date.now() * 0.001 + i) * 0.08}) skew(${Math.sin(Date.now() * 0.002 + i) * 2}deg)`,
                      transition: 'transform 0.15s ease-out',
                      animationDelay: `${i * 0.1}s`,
                      textShadow: `0 0 20px rgba(0,0,0,0.1)`,
                    }}
                  >
                    {letter}
                  </span>
                );
              })}
            </div>
          </h1>
          
          <p 
            className="text-2xl md:text-3xl font-light text-gray-600 mt-8 tracking-wide transform transition-transform duration-500"
            style={{
              transform: `translateY(${scrollY * 0.1}px)`,
            }}
          >
            Fashion reimagined for the modern individual
          </p>
        </div>

        {/* Animated CTA Buttons */}
        <div className="fade-in-up flex flex-col sm:flex-row gap-6 justify-center mb-20">
          <Button 
            className="btn-primary text-lg h-14 px-12 transform transition-all duration-300 hover:scale-105 hover:shadow-2xl"
            data-testid="button-explore-collections"
            onClick={() => window.location.href = '/collections'}
            style={{
              transform: `translateY(${scrollY * 0.05}px)`,
            }}
          >
            <span className="relative z-10">Explore Collection</span>
            <div className="absolute inset-0 bg-gradient-to-r from-black to-gray-800 opacity-0 hover:opacity-100 transition-opacity duration-300 rounded"></div>
          </Button>
          <Button 
            variant="outline"
            className="btn-outline text-lg h-14 px-12 transform transition-all duration-300 hover:scale-105 hover:shadow-2xl backdrop-blur-sm"
            data-testid="button-sign-in"
            onClick={() => window.location.href = '/auth'}
            style={{
              transform: `translateY(${scrollY * -0.05}px)`,
            }}
          >
            <span className="relative z-10">Sign In</span>
          </Button>
        </div>
      </div>

      {/* Enhanced Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 fade-in-up">
        <button 
          onClick={scrollToNext}
          className="group flex flex-col items-center animate-bounce"
          data-testid="button-scroll-indicator"
        >
          <div 
            className="w-px h-16 bg-gradient-to-b from-transparent via-black to-transparent opacity-40 transform transition-transform duration-300 group-hover:scale-y-125"
          ></div>
          <ChevronDown 
            className="w-6 h-6 text-gray-400 hover:text-black transition-all duration-300 transform group-hover:translate-y-1" 
            style={{
              transform: `translateY(${Math.sin(Date.now() * 0.003) * 3}px)`,
            }}
          />
          <span className="text-xs text-gray-400 font-light tracking-widest opacity-60 mt-2 group-hover:opacity-100 transition-opacity">
            DISCOVER
          </span>
        </button>
      </div>

      {/* Sophisticated Overlay Effect */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at ${50 + mousePosition.x * 0.2}% ${50 + mousePosition.y * 0.2}%, 
            rgba(0,0,0,0.1) 0%, 
            rgba(255,255,255,0.05) 25%, 
            rgba(0,0,0,0.08) 50%,
            transparent 70%)`,
          transform: `scale(${1 + scrollY * 0.0003})`,
        }}
      ></div>
      
      {/* Geometric Fashion Particles */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(12)].map((_, i) => {
          const shapes = ['◆', '▲', '●', '■', '◢', '◣'];
          return (
            <div
              key={i}
              className="absolute text-xs opacity-20 animate-parallax-float font-bold"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                color: i % 3 === 0 ? '#000' : i % 3 === 1 ? '#666' : '#999',
                animationDelay: `${i * 0.3}s`,
                animationDuration: `${10 + Math.random() * 6}s`,
                fontSize: `${8 + Math.random() * 12}px`,
              }}
            >
              {shapes[i % shapes.length]}
            </div>
          );
        })}
      </div>
    </section>
  );
}