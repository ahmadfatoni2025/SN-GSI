"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  Map as MapIcon,
  ChevronLeft,
  Sprout,
  Navigation,
  MapPin,
  Info,
  Menu,
  X,
  Columns,
  Bookmark,
  History,
  MessageSquareText,
  Users,
  Activity,
  ShieldCheck,
  Share2,
  Printer,
  Languages,
  Home as HomeIcon,
  LayoutGrid,
  Camera,
  Ruler,
  Check,
  X as Close
} from "lucide-react";
import type Map from "ol/Map";
import { MOCK_PLANTS, type PlantData } from "@/lib/data";

// OpenLayers imports for drawing
import VectorLayer from "ol/layer/Vector";
import VectorSource from "ol/source/Vector";
import Draw from "ol/interaction/Draw";
import { Style, Fill, Stroke } from "ol/style";

interface SidebarProps {
  showPlants: boolean;
  onTogglePlants: () => void;
  cursorCoords: { lon: number; lat: number } | null;
  map?: Map | null;
  isOpen: boolean;
  onToggle: () => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
  selectedPlant?: PlantData | null;
  onClearSelection?: () => void;
}

function formatCoord(value: number, isLat: boolean): string {
  const dir = isLat ? (value >= 0 ? "N" : "S") : value >= 0 ? "E" : "W";
  const abs = Math.abs(value);
  const deg = Math.floor(abs);
  const minRaw = (abs - deg) * 60;
  const min = Math.floor(minRaw);
  const sec = ((minRaw - min) * 60).toFixed(1);
  return `${deg}° ${min}' ${sec}" ${dir}`;
}

