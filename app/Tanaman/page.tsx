"use client";

import React, { useState } from 'react';
import {
  Search, Filter, ArrowUpDown, RefreshCcw, Settings, Plus,
  Bell, ChevronDown, Download, ChevronRight, ChevronLeft, MoreVertical,
  ArrowUpRight, ArrowDownRight, MoreHorizontal, Calendar
} from 'lucide-react';
import Sidebar from "@/components/ui/Sidebar";
import Image from 'next/image';

// --- Types & Mock Data ---
type Status = 'Active' | 'Warning' | 'Critical' | 'Inactive';

interface Plant {
  id: string;
  name: string;
  phase: string;
  dateAdded: string;
  plantId: string;
  condition: string;
  height: string;
  status: Status;
  avatar: string;
}

interface PlantGroup {
  category: string;
  description: string;
  plants: Plant[];
}

const MOCK_DATA: PlantGroup[] = [
  {
    category: "Kentang Granola",
    description: "Varietas unggulan dari dataran tinggi Dieng",
    plants: [
      { id: "1", name: "Blok Utara A1", phase: "Vegetative", dateAdded: "17 August 2024", plantId: "#KNT01F", condition: "Sehat", height: "45 cm", status: "Active", avatar: "https://images.unsplash.com/photo-1599420186946-7b6fb4e297f0?w=100&h=100&fit=crop" },
      { id: "2", name: "Blok Utara A2", phase: "Seedling", dateAdded: "01 July 2024", plantId: "#KNT01X", condition: "Perawatan", height: "15 cm", status: "Warning", avatar: "https://images.unsplash.com/photo-1599420186946-7b6fb4e297f0?w=100&h=100&fit=crop" },
      { id: "3", name: "Blok Selatan B1", phase: "Generative", dateAdded: "11 April 2024", plantId: "#KNT01R", condition: "Kritis", height: "65 cm", status: "Active", avatar: "https://images.unsplash.com/photo-1599420186946-7b6fb4e297f0?w=100&h=100&fit=crop" },
      { id: "4", name: "Blok Selatan B2", phase: "Vegetative", dateAdded: "12 August 2024", plantId: "#KNT02Q", condition: "Sehat", height: "50 cm", status: "Inactive", avatar: "https://images.unsplash.com/photo-1599420186946-7b6fb4e297f0?w=100&h=100&fit=crop" },
    ]
  },
  {
    category: "Carica Dieng",
    description: "Tanaman endemik khas pegunungan",
    plants: [
      { id: "5", name: "Area Candi 1", phase: "Generative", dateAdded: "16 August 2024", plantId: "#CRC01P", condition: "Sehat", height: "120 cm", status: "Active", avatar: "https://images.unsplash.com/photo-1589136124840-7e7749451bfd?w=100&h=100&fit=crop" },
      { id: "6", name: "Area Candi 2", phase: "Vegetative", dateAdded: "10 July 2024", plantId: "#CRC08X", condition: "Sehat", height: "85 cm", status: "Active", avatar: "https://images.unsplash.com/photo-1589136124840-7e7749451bfd?w=100&h=100&fit=crop" },
      { id: "7", name: "Lereng Bukit 1", phase: "Seedling", dateAdded: "29 January 2024", plantId: "#CRC08R", condition: "Perawatan", height: "40 cm", status: "Inactive", avatar: "https://images.unsplash.com/photo-1589136124840-7e7749451bfd?w=100&h=100&fit=crop" },
    ]
  }
];

const StatusIndicator = ({ status }: { status: Status }) => {
  const styles = {
    Active: "text-emerald-600",
    Warning: "text-amber-500",
    Critical: "text-rose-500",
    Inactive: "text-gray-400"
  };
  const bgStyles = {
    Active: "bg-emerald-500",
    Warning: "bg-amber-500",
    Critical: "bg-rose-500",
    Inactive: "bg-gray-400"
  };

  return (
    <div className={`flex items-center gap-2 ${styles[status]}`}>
      <div className={`w-1.5 h-1.5 rounded-full ${bgStyles[status]}`} />
      <span className="text-sm font-medium">{status}</span>
    </div>
  );
};

