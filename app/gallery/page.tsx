"use client";

import Sidebar from "@/components/ui/Sidebar";
import Navbar from "@/components/ui/Navbar";
import { useState } from "react";
import { LayoutGrid, Image as ImageIcon, Sparkles } from "lucide-react";

export default function GalleryPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <main className="relative min-h-screen bg-gray-50">
      <Navbar activeTab="gallery" onTabChange={() => {}} onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
      
      <div className="pt-20 px-6 md:pl-24 max-w-7xl mx-auto">
        <header className="mb-10 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 text-white rounded-3xl mb-4 shadow-xl shadow-blue-200">
            <LayoutGrid size={32} />
          </div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Design Gallery</h1>
          <p className="text-gray-500 mt-2 font-medium">Inspirasi visual dan aset desain sistem GSI.</p>
        </header>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="aspect-square bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm group cursor-pointer hover:shadow-xl transition-all duration-300">
              <div className="w-full h-full bg-gray-100 flex items-center justify-center group-hover:scale-110 transition-transform">
                <ImageIcon size={40} className="text-gray-300" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <Sidebar 
        isOpen={isSidebarOpen} 
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)} 
        activeTab="gallery" 
        onTabChange={() => {}}
        showPlants={true}
        onTogglePlants={() => {}}
        cursorCoords={null}
      />
    </main>
  );
}
