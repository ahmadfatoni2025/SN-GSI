export interface PhotoLog {
  date: string;
  url: string;
  note?: string;
}

export interface PlantData {
  id: string;
  lon: number;
  lat: number;
  status: "Sehat" | "Perawatan" | "Kering";
  variety: string;
  plantingDate: string;
  healthScore: number;
  height: number;
  phase: "Seedling" | "Vegetative" | "Generative";
  photoTimeline: PhotoLog[];
}

// Mock Plant Data (Dieng, Banjarnegara)
export const MOCK_PLANTS: PlantData[] = [
  {
    id: "DG-01",
    lon: 109.904010,
    lat: -7.214900,
    status: "Sehat",
    variety: "Kentang Granola",
    plantingDate: "2024-03-15",
    healthScore: 92,
    height: 45,
    phase: "Vegetative",
    photoTimeline: [
      { date: "2024-03-15", url: "https://images.unsplash.com/photo-1599420186946-7b6fb4e297f0?w=400", note: "Penyemaian" },
      { date: "2024-04-10", url: "https://images.unsplash.com/photo-1599420186946-7b6fb4e297f0?w=400", note: "Pertumbuhan awal" }
    ]
  },
  {
    id: "DG-02",
    lon: 109.904040,
    lat: -7.214010,
    status: "Sehat",
    variety: "Kentang Granola",
    plantingDate: "2024-03-20",
    healthScore: 88,
    height: 38,
    phase: "Vegetative",
    photoTimeline: []
  },
  {
    id: "DG-03",
    lon: 109.904070,
    lat: -7.214010,
    status: "Perawatan",
    variety: "Carica Dieng",
    plantingDate: "2024-01-10",
    healthScore: 65,
    height: 120,
    phase: "Generative",
    photoTimeline: []
  },
  {
    id: "DG-04",
    lon: 109.904100,
    lat: -7.214010,
    status: "Sehat",
    variety: "Kentang Granola",
    plantingDate: "2024-03-22",
    healthScore: 95,
    height: 35,
    phase: "Seedling",
    photoTimeline: []
  },
];

export interface AreaData {
  id: string;
  coordinates: [number, number][]; 
}

export const MOCK_AREAS: AreaData[] = [
  {
    id: "Blok Utara",
    coordinates: [
      [109.903850, -7.213850],
      [109.904250, -7.213850],
      [109.904250, -7.214150],
      [109.903850, -7.214150],
      [109.903850, -7.213850],
    ]
  },
  {
    id: "Blok Selatan",
    coordinates: [
      [109.903900, -7.214250],
      [109.904200, -7.214250],
      [109.904150, -7.214800],
      [109.903950, -7.214800],
      [109.903900, -7.214250],
    ]
  }
];