export default function DataTanaman() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('data_tanaman');

  return (
    <div className="flex min-h-screen bg-[#fafafa] font-sans text-gray-900">
      <Sidebar
        showPlants={false}
        onTogglePlants={() => { }}
        cursorCoords={null}
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      <main className="flex-1 md:ml-16 w-full max-w-full overflow-x-hidden flex flex-col">
        {/* Content Area */}
        <div className="p-6 lg:p-8 flex-1 max-w-7xl mx-auto w-full flex flex-col gap-6">

          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors shadow-sm h-10">
                <Calendar size={16} className="text-gray-500" />
                Oktober 2024
                <ChevronDown size={14} className="text-gray-400" />
              </button>

              <button className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors shadow-sm h-10">
                <Filter size={16} className="text-gray-500" />
                Filter
              </button>

              <button className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors shadow-sm h-10">
                <ArrowUpDown size={16} className="text-gray-500" />
                Urutkan
              </button>
            </div>

            <div className="flex items-center gap-3">
              <button className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors shadow-sm h-10">
                <RefreshCcw size={16} className="text-gray-500" />
                Muat Ulang
              </button>
              <button className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors shadow-sm h-10">
                <Settings size={16} className="text-gray-500" />
                Tampilan
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors shadow-sm h-10">
                <Plus size={16} />
                Tambah Tabel
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Rata-rata Kesehatan", value: "42.6 %", change: "+1.0%", isPositive: true },
              { label: "Tingkat Pertumbuhan", value: "24.6 %", change: "0.0%", isPositive: null },
              { label: "Estimasi Panen", value: "25.9 %", change: "-2.0%", isPositive: false },
              { label: "Tingkat Keberhasilan", value: "30.1 %", change: "0.0%", isPositive: null }
            ].map((stat, idx) => (
              <div key={idx} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-500">{stat.label}</span>
                  <MoreHorizontal size={16} className="text-gray-400 cursor-pointer" />
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-[26px] font-bold text-gray-900 tracking-tight">{stat.value}</span>
                  <div className={`flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md
                    ${stat.isPositive === true ? 'bg-emerald-50 text-emerald-600' :
                      stat.isPositive === false ? 'bg-rose-50 text-rose-600' :
                        'bg-gray-100 text-gray-500'}`}
                  >
                    {stat.change}
                  </div>
                </div>
                <div className="text-[11px] font-medium text-gray-400 mt-1">Rata-rata Keseluruhan</div>
              </div>
            ))}
          </div>

          {/* Tables Section */}
          <div className="flex flex-col gap-8 mt-4">
            {MOCK_DATA.map((group, groupIdx) => (
              <div key={groupIdx} className="flex flex-col gap-4">
                {/* Group Header */}
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <h2 className="text-[15px] font-bold text-gray-900">{group.category}</h2>
                      <span className="flex items-center justify-center px-1.5 h-5 rounded bg-blue-50 text-blue-600 text-[11px] font-bold">
                        {group.plants.length}
                      </span>
                    </div>
                    <p className="text-[13px] text-gray-500 mt-0.5">{group.description}</p>
                  </div>
                  <button className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors shadow-sm">
                    <Download size={14} className="text-gray-500" />
                    Impor
                    <ChevronDown size={14} className="text-gray-400 ml-1" />
                  </button>
                </div>

                {/* Table */}
                <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse whitespace-nowrap min-w-max">
                      <thead>
                        <tr className="border-b border-gray-200 bg-white">
                          <th className="px-5 py-3.5 text-[12px] font-semibold text-gray-500 w-16">No</th>
                          <th className="px-5 py-3.5 text-[12px] font-semibold text-gray-500">Nama Lengkap</th>
                          <th className="px-5 py-3.5 text-[12px] font-semibold text-gray-500">Fase Tumbuh</th>
                          <th className="px-5 py-3.5 text-[12px] font-semibold text-gray-500">Tanggal Tanam</th>
                          <th className="px-5 py-3.5 text-[12px] font-semibold text-gray-500">ID Tanaman</th>
                          <th className="px-5 py-3.5 text-[12px] font-semibold text-gray-500">Kondisi</th>
                          <th className="px-5 py-3.5 text-[12px] font-semibold text-gray-500">Tinggi</th>
                          <th className="px-5 py-3.5 text-[12px] font-semibold text-gray-500">Status</th>
                          <th className="px-5 py-3.5 text-[12px] font-semibold text-gray-500 w-10"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 bg-white">
                        {group.plants.map((plant, idx) => (
                          <tr key={plant.id} className="hover:bg-gray-50/50 transition-colors group">
                            <td className="px-5 py-3.5 text-[13px] font-medium text-gray-900">{idx + 1}</td>
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-3">
                                <img src={plant.avatar} alt={plant.name} className="w-7 h-7 rounded-full object-cover border border-gray-200" />
                                <span className="text-[13px] font-medium text-gray-900">{plant.name}</span>
                              </div>
                            </td>
                            <td className="px-5 py-3.5 text-[13px] text-gray-600">{plant.phase}</td>
                            <td className="px-5 py-3.5 text-[13px] text-gray-600">{plant.dateAdded}</td>
                            <td className="px-5 py-3.5 text-[13px] font-medium text-gray-500">{plant.plantId}</td>
                            <td className="px-5 py-3.5 text-[13px] text-gray-600">{plant.condition}</td>
                            <td className="px-5 py-3.5 text-[13px] text-gray-600">{plant.height}</td>
                            <td className="px-5 py-3.5">
                              <StatusIndicator status={plant.status} />
                            </td>
                            <td className="px-5 py-3.5">
                              <button className="p-1 rounded-md text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-colors opacity-0 group-hover:opacity-100">
                                <MoreVertical size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination footer only for the first table just like in the screenshot */}
                  {groupIdx === 0 && (
                    <div className="px-5 py-3 border-t border-gray-100 bg-white flex items-center justify-between text-sm text-gray-500">
                      <span className="text-[12px]">1 - 4 dari 8 Tanaman</span>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center px-2 py-1 border border-gray-200 rounded-md bg-white cursor-pointer mr-2">
                          <span className="text-[12px] font-medium">1 - 4</span>
                          <ChevronDown size={14} className="text-gray-400 ml-1" />
                        </div>
                        <button className="px-3 py-1.5 border border-gray-200 rounded-lg bg-white hover:bg-gray-50 transition-colors text-[12px] font-medium text-gray-500">Sebelumnya</button>
                        <button className="px-3 py-1.5 border border-gray-200 rounded-lg bg-white hover:bg-gray-50 transition-colors text-[12px] font-medium text-gray-900">Selanjutnya</button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

        </div>
      </main>
    </div>
  );
}