import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

export function HeroBrand() {
  const heroRef = useScrollReveal();
  
  const scrollToNext = () => {
    window.scrollTo({
      top: window.innerHeight,
      behavior: 'smooth'
    });
  };

  return (
    <section 
      ref={heroRef}
      className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-white to-gray-50"
    >
      {/* Hero Content */}
      <div className="max-w-6xl mx-auto px-6 text-center">
        {/* Logo */}
        <div className="scale-in mb-16">
          <img 
            src="/logo-wordmark.svg" 
            alt="Dellore" 
            className="h-16 md:h-20 mx-auto text-black"
            data-testid="logo-wordmark"
          />
        </div>

        {/* Main Headline */}
        <div className="fade-in-up mb-12">
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-display font-light tracking-tight text-black leading-none">
            Timeless
          </h1>
          <p className="text-2xl md:text-3xl font-light text-gray-600 mt-4 tracking-wide">
            Fashion reimagined for the modern individual
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="fade-in-up flex flex-col sm:flex-row gap-6 justify-center mb-20">
          <Button 
            className="btn-primary text-lg h-14 px-12"
            data-testid="button-explore-collections"
            onClick={() => window.location.href = '/collections'}
          >
            Explore Collection
          </Button>
          <Button 
            variant="outline"
            className="btn-outline text-lg h-14 px-12"
            data-testid="button-sign-in"
            onClick={() => window.location.href = '/auth'}
          >
            Sign In
          </Button>
        </div>
      </div>

      {/* Scroll Indicator */}
      <button 
        onClick={scrollToNext}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2 fade-in-up animate-bounce"
        data-testid="button-scroll-indicator"
      >
        <ChevronDown className="w-6 h-6 text-gray-400 hover:text-black transition-colors duration-300" />
      </button>
    </section>
  );
}