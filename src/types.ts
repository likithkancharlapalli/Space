export interface Meteorite {
  name: string;
  id: string;
  nametype: string;
  recclass: string;
  mass?: string;
  fall: string;
  year?: string;
  reclat?: string;
  reclong?: string;
  geolocation?: {
    type: string;
    coordinates: [number, number];
  };
}

export interface ImpactData {
  lat: number;
  lng: number;
  maxR: number;
  propagationSpeed: number;
  repeatPeriod: number;
  mass: number;
  name: string;
  year: number;
  color: string;
}
