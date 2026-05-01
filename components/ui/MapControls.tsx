"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Minus,
  Locate,
  Maximize,
  Minimize,
  Compass,
  Layers,
  Map as MapIcon,
  Satellite,
  Mountain,
  MapPin,
} from "lucide-react";
import type { BaseLayerType } from "@/components/map/MapContainer";

interface MapControlsProps {
  activeLayer: BaseLayerType;
  onLayerChange: (layer: BaseLayerType) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onLocate: () => void;
  isAddingPin?: boolean;
  onToggleAddPin?: () => void;
}

const layerOptions: {
  id: BaseLayerType;
  label: string;
  icon: typeof MapIcon;
}[] = [
    { id: "osm", label: "OpenStreetMap", icon: MapIcon },
    { id: "google-satellite", label: "Google Satellite", icon: Satellite },
    { id: "google-terrain", label: "Google Terrain", icon: Mountain },
  ];

export default function MapControls({
  activeLayer,
  onLayerChange,
  onZoomIn,
  onZoomOut,
  onLocate,
  isAddingPin,
  onToggleAddPin,
}: MapControlsProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showLayers, setShowLayers] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  // Listen for fullscreen changes (e.g. user presses Escape)
  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  const controls = [
    {
      icon: MapPin,
      label: isAddingPin ? "Batal Tambah Pin" : "Tambah Pin",
      onClick: onToggleAddPin || (() => {}),
      id: "ctrl-add-pin",
      isActive: isAddingPin,
    },
    { divider: true },
    { icon: Locate, label: "Lokasi Saya", onClick: onLocate, id: "ctrl-locate" },
    { icon: Compass, label: "Reset Arah", onClick: () => { }, id: "ctrl-compass" },
    { divider: true },
    {
      icon: isFullscreen ? Minimize : Maximize,
      label: isFullscreen ? "Exit Fullscreen" : "Fullscreen",
      onClick: toggleFullscreen,
      id: "ctrl-fullscreen",
    },
  ];

  return (
    <>
      {/* Main Controls (Bottom Right) */}
      <div className="fixed right-4 md:right-6 bottom-4 md:bottom-6 z-30 flex flex-col items-end gap-3 pointer-events-auto ">

        {/* Action Buttons Group (macOS style stack) */}
        <div className="flex flex-col gap-3">
          {controls.map((ctrl, idx) => {
            if ("divider" in ctrl) return <div key={`div-${idx}`} className="h-[1px] w-8 mx-auto bg-white/10" />;
            const Icon = ctrl.icon!;
            return (
              <button
                key={ctrl.id}
                onClick={ctrl.onClick}
                title={ctrl.label}
                className={`w-12 h-12 flex items-center justify-center rounded-full backdrop-blur-xl border border-white/10 shadow-2xl hover:scale-105 active:scale-95 transition-all duration-200 ${
                  "isActive" in ctrl && ctrl.isActive
                    ? "bg-orange-500 hover:bg-orange-600 text-white"
                    : "bg-black/40 hover:bg-black/60 text-white"
                }`}
              >
                <Icon size={22} />
              </button>
            );
          })}

          {/* Layer Switcher Button (macOS style) */}
          <button
            onClick={() => setShowLayers(!showLayers)}
            title="Ganti Lapisan"
            className={`w-12 h-12 flex items-center justify-center rounded-full backdrop-blur-xl border border-white/10 shadow-2xl transition-all duration-200 ${showLayers ? "bg-blue-600 text-white" : "bg-black/40 text-white hover:bg-black/60"
              }`}
          >
            <Layers size={22} />
          </button>
        </div>

        {/* Layer Selection Menu (macOS style) */}
        <div className="relative right-12 bottom-3">
          <AnimatePresence>
            {showLayers && (
              <motion.div
                initial={{ opacity: 0, x: 20, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 20, scale: 0.9 }}
                className="absolute right-[calc(100%+16px)] bottom-0 w-48 p-2 bg-black/60 backdrop-blur-2xl border border-white/10 rounded-3xl flex flex-col gap-1 shadow-2xl"
              >
                {layerOptions.map((layer) => (
                  <button
                    key={layer.id}
                    onClick={() => { onLayerChange(layer.id); setShowLayers(false); }}
                    className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-left transition-all duration-200 ${activeLayer === layer.id ? "bg-blue-600 text-white" : "text-white/80 hover:bg-white/10 hover:text-white"
                      }`}
                  >
                    <layer.icon size={18} />
                    <span className="text-xs font-bold tracking-tight">{layer.label}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}