export default function Sidebar({
  showPlants,
  onTogglePlants,
  cursorCoords,
  map,
  isOpen,
  onToggle,
  activeTab,
  onTabChange,
  selectedPlant,
  onClearSelection,
}: SidebarProps) {
  const getDAP = (date: string) => {
    const planting = new Date(date);
    const now = new Date();
    const diff = now.getTime() - planting.getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  };

  // --- DRAWING LOGIC (From AddArea.tsx) ---
  const [isDrawing, setIsDrawing] = useState(false);
  const drawInteractionRef = useRef<Draw | null>(null);
  const vectorSourceRef = useRef<VectorSource | null>(null);
  const vectorLayerRef = useRef<VectorLayer<VectorSource> | null>(null);

  useEffect(() => {
    if (!map) return;

    // Initialize temporary drawing layer
    const source = new VectorSource({ wrapX: false });
    const vector = new VectorLayer({
      source: source,
      style: new Style({
        fill: new Fill({ color: "rgba(249, 115, 22, 0.2)" }),
        stroke: new Stroke({ color: "#f97316", width: 2 }),
      }),
      zIndex: 10, // above other layers
    });

    map.addLayer(vector);
    vectorSourceRef.current = source;
    vectorLayerRef.current = vector;

    return () => {
      if (drawInteractionRef.current) map.removeInteraction(drawInteractionRef.current);
      map.removeLayer(vector);
    };
  }, [map]);

  const toggleDrawing = () => {
    if (!map || !vectorSourceRef.current) return;

    if (isDrawing) {
      // Stop drawing
      if (drawInteractionRef.current) {
        map.removeInteraction(drawInteractionRef.current);
        drawInteractionRef.current = null;
      }
      setIsDrawing(false);
    } else {
      // Start drawing
      const draw = new Draw({
        source: vectorSourceRef.current,
        type: "Polygon",
        style: new Style({
          fill: new Fill({ color: "rgba(249, 115, 22, 0.4)" }),
          stroke: new Stroke({ color: "#f97316", width: 2, lineDash: [8, 8] }),
        }),
      });

      draw.on("drawend", (e) => {
        // Stop drawing after one polygon is completed
        if (drawInteractionRef.current) {
          map.removeInteraction(drawInteractionRef.current);
          drawInteractionRef.current = null;
        }
        setIsDrawing(false);
      });

      map.addInteraction(draw);
      drawInteractionRef.current = draw;
      setIsDrawing(true);

      // Close sidebar so map is visible
      if (isOpen) onToggle();
    }
  };

  const clearDrawing = () => {
    if (vectorSourceRef.current) {
      vectorSourceRef.current.clear();
    }
    if (isDrawing) {
      toggleDrawing(); // Stop current drawing
    }
  };

  useEffect(() => {
    if (!isDrawing) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        clearDrawing();
      } else if (e.key === "Enter") {
        if (drawInteractionRef.current) {
          try {
            drawInteractionRef.current.finishDrawing();
          } catch (error) {
            // If finishing fails (e.g., no points yet), just toggle off
            toggleDrawing();
          }
        } else {
          toggleDrawing();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDrawing]);

  return (
    <>
      {/* Desktop Sidebar Rail (Google Maps Style) */}
      <div className="hidden md:flex fixed top-0 left-0 bottom-0 w-16 bg-white z-[120] flex-col items-center py-4 border-r border-gray-200">
        {/* Menu Icon (Primary Trigger) */}
        <button
          onClick={onToggle}
          className={`flex items-center justify-center w-full py-4 transition-colors ${isOpen ? 'text-blue-600 bg-blue-50' : 'text-gray-500 hover:bg-gray-100'}`}
        >
          <Menu size={24} />
        </button>

        <div className="flex flex-col items-center gap-6 mt-4 w-full">
          {[
            { id: 'Home', label: 'Home', icon: HomeIcon, link: "/home" },
            { id: 'explore', label: 'Explore', icon: MapIcon, link: "/map" },
            { id: 'tempat', label: 'Tempat', icon: MapPin, link: "/Tempat" },
            { id: 'data_tanaman', label: 'Data', icon: LayoutGrid, link: "/Tanaman" },
            { id: 'dokumentasi', label: 'Foto', icon: Camera, link: "/gallery" },
            { id: 'gambar', label: 'add area', icon: Ruler, action: toggleDrawing },
          ].filter(item => item.id !== 'gambar' || activeTab === 'map').map((item) => {
            if (item.action) {
              return (
                <button
                  key={item.id}
                  onClick={item.action}
                  className="flex flex-col items-center gap-1 w-full py-2 hover:bg-gray-100 transition-colors group"
                >
                  <item.icon size={20} className="text-gray-600 group-hover:text-blue-600" />
                  <span className="text-[10px] text-gray-500 group-hover:text-blue-600">{item.label}</span>
                </button>
              );
            }
            return (
              <Link
                key={item.id}
                href={item.link as string}
                className="flex flex-col items-center gap-1 w-full py-2 hover:bg-gray-100 transition-colors group"
              >
                <item.icon size={20} className="text-gray-600 group-hover:text-blue-600" />
                <span className="text-[10px] text-gray-500 group-hover:text-blue-600">{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="mt-auto flex flex-col items-center gap-4 w-full">
          <button className="flex flex-col items-center gap-1 w-full py-2 hover:bg-gray-100 transition-colors">
            <Info size={20} className="text-gray-600" />
            <span className="text-[10px] text-gray-500">About</span>
          </button>
        </div>
      </div>

      {/* Floating Drawing UI when isDrawing is active */}
      <AnimatePresence>
        {isDrawing && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[130] bg-white border border-orange-200 rounded-2xl shadow-2xl p-4 flex flex-col gap-3 min-w-[300px]"
          >
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse" />
              <span className="text-gray-800 text-sm font-bold tracking-wide">Mode Gambar Lahan</span>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed">
              Klik pada area peta untuk menggambar titik lahan. Lakukan klik ganda pada titik terakhir untuk selesai.
            </p>

            <div className="flex items-center gap-2 mt-2">
              <button
                onClick={clearDrawing}
                title="Batal & Hapus"
                className="flex-1 bg-gray-50 hover:bg-gray-100 text-gray-600 py-2 rounded-xl text-xs font-bold transition-colors flex justify-center items-center gap-1.5 cursor-pointer border border-gray-200"
              >
                <Close size={14} /> Batal
              </button>
              <button
                onClick={toggleDrawing}
                title="Selesai"
                className="flex-1 bg-orange-50 hover:bg-orange-100 text-orange-600 py-2 rounded-xl text-xs font-bold transition-colors flex justify-center items-center gap-1.5 cursor-pointer border border-orange-200"
              >
                <Check size={14} /> Selesai
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Responsive Panel (Bottom Sheet on Mobile, Sidebar on Desktop) */}
      <motion.aside
        initial={false}
        animate={
          isOpen
            ? { x: 0, opacity: 1 }
            : { x: "-100%", opacity: 0 }
        }
        transition={{ duration: 0 }}
        className={`fixed z-[110] flex flex-col shadow-2xl
          top-0 bottom-0 left-0 w-[280px] md:w-[360px] bg-white border-r border-gray-200
          md:left-16
          ${!isOpen ? "pointer-events-none" : "pointer-events-auto"}
        `}
      >
        {selectedPlant ? (
          /* ================= DETAIL TANAMAN VIEW ================= */
          <div className="flex flex-col h-full bg-white">
            {/* Detail Header */}
            <div className="flex items-center gap-4 p-4 border-b border-gray-100">
              <button onClick={onClearSelection} className="p-2 hover:bg-gray-100 rounded-full text-gray-500">
                <ChevronLeft size={20} />
              </button>
              <div>
                <h2 className="text-lg font-bold text-gray-800">{selectedPlant.id}</h2>
                <p className="text-xs text-gray-500 font-medium">{selectedPlant.variety}</p>
              </div>
              <div className={`ml-auto px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${selectedPlant.status === 'Sehat' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                }`}>
                {selectedPlant.status}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-6">
              {/* Core Growth Metrics (DAP & Phase) */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
                  <div className="flex items-center gap-2 mb-1">
                    <History size={14} className="text-blue-600" />
                    <span className="text-[10px] font-bold text-blue-600/70 uppercase">Usia Tanam</span>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black text-blue-700">{getDAP(selectedPlant.plantingDate)}</span>
                    <span className="text-xs font-bold text-blue-700/60">HPT</span>
                  </div>
                </div>
                <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
                  <div className="flex items-center gap-2 mb-1">
                    <Sprout size={14} className="text-emerald-600" />
                    <span className="text-[10px] font-bold text-emerald-600/70 uppercase">Fase</span>
                  </div>
                  <div className="text-sm font-bold text-emerald-700">{selectedPlant.phase}</div>
                </div>
              </div>

              {/* Health & Progress Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
                    <Activity size={16} className="text-blue-500" />
                    Skor Kesehatan
                  </h3>
                  <span className="text-sm font-black text-blue-600">{selectedPlant.healthScore}/100</span>
                </div>
                <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${selectedPlant.healthScore}%` }}
                    className={`h-full ${selectedPlant.healthScore > 80 ? 'bg-blue-500' : 'bg-orange-500'}`}
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-gray-400 font-bold uppercase">Tinggi Aktual</span>
                    <span className="text-sm font-bold text-gray-700">{selectedPlant.height} cm</span>
                  </div>
                  <div className="flex flex-col text-right">
                    <span className="text-[10px] text-gray-400 font-bold uppercase">Prediksi Panen</span>
                    <span className="text-sm font-bold text-gray-700">~ 25 Hari lagi</span>
                  </div>
                </div>
              </div>

              {/* Photo Timeline (Google Maps inspired gallery) */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <Camera size={16} className="text-blue-500" />
                  Timeline Foto
                </h3>
                <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                  {selectedPlant.photoTimeline.length > 0 ? (
                    selectedPlant.photoTimeline.map((photo, i: number) => (
                      <div key={i} className="flex-shrink-0 w-32 h-40 rounded-xl overflow-hidden relative group border border-gray-100 shadow-sm">
                        <img src={photo.url} alt="Growth" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                        <div className="absolute bottom-2 left-2 right-2">
                          <p className="text-[10px] font-bold text-white leading-tight">{photo.note}</p>
                          <p className="text-[8px] text-white/70 mt-0.5">{photo.date}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="w-full py-8 bg-gray-50 rounded-2xl flex flex-col items-center justify-center border-2 border-dashed border-gray-200">
                      <Camera size={24} className="text-gray-300 mb-2" />
                      <p className="text-[10px] text-gray-400 font-medium">Belum ada dokumentasi foto</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 grid grid-cols-2 gap-2">
                <button className="flex items-center justify-center gap-2 py-3 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200">
                  <MessageSquareText size={14} />
                  Laporan Inspeksi
                </button>
                <button className="flex items-center justify-center gap-2 py-3 bg-white border border-blue-200 text-blue-600 rounded-xl text-xs font-bold hover:bg-blue-50 transition-colors">
                  <Activity size={14} />
                  Grafik Tumbuh
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* ================= MAIN MENU VIEW ================= */
          <>
            {/* Google Maps Style Header */}
            <div className="flex flex-col shrink-0">
              <div className="flex items-center justify-between p-4 border-b border-gray-100">
                <div className="flex items-center gap-1">
                  <span className="text-xl font-medium text-gray-600 tracking-tight">GSI</span>
                  <span className="text-xl font-medium text-gray-400 tracking-tight">Maps</span>
                </div>
                <button onClick={onToggle} className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="border-b border-gray-100" />
            </div>

            {/* Scrollable Menu Content */}
            <div className="flex-1 overflow-y-auto custom-scrollbar py-2">
              {/* Section 0: Main Navigation (Tabs moved from Navbar) */}
              <div className="pb-2 border-b border-gray-100">
                {[
                  { id: 'map', label: 'Map View', icon: MapIcon, href: '/map' },
                  { id: 'home', label: 'Home', icon: HomeIcon, href: '/home' },
                  { id: 'gallery', label: 'Design Gallery', icon: LayoutGrid, href: '/gallery' },
                ].map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <Link
                      key={tab.id}
                      href={tab.href}
                      onClick={() => { onToggle(); }}
                      className={`w-full flex items-center gap-6 px-5 py-3 transition-colors group ${isActive ? 'bg-blue-50' : 'hover:bg-gray-100'}`}
                    >
                      <tab.icon size={22} className={isActive ? 'text-blue-600' : 'text-gray-500 group-hover:text-blue-600'} />
                      <span className={`text-[15px] font-medium ${isActive ? 'text-blue-600' : 'text-gray-700'}`}>{tab.label}</span>
                    </Link>
                  );
                })}
              </div>

              {/* Section 1: User Actions */}
              <div className="py-2 border-b border-gray-100">
                {[
                  { label: 'Lahan Tersimpan', icon: Bookmark },
                  { label: 'Terbaru', icon: History },
                  { label: 'Data Lapangan', icon: MessageSquareText },
                  { label: 'Pantau Tim', icon: Users },
                  { label: 'Riwayat Lahan', icon: Activity },
                  { label: 'Manajemen Data', icon: ShieldCheck },
                ].map((item, idx) => (
                  <button key={idx} className="w-full flex items-center gap-6 px-5 py-2.5 hover:bg-gray-100 transition-colors group">
                    <item.icon size={22} className="text-gray-500 group-hover:text-blue-600" />
                    <span className="text-[15px] text-gray-700">{item.label}</span>
                  </button>
                ))}
              </div>

              {/* Section 2: Tools */}
              <div className="py-2 border-b border-gray-100">
                {[
                  { label: 'Bagikan Laporan', icon: Share2 },
                  { label: 'Cetak Peta', icon: Printer },
                ].map((item, idx) => (
                  <button key={idx} className="w-full flex items-center gap-6 px-5 py-2.5 hover:bg-gray-100 transition-colors group">
                    <item.icon size={22} className="text-gray-500 group-hover:text-blue-600" />
                    <span className="text-[15px] text-gray-700">{item.label}</span>
                  </button>
                ))}
              </div>

              {/* Section 3: Add/Edit */}
              <div className="py-2 border-b border-gray-100">
                <button className="w-full px-5 py-2.5 text-left hover:bg-gray-100 text-[15px] text-gray-700">Tambahkan lokasi baru</button>
                <button className="w-full px-5 py-2.5 text-left hover:bg-gray-100 text-[15px] text-gray-700">Daftarkan Lahan Anda</button>
                <button className="w-full px-5 py-2.5 text-left hover:bg-gray-100 text-[15px] text-gray-700">Edit peta</button>
              </div>

              {/* Section 4: Help */}
              <div className="py-2 border-b border-gray-100">
                <button className="w-full px-5 py-2.5 text-left hover:bg-gray-100 text-[15px] text-gray-700">Tips dan trik</button>
                <button className="w-full px-5 py-2.5 text-left hover:bg-gray-100 text-[15px] text-gray-700">Dapatkan bantuan</button>
              </div>

              {/* Section 5: Settings */}
              <div className="py-2">
                <button className="w-full flex items-center gap-6 px-5 py-2.5 hover:bg-gray-100 transition-colors group">
                  <Languages size={22} className="text-gray-500" />
                  <span className="text-[15px] text-gray-700">Bahasa</span>
                </button>
                <button className="w-full px-5 py-2.5 text-left hover:bg-gray-100 text-[15px] text-gray-700">Setelan GSI</button>
                <button className="w-full px-5 py-2.5 text-left hover:bg-gray-100 text-[15px] text-gray-700">Histori Aktivitas</button>
              </div>
            </div>
          </>
        )}

        {/* Footer info */}
        <div className="p-4 border-t border-gray-100 bg-gray-50 shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-gray-400 hover:text-blue-500 transition-colors cursor-help">
              <Info size={14} />
              <span className="text-xs font-medium">Bantuan & Panduan</span>
            </div>
            {cursorCoords && (
              <div className="text-[10px] font-mono text-gray-400 text-right">
                <div>{formatCoord(cursorCoords.lat, true)}</div>
                <div>{formatCoord(cursorCoords.lon, false)}</div>
              </div>
            )}
          </div>
        </div>
      </motion.aside>
    </>
  );
}
