"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  MapPin,
  Search,
  Database,
  Thermometer,
  Ruler,
  BarChart3,
  Camera,
  Layers,
  Menu,
  Mic,
  Bell,
  Navigation
} from "lucide-react";

export type TabType = "map" | "home" | "gallery";

interface NavbarProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  onToggleSidebar?: () => void;
}

export default function Navbar({ activeTab, onTabChange, onToggleSidebar }: NavbarProps) {
  if (activeTab !== "map") {
    return null;
  }

  return (
    <>
      {/* Mobile Navbar: Google Maps Style Search Bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-[100] pointer-events-none">
        <motion.div
          initial={{ y: 0, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="m-4 flex items-center gap-3 bg-black/40 backdrop-blur-xl rounded-full shadow-2xl px-4 py-2 pointer-events-auto border border-white/10"
        >
          <button
            onClick={() => { console.log('Navbar Mobile Click'); onToggleSidebar?.(); }}
            className="text-white/70 hover:text-white transition-colors"
          >
            <Menu size={22} />
          </button>
          <div className="flex-1">
            <input
              type="text"
              placeholder="Temukan lahan atau tanaman..."
              className="w-full bg-transparent outline-none text-base text-white placeholder-white/50"
            />
          </div>
          <button className="text-white/50 hover:text-blue-400 transition-colors">
            <Mic size={20} />
          </button>
          <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-xs shadow-inner">
            JD
          </div>
        </motion.div>

        {/* Quick Action Chips (Google Maps Style) */}
        <motion.div
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex gap-2 overflow-x-auto pb-4 px-4 no-scrollbar pointer-events-auto"
        >
          {[
            { id: 'inventory', label: 'Inventory', icon: Database },
            { id: 'sensors', label: 'IoT Sensors', icon: Thermometer },
            { id: 'desain', label: 'Desain Denah', icon: Ruler },
            { id: 'analytics', label: 'Analitik', icon: BarChart3 },
            { id: 'upload', label: 'Foto', icon: Camera },
          ].map((chip) => (
            <button
              key={chip.id}
              className="flex items-center gap-1.5 px-4 py-2 bg-black/40 backdrop-blur-xl rounded-full shadow-xl border border-white/10 whitespace-nowrap active:scale-95 transition-all text-white/80 hover:text-white hover:bg-black/60"
            >
              <chip.icon size={14} className="text-white/60" />
              <span className="text-xs font-bold tracking-tight">{chip.label}</span>
            </button>
          ))}
        </motion.div>
      </div>

      {/* Desktop Navbar: Google Maps Style (Floating Left) */}
      <div className="hidden md:block fixed top-4 left-20 z-[100] pointer-events-none">
        <div className="flex flex-col gap-4">
          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="flex items-center gap-2 bg-white border border-gray-100 rounded-full shadow-2xl px-3 py-2 w-[400px] pointer-events-auto"
          >
            <div className="relative group">
              <button
                onClick={() => { console.log('Navbar Desktop Click'); onToggleSidebar?.(); }}
                className="text-gray-600 p-2 hover:bg-gray-100 rounded-full transition-colors flex items-center justify-center"
              >
                <Menu size={20} />
              </button>

              {/* Dropdown Menu on Hover */}
              <div className="absolute top-full left-0 mt-3 py-2 w-56 bg-white border border-gray-100 shadow-xl rounded-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform origin-top-left group-hover:translate-y-0 -translate-y-2 z-[150] flex flex-col">
                <div className="px-4 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Menu Navigasi
                </div>
                {[
                  { id: 'map', label: 'Map View', href: '/map' },
                  { id: 'home', label: 'Home', href: '/home' },
                  { id: 'tanaman', label: 'Data Tanaman', href: '/Tanaman' },
                  { id: 'gallery', label: 'Design Gallery', href: '/gallery' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      if (onTabChange) onTabChange(tab.id as TabType);
                      // Fallback navigation if needed, though onTabChange handles local state
                      window.location.href = tab.href;
                    }}
                    className={`px-4 py-2.5 text-left text-sm font-medium transition-colors flex items-center gap-3 ${activeTab === tab.id ? 'text-blue-600 bg-blue-50/50' : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'}`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 px-2 border-r border-gray-100">
              <input
                type="text"
                placeholder="Telusuri GSI Maps"
                className="w-full bg-transparent outline-none text-[15px] text-gray-500 placeholder-gray-500"
              />
            </div>
            <div className="flex items-center gap-1 px-1">
              <button className="p-2 text-gray-600 hover:text-blue-400 transition-colors">
                <Search size={20} />
              </button>
              <button className="p-2 text-gray-600 hover:text-blue-400 transition-colors">
                <Navigation size={20} />
              </button>
            </div>
          </motion.div>

        </div>
      </div>

      {/* Desktop Feature Chips (Top Center/Left) */}
      <div className="hidden md:flex fixed top-6 left-[500px] z-50 gap-2 pointer-events-none">
        {[
          { id: 'inventory', label: 'Inventory', icon: Database },
          { id: 'sensors', label: 'IoT Sensors', icon: Thermometer },
          { id: 'measure', label: 'Ukur Luas', icon: Ruler },
          { id: 'analytics', label: 'Analitik', icon: BarChart3 },
          { id: 'upload', label: 'Upload Foto', icon: Camera },
        ].map((chip, idx) => (
          <motion.button
            key={chip.id}
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 + (idx * 0.05) }}
            className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-md border border-gray-100 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-all pointer-events-auto active:scale-95 whitespace-nowrap"
          >
            <chip.icon size={14} className="text-gray-500" />
            <span>{chip.label}</span>
          </motion.button>
        ))}
      </div>
    </>
  );
}
