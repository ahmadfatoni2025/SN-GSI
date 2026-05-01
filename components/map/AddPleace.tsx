"use client";

import React, { useState } from 'react';
import type { PlantData } from '@/lib/data';

interface AddPleaceProps {
  lon: number;
  lat: number;
  onCancel: () => void;
  onSubmit: (data: PlantData) => void;
}

export default function AddPleace({ lon, lat, onCancel, onSubmit }: AddPleaceProps) {
  const [formData, setFormData] = useState({
    id: `NEW-${Math.floor(Math.random() * 1000)}`,
    variety: 'Kentang Granola',
    status: 'Sehat' as PlantData['status'],
    height: 10,
    phase: 'Seedling' as PlantData['phase'],
    plantingDate: new Date().toISOString().split('T')[0],
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'height' ? Number(value) : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newPlant: PlantData = {
      ...formData,
      lon,
      lat,
      healthScore: formData.status === 'Sehat' ? 95 : formData.status === 'Perawatan' ? 65 : 30,
      photoTimeline: [],
    };
    onSubmit(newPlant);
  };

  return (
    <div className="w-[280px] p-2">
      <div className="mb-4">
        <h3 className="font-bold text-[var(--color-text-primary)] text-sm">Tambah Data Tanaman</h3>
        <p className="text-[10px] text-[var(--color-text-muted)] font-mono mt-1">
          {lat.toFixed(5)}, {lon.toFixed(5)}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        {/* ID Tanaman */}
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold text-[var(--color-text-secondary)] uppercase">ID Tanaman</label>
          <input
            type="text"
            name="id"
            value={formData.id}
            onChange={handleChange}
            className="w-full bg-black/10 border border-white/10 rounded-lg px-3 py-2 text-xs text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent)]"
            required
          />
        </div>

        {/* Varietas */}
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold text-[var(--color-text-secondary)] uppercase">Varietas</label>
          <select
            name="variety"
            value={formData.variety}
            onChange={handleChange}
            className="w-full bg-black/10 border border-white/10 rounded-lg px-3 py-2 text-xs text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent)]"
          >
            <option value="Kentang Granola">Kentang Granola</option>
            <option value="Carica Dieng">Carica Dieng</option>
            <option value="Kopi Arabika">Kopi Arabika</option>
            <option value="Lainnya">Lainnya...</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Status */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-[var(--color-text-secondary)] uppercase">Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full bg-black/10 border border-white/10 rounded-lg px-2 py-2 text-xs text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent)]"
            >
              <option value="Sehat">Sehat</option>
              <option value="Perawatan">Perawatan</option>
              <option value="Kering">Kering</option>
            </select>
          </div>

          {/* Fase */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-[var(--color-text-secondary)] uppercase">Fase</label>
            <select
              name="phase"
              value={formData.phase}
              onChange={handleChange}
              className="w-full bg-black/10 border border-white/10 rounded-lg px-2 py-2 text-xs text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent)]"
            >
              <option value="Seedling">Seedling</option>
              <option value="Vegetative">Vegetative</option>
              <option value="Generative">Generative</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Tinggi */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-[var(--color-text-secondary)] uppercase">Tinggi (cm)</label>
            <input
              type="number"
              name="height"
              value={formData.height}
              onChange={handleChange}
              className="w-full bg-black/10 border border-white/10 rounded-lg px-3 py-2 text-xs text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent)]"
              required
            />
          </div>

          {/* Tanggal Tanam */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-[var(--color-text-secondary)] uppercase">Tgl Tanam</label>
            <input
              type="date"
              name="plantingDate"
              value={formData.plantingDate}
              onChange={handleChange}
              className="w-full bg-black/10 border border-white/10 rounded-lg px-2 py-2 text-xs text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent)]"
              required
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-2 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-2 rounded-lg text-xs font-bold text-[var(--color-text-secondary)] hover:bg-white/5 transition-colors"
          >
            Batal
          </button>
          <button
            type="submit"
            className="flex-1 py-2 rounded-lg text-xs font-bold bg-[var(--color-accent)] text-black hover:bg-[var(--color-accent-secondary)] transition-colors shadow-lg shadow-[var(--color-accent)]/20"
          >
            Simpan
          </button>
        </div>
      </form>
    </div>
  );
}