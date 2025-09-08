import { useState, useEffect } from "react";
import { Play, Pause } from "lucide-react";

interface RunwayItem {
  image: string;
  title: string;
  category: string;
  price: string;
}

const runwayItems: RunwayItem[] = [
  {
    image: "https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
    title: "Milano Blazer",
    category: "OUTERWEAR",
    price: "$890"
  },
  {
    image: "https://images.unsplash.com/photo-1531482615713-2afd69097998?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80", 
    title: "Signature Dress",
    category: "EVENING",
    price: "$1,250"
  },
  {
    image: "https://images.unsplash.com/photo-1506629905607-66b3b4c9e069?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
    title: "Urban Ensemble",
    category: "READY-TO-WEAR", 
    price: "$675"
  },
  {
    image: "https://images.unsplash.com/photo-1564694202779-bc908c327862?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
    title: "Classic Trench",
    category: "OUTERWEAR",
    price: "$1,100"
  }
];

export function FashionRunway() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const rect = document.getElementById('runway-container')?.getBoundingClientRect();
      if (rect) {
        setMousePosition({
          x: ((e.clientX - rect.left) / rect.width - 0.5) * 20,
          y: ((e.clientY - rect.top) / rect.height - 0.5) * 20,
        });
      }
    };
    
    const container = document.getElementById('runway-container');
    container?.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      container?.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);
  
  useEffect(() => {
    if (!isPlaying) return;
    
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % runwayItems.length);
    }, 3000);
    
    return () => clearInterval(interval);
  }, [isPlaying]);
  
  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };
  
  return (
    <section className="relative py-24 bg-gradient-to-br from-black via-gray-900 to-black overflow-hidden">
      <div className="absolute inset-0">
        {/* Runway Strip Effect */}
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            background: `linear-gradient(90deg, 
              transparent 0%, 
              rgba(255,255,255,0.1) 48%, 
              rgba(255,255,255,0.2) 50%, 
              rgba(255,255,255,0.1) 52%, 
              transparent 100%)`,
            transform: `translateX(${mousePosition.x * 0.5}px)`,
          }}
        ></div>
        
        {/* Spotlight Effects */}
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="absolute w-96 h-96 rounded-full opacity-5"
            style={{
              background: `radial-gradient(circle, rgba(255,255,255,0.3) 0%, transparent 70%)`,
              left: `${20 + i * 30}%`,
              top: `${10 + (i % 2) * 60}%`,
              transform: `translate(${mousePosition.x * (i + 1) * 0.1}px, ${mousePosition.y * (i + 1) * 0.1}px) scale(${1 + Math.sin(Date.now() * 0.001 + i) * 0.2})`,
              transition: 'transform 0.3s ease-out',
            }}
          />
        ))}
      </div>
      
      <div className="relative max-w-7xl mx-auto px-6" id="runway-container">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-display font-light text-white mb-4">
            Runway Spotlight
          </h2>
          <p className="text-gray-300 text-lg max-w-2xl mx-auto">
            Experience our latest pieces as they would appear on the world's most prestigious runways
          </p>
        </div>
        
        {/* Main Display */}
        <div className="relative">
          <div className="flex justify-center">
            <div 
              className="relative group cursor-pointer"
              style={{
                transform: `translate(${mousePosition.x * 0.3}px, ${mousePosition.y * 0.2}px) rotateY(${mousePosition.x * 0.1}deg)`,
                transition: 'transform 0.2s ease-out',
              }}
              data-testid={`runway-item-${currentIndex}`}
            >
              {/* Main Image */}
              <div className="relative overflow-hidden" style={{ clipPath: 'polygon(0 0, 100% 0, 85% 100%, 15% 100%)' }}>
                <img
                  src={runwayItems[currentIndex].image}
                  alt={runwayItems[currentIndex].title}
                  className="w-80 h-96 md:w-96 md:h-[500px] object-cover transition-all duration-700 group-hover:scale-110"
                />
                
                {/* Sophisticated Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20"></div>
                
                {/* Spotlight Effect */}
                <div 
                  className="absolute inset-0 opacity-0 group-hover:opacity-30 transition-opacity duration-500"
                  style={{
                    background: `radial-gradient(circle at ${50 + mousePosition.x}% ${50 + mousePosition.y}%, rgba(255,255,255,0.3) 0%, transparent 60%)`,
                  }}
                ></div>
              </div>
              
              {/* Product Info Overlay */}
              <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                <div className="text-xs font-medium tracking-widest text-gray-300 mb-2">
                  {runwayItems[currentIndex].category}
                </div>
                <h3 className="text-2xl font-display font-light mb-2">
                  {runwayItems[currentIndex].title}
                </h3>
                <p className="text-xl font-light">
                  {runwayItems[currentIndex].price}
                </p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Controls */}
        <div className="flex justify-center items-center mt-12 space-x-6">
          {/* Play/Pause */}
          <button
            onClick={togglePlayPause}
            className="w-12 h-12 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 flex items-center justify-center transition-all duration-300 hover:scale-110"
            data-testid="runway-play-pause"
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 text-white" />
            ) : (
              <Play className="w-5 h-5 text-white ml-0.5" />
            )}
          </button>
          
          {/* Indicators */}
          <div className="flex space-x-2">
            {runwayItems.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-2 h-8 transition-all duration-300 ${
                  index === currentIndex 
                    ? 'bg-white' 
                    : 'bg-white/30 hover:bg-white/50'
                }`}
                data-testid={`runway-indicator-${index}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}