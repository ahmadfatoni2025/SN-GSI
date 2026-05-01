"use client";

import React, { useEffect, useState, useRef } from "react";
import Map from "ol/Map";
import VectorLayer from "ol/layer/Vector";
import VectorSource from "ol/source/Vector";
import Draw from "ol/interaction/Draw";
import { Style, Fill, Stroke } from "ol/style";
import { PenTool, Check, X as Close } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AddArea({ map }: { map: Map | null }) {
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

  if (!map) return null;

  return (
    <div className="flex flex-col gap-3">
      <AnimatePresence>
        {isDrawing && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-3 flex flex-col gap-2 overflow-hidden"
          >
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
              <span className="text-[var(--color-text-primary)] text-xs font-semibold tracking-wide">Mode Gambar Lahan</span>
            </div>
            <p className="text-[10px] text-[var(--color-text-muted)] leading-relaxed">
              Klik pada area peta untuk menggambar titik lahan. Lakukan klik ganda pada titik terakhir untuk selesai.
            </p>
            
            <div className="flex items-center gap-2 mt-2">
              <button
                onClick={clearDrawing}
                title="Batal & Hapus"
                className="flex-1 bg-white/5 hover:bg-white/10 text-[var(--color-text-secondary)] hover:text-white py-1.5 rounded-lg text-[11px] font-medium transition-colors flex justify-center items-center gap-1.5 cursor-pointer"
              >
                <Close size={12} /> Batal
              </button>
              <button
                onClick={toggleDrawing}
                title="Selesai"
                className="flex-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 py-1.5 rounded-lg text-[11px] font-medium transition-colors flex justify-center items-center gap-1.5 cursor-pointer"
              >
                <Check size={12} /> Selesai
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!isDrawing && (
        <button
          onClick={toggleDrawing}
          className="w-full bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/30 text-orange-400 transition-all rounded-xl px-4 py-3 flex items-center justify-center gap-2 text-sm font-semibold group cursor-pointer"
        >
          <PenTool size={16} className="group-hover:rotate-12 transition-transform" />
          <span>Gambar Lahan Baru</span>
        </button>
      )}
    </div>
  );
}
