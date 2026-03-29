import { useEffect, useRef, useState } from 'react';
import Globe from 'react-globe.gl';
import type { ImpactData } from '../types';

interface GlobeVizProps {
  hexData: ImpactData[];
  ringsData: ImpactData[];
}

const GlobeViz: React.FC<GlobeVizProps> = ({ hexData, ringsData }) => {
  const globeEl = useRef<any>(null);
  const [dimensions, setDimensions] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEffect(() => {
    const handleResize = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (globeEl.current) {
      const controls = globeEl.current.controls();
      controls.autoRotate = true;
      controls.autoRotateSpeed = 0.8;
      controls.enableDamping = true;
      
      globeEl.current.pointOfView({ lat: 20, lng: 20, altitude: 2 });
    }
  }, []);

  return (
    <div className="absolute top-0 left-0 w-full h-full cursor-grab active:cursor-grabbing">
      <Globe
        ref={globeEl}
        width={dimensions.width}
        height={dimensions.height}
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-night.jpg"
        bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
        backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
        atmosphereColor="#1a5cb8"
        atmosphereAltitude={0.15}
        
        // Heatmap for historical impacts
        hexBinPointsData={hexData}
        hexBinPointWeight="mass"
        hexAltitude={d => Math.min(0.2, (d.sumWeight / 1000000) * 0.1)}
        hexBinResolution={4}
        hexMargin={0.2}
        hexTopColor={() => '#ef4444'}
        hexSideColor={() => '#ef4444'}
        hexBinMerge={false} // don't merge so individual points are seen better

        // Rings for active impacts in current timeline window
        ringsData={ringsData}
        ringColor={(t: unknown) => (t as ImpactData).color}
        ringMaxRadius="maxR"
        ringPropagationSpeed="propagationSpeed"
        ringRepeatPeriod="repeatPeriod"
        ringResolution={64}
      />
    </div>
  );
};

export default GlobeViz;
