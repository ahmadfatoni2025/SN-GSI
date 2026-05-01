"use client";

import Sidebar from "@/components/ui/Sidebar";
import Navbar from "@/components/ui/Navbar";
import { useState } from "react";
import { Home as HomeIcon, Sprout, TrendingUp, Users } from "lucide-react";

export default function HomePage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <main className="relative min-h-screen bg-gray-50">
      <Navbar activeTab="home" onTabChange={() => {}} onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
      
      <div className="pt-20 px-6 md:pl-24 max-w-7xl mx-auto">
        <header className="mb-10">
          <h1 className="text-3xl font-black text-gray-900 tracking-tight flex items-center gap-3">
            <HomeIcon className="text-blue-600" size={32} />
            Dashboard Utama
          </h1>
          <p className="text-gray-500 mt-2 font-medium">Selamat datang di pusat kendali GSI Maps.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4">
              <Sprout size={24} />
            </div>
            <h3 className="text-lg font-bold text-gray-800">Total Lahan</h3>
            <p className="text-3xl font-black text-blue-600 mt-1">128 Ha</p>
          </div>
          
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-4">
              <TrendingUp size={24} />
            </div>
            <h3 className="text-lg font-bold text-gray-800">Efisiensi Tumbuh</h3>
            <p className="text-3xl font-black text-emerald-600 mt-1">94.2%</p>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mb-4">
              <Users size={24} />
            </div>
            <h3 className="text-lg font-bold text-gray-800">Tim Aktif</h3>
            <p className="text-3xl font-black text-purple-600 mt-1">14 Personel</p>
          </div>
        </div>
      </div>

      <Sidebar 
        isOpen={isSidebarOpen} 
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)} 
        activeTab="home" 
        onTabChange={() => {}}
        showPlants={true}
        onTogglePlants={() => {}}
        cursorCoords={null}
      />
    </main>
  );
}
