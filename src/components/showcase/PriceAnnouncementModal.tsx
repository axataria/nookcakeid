"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, PanInfo } from "framer-motion";
import {
  ArrowRight,
  CakeSlice,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  X,
} from "lucide-react";

interface AnnouncementSlide {
  id: string;
  image: string;
  imageAlt: string;
  badgeText: string;
  badgeVariant: "purple" | "amber";
  title: string;
  description: React.ReactNode;
  pills: Array<{
    label: string;
    icon?: boolean;
    highlight?: "purple" | "amber";
  }>;
  footnote: string;
}

const SLIDES: AnnouncementSlide[] = [
  {
    id: "ube-menu",
    image: "/products/bento-ube.webp",
    imageAlt: "The Ube Basque — Ube Burnt Basque Cheesecake",
    badgeText: "Menu Baru · Tersedia Sekarang",
    badgeVariant: "purple",
    title: "Kenalin menu baru: The Ube Basque!",
    description: (
      <>
        Kabar segar dari dapur nook! Kini hadir{" "}
        <strong className="font-bold text-[#00332A]">
          Ube Burnt Basque Cheesecake
        </strong>{" "}
        dengan perpaduan layer ube lembut dan cream cheese lumer. Kamu juga
        bisa pilih base sesuai selera:{" "}
        <strong className="font-bold text-[#0E5B44]">
          None, Brownies, atau Ube
        </strong>
        !
      </>
    ),
    pills: [
      { label: "The Ube Basque · Rp 45.000", icon: true },
      { label: "Base: None · Brownies · Ube", highlight: "purple" },
    ],
    footnote: "Sudah tersedia di menu bento 10 cm. Yuk langsung cobain!",
  },
  {
    id: "price-change",
    image: "/images/bento-price-notice.jpg",
    imageAlt: "Ilustrasi Bento Cake nook & cake",
    badgeText: "Info Harga · Berlaku Sekarang",
    badgeVariant: "amber",
    title: "Wajah baru & rasa makin lumer untuk Bento Cake!",
    description: (
      <>
        Kabar dari dapur nook! Biar makin cantik buat hadiah dan makin lumer di
        setiap suapan, kami sudah memperbarui bahan sekaligus packaging Bento
        Cake. Harga semua varian Bento Cake kini menyesuaikan{" "}
        <strong className="font-bold text-[#B45309]">+Rp 5.000</strong> ya!
      </>
    ),
    pills: [
      { label: "Semua Bento Cake", icon: true },
      { label: "+Rp 5.000", highlight: "amber" },
    ],
    footnote: "Harga di menu sudah termasuk penyesuaian terbaru. Yuk cobain!",
  },
];

