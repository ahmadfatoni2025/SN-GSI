"use client";

import { useEffect, useRef, useState } from "react";
import Map from "ol/Map";
import View from "ol/View";
import TileLayer from "ol/layer/Tile";
import VectorLayer from "ol/layer/Vector";
import OSM from "ol/source/OSM";
import XYZ from "ol/source/XYZ";
import VectorSource from "ol/source/Vector";
import Feature from "ol/Feature";
import Point from "ol/geom/Point";
import Polygon from "ol/geom/Polygon";
import { Style, Fill, Stroke, Icon } from "ol/style";
import Overlay from "ol/Overlay";
import { fromLonLat, toLonLat } from "ol/proj";
import { defaults as defaultControls } from "ol/control";
import { MOCK_AREAS, type PlantData } from "@/lib/data";
import { X } from "lucide-react";
import "ol/ol.css";
import AddPleace from "./AddPleace";

export type BaseLayerType = "osm" | "google-satellite" | "topo";

interface MapContainerProps {
  activeLayer: BaseLayerType;
  showPlants: boolean;
  plants: PlantData[];
  isAddingPin?: boolean;
  onAddPlant?: (plant: PlantData) => void;
  onCursorMove?: (coords: { lon: number; lat: number } | null) => void;
  onMapReady?: (map: Map) => void;
  onSelectPlant?: (plant: PlantData) => void;
  userLocation?: { lon: number; lat: number } | null;
}

