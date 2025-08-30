import { useEffect, useState } from "react";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";

interface ComingSoonProps {
  title: string;
}

export function ComingSoon({ title }: ComingSoonProps) {
  const [text, setText] = useState("");
  const [showCursor, setShowCursor] = useState(true);
  const fullText = "Coming Soon...";

  useEffect(() => {
    let index = 0;
    const typewriter = setInterval(() => {
      if (index < fullText.length) {
        setText(fullText.slice(0, index + 1));
        index++;
      } else {
        clearInterval(typewriter);
      }
    }, 150);

    return () => clearInterval(typewriter);
  }, []);

  useEffect(() => {
    const cursor = setInterval(() => {
      setShowCursor(prev => !prev);
    }, 500);

    return () => clearInterval(cursor);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      
      <section className="py-32 min-h-[80vh] flex items-center justify-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="space-y-12">
            {/* Page Title */}
            <div className="animate-fade-in">
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-display font-light tracking-wider text-foreground mb-8" data-testid="text-page-title">
                {title}
              </h1>
              <div className="w-32 h-1 brand-gradient mx-auto"></div>
            </div>

            {/* Animated Coming Soon Text */}
            <div className="animate-slide-up" style={{animationDelay: '500ms'}}>
              <p className="text-3xl md:text-4xl font-display font-light text-muted-foreground" data-testid="text-coming-soon">
                {text}
                <span className={`inline-block w-1 h-8 bg-accent ml-2 ${showCursor ? 'opacity-100' : 'opacity-0'} transition-opacity`}>|</span>
              </p>
            </div>

            {/* Description */}
            <div className="animate-slide-up max-w-2xl mx-auto" style={{animationDelay: '1000ms'}}>
              <p className="text-lg text-muted-foreground leading-relaxed" data-testid="text-description">
                We're crafting something extraordinary for you. This exclusive collection will showcase 
                the finest pieces that embody Dellore's commitment to luxury, craftsmanship, and timeless elegance.
              </p>
            </div>

            {/* Decorative Elements */}
            <div className="relative">
              <div className="absolute top-1/2 left-1/4 w-32 h-32 bg-accent/5 rounded-full blur-2xl animate-float"></div>
              <div className="absolute top-1/2 right-1/4 w-48 h-48 bg-primary/5 rounded-full blur-3xl animate-float" style={{animationDelay: '-2s'}}></div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}