export function PriceAnnouncementModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  useEffect(() => {
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  const goToSlide = useCallback(
    (nextIndex: number) => {
      const wrapped = (nextIndex + SLIDES.length) % SLIDES.length;
      setDirection(nextIndex >= activeIndex ? 1 : -1);
      setActiveIndex(wrapped);
    },
    [activeIndex],
  );

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeModal();
      } else if (event.key === "ArrowRight") {
        goToSlide(activeIndex + 1);
      } else if (event.key === "ArrowLeft") {
        goToSlide(activeIndex - 1);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, activeIndex, closeModal, goToSlide]);

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    if (info.offset.x < -45 || info.velocity.x < -300) {
      goToSlide(activeIndex + 1);
    } else if (info.offset.x > 45 || info.velocity.x > 300) {
      goToSlide(activeIndex - 1);
    }
  };

  const handleViewMenu = () => {
    closeModal();
    const menuEl = document.getElementById("menu");
    if (menuEl) {
      menuEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  const slide = SLIDES[activeIndex];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-[#00332A]/55 backdrop-blur-sm"
            onClick={closeModal}
            aria-hidden="true"
          />

          {/* Modal Wrapper with side arrows & bottom swipe bar */}
          <div className="relative z-10 flex w-full max-w-md flex-col items-center">
            <div className="relative flex w-full items-center justify-center">
              {/* Desktop Left Arrow (outside card) */}
              <button
                type="button"
                onClick={() => goToSlide(activeIndex - 1)}
                aria-label="Slide sebelumnya"
                className="hidden sm:inline-flex absolute -left-14 top-1/2 -translate-y-1/2 h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition hover:bg-white/25 hover:scale-105"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>

              {/* Modal Card */}
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-labelledby="price-announcement-title"
                aria-describedby="price-announcement-desc"
                initial={{ opacity: 0, scale: 0.95, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 8 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="flex max-h-[calc(100dvh-4.5rem)] w-full flex-col overflow-hidden rounded-[20px] border border-[#00332A]/15 bg-[#FAF8F5] text-[#00332A] shadow-float sm:max-h-[calc(100dvh-6rem)] sm:rounded-[24px]"
              >
                {/* Top accent strip */}
                <div className="flex shrink-0 items-center justify-between bg-[#0E5B44] px-4 py-2.5 text-[#F4F1E8] sm:px-5 sm:py-3">
                  <div className="flex items-center gap-2 font-mono text-[11px] font-bold tracking-wide">
                    <Sparkles className="h-3.5 w-3.5 text-[#C4DE6E]" />
                    <span>Info dari dapur nook</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-white/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#C4DE6E]">
                      {activeIndex + 1} / {SLIDES.length}
                    </span>
                    <button
                      type="button"
                      onClick={closeModal}
                      aria-label="Tutup pengumuman"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#F4F1E8]/80 transition-colors hover:bg-white/15 hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Scrollable & swipeable content area */}
                <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain">
                  <AnimatePresence mode="wait" initial={false} custom={direction}>
                    <motion.div
                      key={slide.id}
                      custom={direction}
                      initial={{ opacity: 0, x: direction > 0 ? 36 : -36 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: direction > 0 ? -36 : 36 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.2}
                      onDragEnd={handleDragEnd}
                      className="touch-pan-y cursor-grab active:cursor-grabbing select-none"
                    >
                      {/* Clean Illustration */}
                      <div className="relative h-36 w-full overflow-hidden border-b border-[#00332A]/10 bg-[#F4F1E8] sm:h-48">
                        <Image
                          src={slide.image}
                          alt={slide.imageAlt}
                          fill
                          sizes="(max-width: 640px) 100vw, 448px"
                          className="pointer-events-none object-cover"
                          priority
                        />
                      </div>

                      {/* Body */}
                      <div className="p-5 sm:p-7">
                        <div
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-bold sm:px-3 sm:py-1 ${
                            slide.badgeVariant === "purple"
                              ? "border-[#7C3AED]/25 bg-[#F3E8FF] text-[#6D28D9]"
                              : "border-[#D97706]/30 bg-[#FEF3C7] text-[#B45309]"
                          }`}
                        >
                          <Calendar className="h-3.5 w-3.5" />
                          <span>{slide.badgeText}</span>
                        </div>

                        <h2
                          id="price-announcement-title"
                          className="mt-3 font-display text-xl font-extrabold leading-snug text-[#00332A] sm:mt-3.5 sm:text-2xl sm:leading-tight"
                        >
                          {slide.title}
                        </h2>

                        <p
                          id="price-announcement-desc"
                          className="mt-2 text-[13px] leading-relaxed text-[#2E4732] sm:mt-2.5 sm:text-sm"
                        >
                          {slide.description}
                        </p>

                        {/* Compact info pills */}
                        <div className="mt-3.5 flex flex-wrap gap-2 font-mono text-[11px] sm:mt-4 sm:text-xs">
                          {slide.pills.map((pill) => (
                            <span
                              key={pill.label}
                              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 sm:px-3 sm:py-1.5 ${
                                pill.highlight === "purple"
                                  ? "border-[#7C3AED]/25 bg-[#F3E8FF]/70 font-bold text-[#6D28D9]"
                                  : pill.highlight === "amber"
                                    ? "border-[#D97706]/25 bg-[#FEF3C7]/70 font-bold text-[#B45309]"
                                    : "border-[#00332A]/10 bg-[#F4F1E8] text-[#00332A]"
                              }`}
                            >
                              {pill.icon && (
                                <CakeSlice className="h-3.5 w-3.5 text-[#0E5B44]" />
                              )}
                              {pill.label}
                            </span>
                          ))}
                        </div>

                        <p className="mt-3 font-mono text-[11px] text-[#687E6C] sm:mt-3.5">
                          {slide.footnote}
                        </p>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Pinned Actions */}
                <div className="shrink-0 border-t border-[#00332A]/10 bg-[#FAF8F5] px-4 py-3 sm:px-7 sm:py-4 grid grid-cols-2 gap-2 sm:flex sm:justify-end sm:gap-2.5">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="inline-flex w-full items-center justify-center rounded-xl border border-[#00332A]/20 px-4 py-2.5 font-display text-sm font-bold text-[#00332A] transition-colors hover:bg-[#00332A]/5 sm:w-auto"
                  >
                    Oke, siap
                  </button>
                  <button
                    type="button"
                    onClick={handleViewMenu}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0E5B44] px-4 sm:px-5 py-2.5 font-display text-sm font-bold text-[#F4F1E8] transition-colors hover:bg-[#0B4A37] sm:w-auto"
                  >
                    <span>Lihat Menu</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>

              {/* Desktop Right Arrow (outside card) */}
              <button
                type="button"
                onClick={() => goToSlide(activeIndex + 1)}
                aria-label="Slide berikutnya"
                className="hidden sm:inline-flex absolute -right-14 top-1/2 -translate-y-1/2 h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition hover:bg-white/25 hover:scale-105"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </div>

            {/* Bottom Swipe Hint & Dots (below modal card) */}
            <div className="mt-3 flex w-full items-center justify-between gap-3 px-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#00332A]/55 px-3 py-1 backdrop-blur-sm">
                <button
                  type="button"
                  onClick={() => goToSlide(activeIndex - 1)}
                  aria-label="Slide sebelumnya"
                  className="sm:hidden inline-flex items-center justify-center text-white/80 hover:text-white"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <span className="font-mono text-[11px] font-semibold text-[#FAF8F5]">
                  ← Geser untuk info lainnya →
                </span>
                <button
                  type="button"
                  onClick={() => goToSlide(activeIndex + 1)}
                  aria-label="Slide berikutnya"
                  className="sm:hidden inline-flex items-center justify-center text-white/80 hover:text-white"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div
                className="flex items-center gap-2"
                role="tablist"
                aria-label="Pilih slide pengumuman"
              >
                {SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeIndex}
                    aria-label={`Slide ${idx + 1}`}
                    onClick={() => goToSlide(idx)}
                    className={`h-2.5 rounded-full transition-all ${
                      idx === activeIndex
                        ? "w-7 bg-[#FAF8F5] shadow-sm"
                        : "w-2.5 bg-white/40 hover:bg-white/65"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
