import { useEffect, useState, useMemo, useRef } from 'react';
import GlobeViz from './components/GlobeViz';
import type { ImpactData } from './types';
import * as d3 from 'd3';
import { Play, Pause, SkipForward, RotateCcw } from 'lucide-react';

function App() {
  const [data, setData] = useState<ImpactData[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [currentYear, setCurrentYear] = useState<number>(1900);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  
  const minYear = useMemo(() => data.length > 0 ? Math.min(...data.map(d => d.year)) : 1800, [data]);
  const maxYear = useMemo(() => data.length > 0 ? Math.max(...data.map(d => d.year)) : 2024, [data]);

  // Handle Playback
  useEffect(() => {
    let interval: any;
    if (isPlaying && data.length > 0) {
      interval = setInterval(() => {
        setCurrentYear(prev => {
          if (prev >= maxYear) {
            setIsPlaying(false);
            return maxYear;
          }
          return prev + 1; // Play 1 year per frame
        });
      }, 100 / playbackSpeed); 
    }
    return () => clearInterval(interval);
  }, [isPlaying, maxYear, data.length, playbackSpeed]);

  useEffect(() => {
    const fetchMeteorites = async () => {
      try {
        const res = await fetch('https://raw.githubusercontent.com/FreeCodeCamp/ProjectReferenceData/master/meteorite-strike-data.json');
        const rawData = await res.json();
        
        // Domain in kg (10kg to 50,000kg)
        const colorScale = d3.scaleSequentialSqrt(d3.interpolateYlOrRd).domain([10, 50000]);

        const features = rawData.features || [];
        const parsedData = features
          .filter((f: any) => f.geometry && f.properties && f.properties.mass && f.properties.year)
          .map((f: any) => {
            const massKg = parseFloat(f.properties.mass) / 1000;
            const lng = f.geometry.coordinates[0];
            const lat = f.geometry.coordinates[1];
            // Ripples/Shockwaves map logarithmically to the mass
            const maxR = Math.max(1, Math.min(15, Math.log10(massKg + 1) * 2));
            const yearStr = f.properties.year.slice(0, 4);
            const year = parseInt(yearStr, 10);

            return {
              lat,
              lng,
              maxR,
              propagationSpeed: (Math.random() * 0.5) + 0.5,
              repeatPeriod: (Math.random() * 2000) + 1000,
              mass: massKg,
              name: f.properties.name,
              year,
              color: colorScale(massKg),
            };
          })
          .filter((d: any) => !isNaN(d.year));

        setData(parsedData);
        // Start playback at 1900 or the earliest reasonable year
        setCurrentYear(1900);
        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch meteorite data", err);
        setLoading(false);
      }
    };
    fetchMeteorites();
  }, []);

  // Filter Data for Globe
  const hexData = useMemo(() => {
    return data.filter(d => d.year <= currentYear);
  }, [data, currentYear]);

  // Rings only for impacts in the "current" simulation window (last 5 years)
  const ringsData = useMemo(() => {
    return data.filter(d => d.year <= currentYear && d.year > currentYear - 3);
  }, [data, currentYear]);

  return (
    <div className="w-full h-screen bg-black relative flex flex-col font-sans">
      <GlobeViz hexData={hexData} ringsData={ringsData} />
      
      {/* Top Left Storytelling Panel */}
      <div className="absolute top-0 left-0 p-8 z-10 pointer-events-none max-w-lg">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white/90 drop-shadow-lg mb-2">
          Echoes from Space
        </h1>
        <p className="text-lg text-white/60 drop-shadow-md">
          A time-lapse of recorded meteorite impacts. Watch the Earth light up as cosmic debris touches down throughout history.
        </p>
      </div>

      {/* Bottom Right Timeline Controls */}
      <div className="absolute bottom-6 right-6 z-10 bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6 w-full max-w-sm pointer-events-auto text-white shadow-2xl">
        <div className="mb-4 text-center">
          <div className="text-5xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-600">
            {currentYear}
          </div>
          <p className="text-xs text-white/50 uppercase tracking-widest mt-1">Simulation Year</p>
        </div>

        <div className="flex items-center space-x-4 mb-6">
          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
          >
            {isPlaying ? <Pause size={20} /> : <Play size={20} />}
          </button>
          
          <input 
            type="range" 
            min={minYear} 
            max={maxYear} 
            value={currentYear}
            onChange={(e) => {
              setIsPlaying(false);
              setCurrentYear(parseInt(e.target.value));
            }}
            className="w-full accent-orange-500 cursor-pointer"
          />
          
          <button 
            onClick={() => { setIsPlaying(true); setCurrentYear(minYear); }}
            className="p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
          >
            <RotateCcw size={16} />
          </button>
        </div>

        <div className="flex items-center space-x-2 mb-4 justify-between border-t border-white/10 pt-4 pb-2">
          <span className="text-xs text-white/50 uppercase tracking-widest font-semibold">Speed</span>
          <div className="flex space-x-2">
            {[0.5, 1, 2, 5].map(speed => (
              <button
                key={speed}
                onClick={() => setPlaybackSpeed(speed)}
                className={`px-3 py-1 text-xs rounded-md transition-colors font-medium border ${playbackSpeed === speed ? 'bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-500/20' : 'bg-transparent border-white/20 text-white/70 hover:bg-white/10 hover:text-white'}`}
              >
                {speed}x
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3 pt-4 border-t border-white/10 mt-4">
          <h3 className="text-sm font-semibold text-white/80">Impact Legend</h3>
          <p className="text-[11px] text-white/50 leading-tight">
            * Ripples represent the impact's shockwave. Their maximum radius is directly scaled (logarithmically) to the meteorite's mass.
          </p>
          <div className="flex items-center justify-between text-xs text-white/60">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 rounded-full bg-[#ffffb2]"></div>
              <span>&lt; 10 kg</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded-full bg-[#fd8d3c]"></div>
              <span>~ 5,000 kg</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 rounded-full bg-[#bd0026]"></div>
              <span>&gt; 50,000 kg</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
