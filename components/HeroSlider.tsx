"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

export type HeroSlide = {
  src: string;
  alt: string;
  caption: string;
  /** object-position untuk foto potret agar wajah rombongan tetap terlihat. */
  position?: string;
};

/*
  Latar banner beranda: foto selebar layar yang berganti otomatis (crossfade),
  dengan tombol panah dan titik seperti banner portal resmi. Animasi berhenti
  kalau pengunjung memilih "reduce motion" atau sedang mengarahkan kursor.
*/
export default function HeroSlider({ slides, interval = 6500 }: { slides: HeroSlide[]; interval?: number }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;

  const go = useCallback((n: number) => setIndex((n + count) % count), [count]);

  useEffect(() => {
    if (count < 2 || paused) return;
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const t = setTimeout(() => go(index + 1), interval);
    return () => clearTimeout(t);
  }, [index, paused, count, interval, go]);

  return (
    <div className="absolute inset-0" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {slides.map((s, i) => (
        <Image
          key={s.src}
          src={s.src}
          alt={s.alt}
          fill
          priority={i === 0}
          sizes="100vw"
          className={`object-cover transition-opacity duration-[1200ms] ease-out ${i === index ? "opacity-100" : "opacity-0"}`}
          style={{ objectPosition: s.position ?? "center" }}
        />
      ))}

      {/* Lapisan warna supaya teks tetap terbaca di atas foto apa pun. */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0b1a33]/80 via-[#0f2547]/60 to-[#0b1a33]/85" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(8,18,38,0.45)_75%)]" />

      {count > 1 && (
        <div className="absolute inset-x-0 bottom-16 z-20 flex items-center justify-center gap-3 sm:bottom-20">
          <button
            type="button"
            onClick={() => go(index - 1)}
            aria-label="Foto sebelumnya"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white backdrop-blur transition hover:bg-white/25"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <div className="flex items-center gap-1.5">
            {slides.map((s, i) => (
              <button
                key={s.src}
                type="button"
                onClick={() => go(i)}
                aria-label={`Tampilkan foto ${i + 1}: ${s.caption}`}
                aria-current={i === index}
                className={`h-1.5 rounded-full transition-all ${i === index ? "w-7 bg-white" : "w-1.5 bg-white/45 hover:bg-white/70"}`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => go(index + 1)}
            aria-label="Foto berikutnya"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white backdrop-blur transition hover:bg-white/25"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
      )}

      <p className="absolute bottom-[5.6rem] right-4 z-20 hidden text-[0.68rem] font-medium text-white/70 sm:right-8 lg:block">
        {slides[index]?.caption}
      </p>
    </div>
  );
}
