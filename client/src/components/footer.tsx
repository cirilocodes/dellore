import { useState, useEffect } from "react";
import { Link } from "wouter";

export function Footer() {
  const [scrollY, setScrollY] = useState(0);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  
  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX - window.innerWidth / 2) / 30,
        y: (e.clientY - window.innerHeight / 2) / 30,
      });
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <footer className="relative bg-gradient-to-br from-gray-900 via-black to-gray-800 text-white py-20 overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        {/* Colorful Floating Orbs */}
        {[...Array(10)].map((_, i) => {
          const colors = [
            'bg-gradient-to-br from-pink-500/20 via-purple-600/15 to-indigo-700/10',
            'bg-gradient-to-br from-emerald-500/20 via-teal-600/15 to-cyan-700/10',
            'bg-gradient-to-br from-amber-500/20 via-orange-600/15 to-red-700/10',
            'bg-gradient-to-br from-blue-500/20 via-indigo-600/15 to-purple-700/10',
            'bg-gradient-to-br from-rose-500/20 via-pink-600/15 to-violet-700/10'
          ];
          return (
            <div
              key={i}
              className={`absolute rounded-full ${colors[i % colors.length]} animate-parallax-float`}
              style={{
                width: `${60 + i * 20}px`,
                height: `${60 + i * 20}px`,
                left: `${5 + i * 10}%`,
                top: `${10 + (i % 3) * 30}%`,
                transform: `translate(${mousePosition.x * (i + 1) * 0.2}px, ${mousePosition.y * (i + 1) * 0.2}px) rotate(${scrollY * 0.1 * (i + 1)}deg)`,
                transition: 'transform 0.2s ease-out',
                animationDelay: `${i * 0.3}s`,
                filter: `blur(1px) hue-rotate(${(Date.now() * 0.02 + i * 36) % 360}deg)`,
              }}
            ></div>
          );
        })}
        
        {/* Flowing Wave Effect */}
        <div 
          className="absolute top-0 left-0 w-full h-32 opacity-30"
          style={{
            background: `linear-gradient(135deg, 
              hsl(${(Date.now() * 0.03) % 360}, 70%, 60%) 0%, 
              hsl(${(Date.now() * 0.05 + 60) % 360}, 70%, 55%) 25%,
              hsl(${(Date.now() * 0.04 + 120) % 360}, 70%, 65%) 50%,
              hsl(${(Date.now() * 0.06 + 180) % 360}, 70%, 50%) 75%,
              hsl(${(Date.now() * 0.03 + 240) % 360}, 70%, 60%) 100%)`,
            transform: `translateY(${Math.sin(scrollY * 0.01) * 10}px) scaleX(${1.1 + Math.sin(scrollY * 0.005) * 0.1})`,
            borderRadius: '0 0 50% 50%',
          }}
        ></div>
      </div>
      
      <div className="relative max-w-7xl mx-auto px-6 z-10">
        <div className="grid md:grid-cols-4 gap-12">
          {/* Brand Section */}
          <div className="md:col-span-2">
            <div 
              className="transform transition-all duration-700"
              style={{
                transform: `translateY(${mousePosition.y * 0.1}px)`,
              }}
            >
              <Link href="/">
                <a className="block mb-6" data-testid="logo-footer">
                  <img 
                    src="@assets/Dellore_1757297270011.jpg" 
                    alt="Dellore" 
                    className="h-8 opacity-90 hover:opacity-100 transition-opacity duration-300 filter invert"
                  />
                </a>
              </Link>
              <p className="text-gray-300 max-w-md leading-relaxed mb-8" data-testid="text-brand-footer">
                Redefining luxury fashion through timeless elegance, sustainable craftsmanship, 
                and innovative design that transcends generations.
              </p>
            </div>
          </div>

          {/* Collections */}
          <div>
            <h4 className="font-medium text-white mb-6" data-testid="text-collections-footer">Collections</h4>
            <div className="space-y-3">
              {['New Arrivals', 'Essential Pieces', 'Evening Wear', 'Accessories'].map((item, i) => (
                <Link key={item} href={`/collections?filter=${item.toLowerCase().replace(' ', '-')}`}>
                  <a 
                    className="block text-gray-400 hover:text-white transition-all duration-300 transform hover:translate-x-2"
                    style={{
                      transitionDelay: `${i * 50}ms`,
                    }}
                    data-testid={`link-${item.toLowerCase().replace(' ', '-')}`}
                  >
                    {item}
                  </a>
                </Link>
              ))}
            </div>
          </div>

          {/* Connect */}
          <div>
            <h4 className="font-medium text-white mb-6">Connect</h4>
            <div className="space-y-3">
              {['About', 'Contact', 'Careers', 'Press'].map((item, i) => (
                <a 
                  key={item}
                  href={`/${item.toLowerCase()}`}
                  className="block text-gray-400 hover:text-white transition-all duration-300 transform hover:translate-x-2"
                  style={{
                    transitionDelay: `${i * 50}ms`,
                  }}
                  data-testid={`link-${item.toLowerCase()}`}
                >
                  {item}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-16 pt-8 border-t border-gray-700/50">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p 
              className="text-gray-400 text-sm transform transition-all duration-500"
              style={{
                transform: `translateX(${mousePosition.x * 0.1}px)`,
              }}
              data-testid="text-copyright"
            >
              © 2024 Dellore. All rights reserved.
            </p>
            <div 
              className="flex space-x-6 mt-4 md:mt-0"
              style={{
                transform: `translateX(${mousePosition.x * -0.1}px)`,
              }}
            >
              {['Privacy', 'Terms', 'Cookies'].map((item, i) => (
                <a 
                  key={item}
                  href={`/${item.toLowerCase()}`}
                  className="text-gray-400 hover:text-white text-sm transition-all duration-300 transform hover:scale-110"
                  style={{
                    transitionDelay: `${i * 100}ms`,
                  }}
                  data-testid={`link-footer-${item.toLowerCase()}`}
                >
                  {item}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      {/* Final Floating Elements */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              background: `hsl(${(i * 45) % 360}, 70%, 60%)`,
              animationDelay: `${i * 0.4}s`,
              animationDuration: `${6 + Math.random() * 3}s`,
              opacity: 0.6,
            }}
          ></div>
        ))}
      </div>
    </footer>
  );
}
