import React from 'react';
import { motion } from 'framer-motion';

export default function Home() {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[var(--color-background)] pt-20">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-4xl font-bold text-[var(--color-text-primary)] mb-4 tracking-tight">
          Welcome to GIS Explorer
        </h1>
        <p className="text-[var(--color-text-secondary)] text-lg max-w-md mx-auto leading-relaxed">
          Pusat informasi spasial terpadu. Silakan navigasi ke tab <strong className="text-[var(--color-accent)] font-semibold">Map View</strong> di atas untuk mulai memantau lahan dan tanaman secara interaktif.
        </p>
      </motion.div>
    </div>
  );
}