const getSvgIcon = (color: string) => {
  const svg = `<svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
    <circle cx="16" cy="16" r="14" fill="white" stroke="${color}" stroke-width="2"/>
    <path d="M12 11H20V21H12V11Z" fill="none" stroke="${color}" stroke-width="1.5"/>
    <path d="M10 13H12" stroke="${color}" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M10 19H12" stroke="${color}" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M20 13H22" stroke="${color}" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M20 19H22" stroke="${color}" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M14 9V11" stroke="${color}" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M18 9V11" stroke="${color}" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M14 21V23" stroke="${color}" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M18 21V23" stroke="${color}" stroke-width="1.5" stroke-linecap="round"/>
    <circle cx="14.5" cy="14.5" r="0.5" fill="${color}"/>
    <circle cx="17.5" cy="14.5" r="0.5" fill="${color}"/>
    <circle cx="14.5" cy="17.5" r="0.5" fill="${color}"/>
    <circle cx="17.5" cy="17.5" r="0.5" fill="${color}"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const getUserLocationIcon = () => {
  const svg = `<svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
    <!-- Outer glass ring -->
    <circle cx="20" cy="20" r="14" fill="white" fill-opacity="0.2" stroke="white" stroke-opacity="0.6" stroke-width="1.5"/>
    <!-- Inner glowing circle -->
    <circle cx="20" cy="20" r="8" fill="#3b82f6" fill-opacity="0.3" stroke="white" stroke-width="1.5"/>
    <!-- Center pulse -->
    <circle cx="20" cy="20" r="4" fill="#3b82f6" stroke="white" stroke-width="2">
       <animate attributeName="r" values="3;5;3" dur="1.2s" repeatCount="indefinite" />
       <animate attributeName="opacity" values="1;0.6;1" dur="1.2s" repeatCount="indefinite" />
    </circle>
  </svg>`;
  return `data:image/svg+xml;base64,${btoa(svg)}`;
};

// Layer source factories
function createLayerSource(type: BaseLayerType) {
  switch (type) {
    case "google-satellite":
      return new XYZ({
        url: "https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}",
        maxZoom: 22,
        attributions: "Map data &copy; Google",
      });
    case "topo":
      return new XYZ({
        url: "https://{a-c}.tile.opentopomap.org/{z}/{x}/{y}.png",
        maxZoom: 17,
        attributions:
          'Map data: &copy; <a href="https://opentopomap.org">OpenTopoMap</a>',
      });
    case "osm":
    default:
      return new OSM();
  }
}

type PopupData =
  | { type: "plant"; id: string; status: string }
  | { type: "loading"; lon: number; lat: number }
  | { type: "area"; title: string; lon: number; lat: number; area: number; status: string }
  | { type: "add-pin-form"; lon: number; lat: number };

export default function MapContainer({
  activeLayer,
  showPlants,
  plants,
  isAddingPin,
  onAddPlant,
  onCursorMove,
  onMapReady,
  onSelectPlant,
  userLocation,
}: MapContainerProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<Map | null>(null);
  const baseLayerRef = useRef<TileLayer | null>(null);
  const vectorLayerRef = useRef<VectorLayer<VectorSource> | null>(null);
  const userLayerRef = useRef<VectorLayer<VectorSource> | null>(null);
  const overlayRef = useRef<Overlay | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [popupData, setPopupData] = useState<PopupData | null>(null);

  // Track popup state for event listeners without causing re-binds
  const isPopupOpenRef = useRef(false);

  // Sync ref with state
  useEffect(() => {
    isPopupOpenRef.current = popupData !== null;
  }, [popupData]);

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const baseLayer = new TileLayer({
      source: createLayerSource("google-satellite"),
    });
    baseLayerRef.current = baseLayer;

    // Create plant features
    const plantFeatures = plants.map((plant) => {
      const feature = new Feature({
        geometry: new Point(fromLonLat([plant.lon, plant.lat])),
        type: "plant",
        ...plant,
      });
      return feature;
    });

    const areaFeatures = MOCK_AREAS.map((area) => {
      const feature = new Feature({
        geometry: new Polygon([area.coordinates.map(c => fromLonLat(c))]),
        type: "area",
        ...area,
      });
      return feature;
    });

    const vectorSource = new VectorSource({ features: [...plantFeatures, ...areaFeatures] });
    const vectorLayer = new VectorLayer({
      source: vectorSource,
      style: function (feature) {
        const type = feature.get("type");

        if (type === "area") {
          return new Style({
            stroke: new Stroke({ color: "#f97316", width: 2 }),
            fill: new Fill({ color: "rgba(249, 115, 22, 0.2)" }),
          });
        }

        const status = feature.get("status");
        const fillColor = status === "Sehat" ? "#1e40af" : status === "Perawatan" ? "#f97316" : "#ef4444";

        return new Style({
          image: new Icon({
            src: getSvgIcon(fillColor),
            scale: 1,
            anchor: [0.5, 0.5],
          }),
        });
      },
      minZoom: 15, // Only show plants when zoomed in
    });
    vectorLayerRef.current = vectorLayer;

    const map = new Map({
      target: mapRef.current,
      layers: [baseLayer, vectorLayer],
      view: new View({
        // Center on Dieng, Banjarnegara
        center: fromLonLat([109.904050, -7.214040]),
        zoom: 21,
        minZoom: 2,
        maxZoom: 22,
      }),
      controls: defaultControls({
        zoom: false,
        rotate: false,
        attribution: false,
      }),
    });

    mapInstanceRef.current = map;

    // Setup Popup Overlay
    if (popupRef.current) {
      const overlay = new Overlay({
        element: popupRef.current,
        positioning: "bottom-center",
        stopEvent: false,
        offset: [0, -10],
      });
      map.addOverlay(overlay);
      overlayRef.current = overlay;
    }

    // Fade in animation
    setTimeout(() => setIsLoaded(true), 100);

    // Notify parent
    if (onMapReady) onMapReady(map);

    // Create User Location Layer
    const userSource = new VectorSource();
    const userLayer = new VectorLayer({
      source: userSource,
      style: new Style({
        image: new Icon({
          src: getUserLocationIcon(),
          scale: 1,
        }),
      }),
      zIndex: 100, // Always on top
    });
    userLayerRef.current = userLayer;
    map.addLayer(userLayer);

    return () => {
      map.setTarget(undefined);
      mapInstanceRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update user location marker
  useEffect(() => {
    const userLayer = userLayerRef.current;
    if (!userLayer || !userLocation) return;

    const source = userLayer.getSource();
    if (!source) return;

    source.clear();
    const feature = new Feature({
      geometry: new Point(fromLonLat([userLocation.lon, userLocation.lat])),
    });
    source.addFeature(feature);
    console.log("User location marker added at:", userLocation);
  }, [userLocation]);

  // Update plant markers when plants prop changes
  useEffect(() => {
    const vectorLayer = vectorLayerRef.current;
    if (!vectorLayer) return;
    const source = vectorLayer.getSource();
    if (!source) return;

    // We can clear and recreate all features, or smartly diff. 
    // For simplicity, we just rebuild features for plants and areas.
    source.clear();

    const plantFeatures = plants.map((plant) => {
      return new Feature({
        geometry: new Point(fromLonLat([plant.lon, plant.lat])),
        type: "plant",
        ...plant,
      });
    });

    const areaFeatures = MOCK_AREAS.map((area) => {
      return new Feature({
        geometry: new Polygon([area.coordinates.map(c => fromLonLat(c))]),
        type: "area",
        ...area,
      });
    });

    source.addFeatures([...plantFeatures, ...areaFeatures]);
  }, [plants]);

  // Track cursor position and handle interactions
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const handlePointerMove = (evt: import("ol/MapBrowserEvent").default<PointerEvent>) => {
      if (onCursorMove) {
        const coords = toLonLat(evt.coordinate);
        onCursorMove({ lon: coords[0], lat: coords[1] });
      }

      // Check for hover on plant features
      const hit = map.hasFeatureAtPixel(evt.pixel);
      map.getTargetElement().style.cursor = hit ? "pointer" : "";
    };

    const handlePointerLeave = () => {
      if (onCursorMove) onCursorMove(null);
    };

    const handleClick = (evt: import("ol/MapBrowserEvent").default<PointerEvent>) => {
      // 0. If adding pin mode is active, override other clicks
      if (isAddingPin) {
        const coords = evt.coordinate;
        const lonLat = toLonLat(coords);
        
        setPopupData({
          type: "add-pin-form",
          lon: lonLat[0],
          lat: lonLat[1]
        });
        
        if (overlayRef.current) overlayRef.current.setPosition(coords);
        map.getView().animate({ center: coords, duration: 400 });
        return;
      }

      // Jika popup sedang terbuka, klik di mana saja pada peta akan menutupnya
      if (isPopupOpenRef.current) {
        setPopupData(null);
        if (overlayRef.current) overlayRef.current.setPosition(undefined);
        return;
      }

      const feature = map.forEachFeatureAtPixel(evt.pixel, (feat) => feat);

      if (feature && overlayRef.current) {
        const fType = feature.get("type");

        if (fType === "plant") {
          // 1. Klik pada Pin/Tanaman
          const coords = (feature.getGeometry() as Point).getCoordinates();
          setPopupData({
            type: "plant",
            id: feature.get("id"),
            status: feature.get("status"),
          });
          overlayRef.current.setPosition(coords);
          map.getView().animate({ center: coords, duration: 400 });
        } else if (fType === "area") {
          // 1.5 Klik pada Polygon Area
          const coords = evt.coordinate;
          const lonLat = toLonLat(coords);
          setPopupData({
            type: "area",
            title: feature.get("id"),
            lon: lonLat[0],
            lat: lonLat[1],
            area: parseFloat((Math.random() * 2 + 0.5).toFixed(2)),
            status: "Terdaftar",
          });
          overlayRef.current.setPosition(coords);
          map.getView().animate({ center: coords, duration: 400 });
        }
      } else if (overlayRef.current) {
        // 2. Klik pada Peta Umum (Simulasi Kueri Spasial)
        const coords = evt.coordinate;
        const lonLat = toLonLat(coords);

        // Tampilkan loading dan auto-pan
        setPopupData({
          type: "loading",
          lon: lonLat[0],
          lat: lonLat[1],
        });
        overlayRef.current.setPosition(coords);
        map.getView().animate({ center: coords, duration: 400 });

        // Simulasi network delay dari Supabase PostGIS
        setTimeout(() => {
          setPopupData({
            type: "area",
            title: "Blok Lahan X",
            lon: lonLat[0],
            lat: lonLat[1],
            area: parseFloat((Math.random() * 2 + 0.5).toFixed(2)), // Hektar
            status: "Tersedia",
          });
        }, 1200);
      }
    };

    map.on("pointermove", handlePointerMove);
    map.on("singleclick", handleClick);
    const viewport = map.getViewport();
    viewport.addEventListener("pointerleave", handlePointerLeave);

    return () => {
      map.un("pointermove", handlePointerMove);
      map.un("singleclick", handleClick);
      viewport.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [onCursorMove, isAddingPin]);

  // Handle ESC key to close popup
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPopupData(null);
        if (overlayRef.current) {
          overlayRef.current.setPosition(undefined);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Switch base layer
  useEffect(() => {
    const layer = baseLayerRef.current;
    if (!layer) return;
    layer.setSource(createLayerSource(activeLayer));
  }, [activeLayer]);

  // Toggle plant layer visibility
  useEffect(() => {
    if (vectorLayerRef.current) {
      vectorLayerRef.current.setVisible(showPlants);
      if (!showPlants && overlayRef.current) {
        overlayRef.current.setPosition(undefined);
      }
    }
  }, [showPlants]);

  return (
    <div className="relative w-full h-full">
      {/* Loading overlay */}
      <div
        className={`absolute inset-0 z-10 flex items-center justify-center bg-[var(--color-surface)] transition-opacity duration-700 ${isLoaded ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
      >
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-[var(--color-text-secondary)] tracking-wide">
            Loading Map...
          </span>
        </div>
      </div>

      {/* Map container */}
      <div
        ref={mapRef}
        id="map-container"
        className={`w-full h-full transition-opacity duration-700 ${isLoaded ? "opacity-100" : "opacity-0"
          }`}
      />

      {/* Popup Overlay */}
      <div ref={popupRef} className="absolute pointer-events-auto">
        {popupData && (
          <div className="bg-[var(--color-surface)] border border-[var(--color-border-accent)] p-3 rounded-xl shadow-2xl shadow-black/60 min-w-[200px] transform -translate-x-1/2 -translate-y-[calc(100%+12px)] backdrop-blur-xl relative">

            {/* Close Button */}
            {popupData.type !== "loading" && (
              <button
                onClick={() => {
                  setPopupData(null);
                  if (overlayRef.current) overlayRef.current.setPosition(undefined);
                }}
                className="absolute top-2 right-2 text-[var(--color-text-muted)] hover:text-white transition-colors"
              >
                <X size={14} />
              </button>
            )}

            {/* STATE: Loading */}
            {popupData.type === "loading" && (
              <div className="flex flex-col items-center justify-center py-2 gap-2">
                <div className="w-5 h-5 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
                <span className="text-[10px] text-[var(--color-text-muted)] animate-pulse">Memuat data spasial...</span>
              </div>
            )}

            {/* STATE: Plant Detail */}
            {popupData.type === "plant" && (
              <>
                <div className="font-bold text-[var(--color-text-primary)] border-b border-white/10 pb-2 mb-2 pr-5">
                  <span>{popupData.id}</span>
                </div>
                <div className="text-xs text-[var(--color-text-secondary)] mb-2 flex items-center justify-between">
                  <span>Status:</span>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${popupData.status === "Sehat" ? "bg-emerald-500/20 text-emerald-400" :
                    popupData.status === "Perawatan" ? "bg-amber-500/20 text-amber-400" :
                      "bg-red-500/20 text-red-400"
                    }`}>
                    {popupData.status}
                  </span>
                </div>
                <div className="flex flex-col gap-1.5 mt-3">
                  <button className="text-[10px] bg-[var(--color-accent)]/10 hover:bg-[var(--color-accent)]/20 text-[var(--color-accent)] border border-[var(--color-accent)]/30 rounded-lg px-2 py-1.5 transition-colors font-medium">
                    Catat Perawatan
                  </button>
                  <button className="text-[10px] bg-white/5 hover:bg-white/10 text-white rounded-lg px-2 py-1.5 transition-colors font-medium">
                    Upload Foto
                  </button>
                </div>
              </>
            )}

            {/* STATE: Area Detail */}
            {popupData.type === "area" && (
              <>
                <div className="font-semibold text-sm text-[var(--color-text-primary)] border-b border-white/10 pb-2 mb-2 pr-5">
                  {popupData.title}
                </div>
                <div className="flex flex-col gap-1.5 mb-3">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-[var(--color-text-muted)]">Luas Area</span>
                    <span className="text-[var(--color-text-primary)] font-medium">{popupData.area} Ha</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-[var(--color-text-muted)]">Koordinat</span>
                    <span className="text-[var(--color-accent)] font-mono">{popupData.lat.toFixed(5)}, {popupData.lon.toFixed(5)}</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-[var(--color-text-muted)]">Status</span>
                    <span className="text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded font-medium">{popupData.status}</span>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <button className="text-[10px] bg-[var(--color-accent)] hover:bg-[var(--color-accent-secondary)] text-black rounded-lg px-2 py-1.5 transition-colors font-semibold">
                    Registrasi Lahan
                  </button>
                </div>
              </>
            )}

            {/* STATE: Add Pin Form */}
            {popupData.type === "add-pin-form" && (
              <AddPleace 
                lon={popupData.lon} 
                lat={popupData.lat} 
                onCancel={() => {
                  setPopupData(null);
                  if (overlayRef.current) overlayRef.current.setPosition(undefined);
                }}
                onSubmit={(data) => {
                  if (onAddPlant) onAddPlant(data);
                  setPopupData(null);
                  if (overlayRef.current) overlayRef.current.setPosition(undefined);
                }}
              />
            )}

            {/* Arrow */}
            <div className="absolute left-1/2 -bottom-1.5 -translate-x-1/2 w-3 h-3 bg-[var(--color-surface)] border-b border-r border-[var(--color-border-accent)] transform rotate-45 pointer-events-none"></div>
          </div>
        )}
      </div>
    </div>
  );
}
