"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import dynamic from "next/dynamic";
import { fromLonLat } from "ol/proj";
import type { BaseLayerType } from "@/components/map/MapContainer";
import Sidebar from "@/components/ui/Sidebar";
import MapControls from "@/components/ui/MapControls";
import Navbar, { TabType } from "@/components/ui/Navbar";
import Home from "@/components/Home/Home";
import type Map from "ol/Map";
import type { PlantData } from "@/lib/data";

// Dynamically import MapContainer to avoid SSR issues with OpenLayers
const MapContainer = dynamic(
  () => import("@/components/map/MapContainer"),
  { ssr: false }
);

export default function App() {
  const [activeLayer, setActiveLayer] = useState<BaseLayerType>("google-satellite");
  const [showPlants, setShowPlants] = useState(true);
  const [cursorCoords, setCursorCoords] = useState<{
    lon: number;
    lat: number;
  } | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>("map");
  const [mapObj, setMapObj] = useState<Map | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedPlant, setSelectedPlant] = useState<PlantData | null>(null);
  const [userLocation, setUserLocation] = useState<{ lon: number; lat: number } | null>(null);
  const [plants, setPlants] = useState<PlantData[]>([]);
  const [isAddingPin, setIsAddingPin] = useState(false);

  // Initialize plants from MOCK_PLANTS only once on client
  useEffect(() => {
    import("@/lib/data").then((mod) => {
      setPlants(mod.MOCK_PLANTS);
    });
  }, []);

  const handleAddPlant = useCallback((newPlant: PlantData) => {
    setPlants(prev => [...prev, newPlant]);
    setIsAddingPin(false);
  }, []);

  const toggleSidebar = () => {
    console.log("Toggling Sidebar (Map Page). New State:", !isSidebarOpen);
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleCursorMove = useCallback(
    (coords: { lon: number; lat: number } | null) => {
      setCursorCoords(coords);
    },
    []
  );

  const handleMapReady = useCallback((map: Map) => {
    setMapObj(map);
  }, []);

  const handleZoomIn = useCallback(() => {
    const view = mapObj?.getView();
    if (view) {
      view.animate({ zoom: (view.getZoom() ?? 5) + 1, duration: 250 });
    }
  }, [mapObj]);

  const handleZoomOut = useCallback(() => {
    const view = mapObj?.getView();
    if (view) {
      view.animate({ zoom: (view.getZoom() ?? 5) - 1, duration: 250 });
    }
  }, [mapObj]);

  const handleLocate = useCallback(() => {
    if (!navigator.geolocation || !mapObj) return;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { longitude, latitude } = position.coords;
        setUserLocation({ lon: longitude, lat: latitude });
        const view = mapObj?.getView();
        if (view) {
          view.animate({
            center: fromLonLat([longitude, latitude]),
            zoom: 18,
            duration: 1000,
          });
        }
      },
      (err) => {
        console.warn("Geolocation error:", err.message);
        alert("Gagal mendapatkan lokasi: " + err.message);
      }
    );
  }, [mapObj]);

  return (
    <div id="gis-app" className="relative w-screen h-screen overflow-hidden bg-[var(--background)]">

      {/* Top Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onToggleSidebar={toggleSidebar}
      />

      {/* Main Content Area based on Tab */}
      {activeTab === "map" && (
        <>
          {/* Full-screen Map */}
          <MapContainer
            activeLayer={activeLayer}
            showPlants={showPlants}
            plants={plants}
            isAddingPin={isAddingPin}
            onAddPlant={handleAddPlant}
            onCursorMove={handleCursorMove}
            onMapReady={handleMapReady}
            onSelectPlant={(plant) => {
              setSelectedPlant(plant);
              setIsSidebarOpen(true); // Open sidebar to show details
            }}
            userLocation={userLocation}
          />

          {/* Sidebar Overlay */}
          <Sidebar
            showPlants={showPlants}
            onTogglePlants={() => setShowPlants(!showPlants)}
            cursorCoords={cursorCoords}
            map={mapObj}
            isOpen={isSidebarOpen}
            onToggle={toggleSidebar}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            selectedPlant={selectedPlant}
            onClearSelection={() => setSelectedPlant(null)}
          />

          {/* Map Controls */}
          <MapControls
            activeLayer={activeLayer}
            onLayerChange={setActiveLayer}
            onZoomIn={handleZoomIn}
            onZoomOut={handleZoomOut}
            onLocate={handleLocate}
            isAddingPin={isAddingPin}
            onToggleAddPin={() => setIsAddingPin(!isAddingPin)}
          />
        </>
      )}

      {activeTab === "home" && (
        <Home />
      )}

      {activeTab === "gallery" && (
        <div className="w-full h-full flex items-center justify-center pt-20">
          <p className="text-[var(--color-text-secondary)]">Design Gallery Coming Soon</p>
        </div>
      )}

    </div>
  );
}
