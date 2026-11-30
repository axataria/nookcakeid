"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CakeSlice, Calendar, Sparkles, X } from "lucide-react";

export function PriceAnnouncementModal() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(true);
  }, []);

  const closeModal = () => {
    setIsOpen(false);
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const handleViewMenu = () => {
    closeModal();
    const menuEl = document.getElementById("menu");
    if (menuEl) {
      menuEl.scrollIntoView({ behavior: "smooth" });
    }
  };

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
            className="relative z-10 flex max-h-[calc(100dvh-1.5rem)] w-full max-w-md flex-col overflow-hidden rounded-[20px] border border-[#00332A]/15 bg-[#FAF8F5] text-[#00332A] shadow-float sm:max-h-[calc(100dvh-3rem)] sm:rounded-[24px]"
          >
            {/* Top accent strip */}
            <div className="flex shrink-0 items-center justify-between bg-[#0E5B44] px-4 py-2.5 text-[#F4F1E8] sm:px-5 sm:py-3">
              <div className="flex items-center gap-2 font-mono text-[11px] font-bold tracking-wide">
                <Sparkles className="h-3.5 w-3.5 text-[#C4DE6E]" />
                <span>Info dari dapur nook</span>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup pengumuman"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#F4F1E8]/80 transition-colors hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable content area for short mobile viewports */}
            <div className="overflow-y-auto overscroll-contain">
              {/* Illustration */}
              <div className="relative h-32 w-full overflow-hidden border-b border-[#00332A]/10 bg-[#F4F1E8] sm:h-44">
                <Image
                  src="/images/bento-price-notice.jpg"
                  alt="Ilustrasi Bento Cake nook & cake"
                  fill
                  sizes="(max-width: 640px) 100vw, 448px"
                  className="object-cover"
                  priority
                />
              </div>

              {/* Body */}
              <div className="p-5 sm:p-7">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D97706]/30 bg-[#FEF3C7] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#B45309] sm:px-3 sm:py-1">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Mulai 1 Des 2026</span>
                </div>

                <h2
                  id="price-announcement-title"
                  className="mt-3 font-display text-xl font-extrabold leading-snug text-[#00332A] sm:mt-3.5 sm:text-2xl sm:leading-tight"
                >
                  Wajah baru &amp; rasa makin lumer untuk Bento Cake!
                </h2>

                <p
                  id="price-announcement-desc"
                  className="mt-2 text-[13px] leading-relaxed text-[#2E4732] sm:mt-2.5 sm:text-sm"
                >
                  Kabar dari dapur nook! Biar makin cantik buat hadiah dan makin
                  lumer di setiap suapan, kami perbarui bahan sekaligus packaging
                  Bento Cake. Mulai{" "}
                  <strong className="font-bold text-[#00332A]">
                    1 Desember 2026
                  </strong>
                  , ada penyesuaian harga{" "}
                  <strong className="font-bold text-[#B45309]">
                    +Rp 5.000
                  </strong>{" "}
                  ya!
                </p>

                {/* Compact info pills */}
                <div className="mt-3.5 flex flex-wrap gap-2 font-mono text-[11px] sm:mt-4 sm:text-xs">
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#00332A]/10 bg-[#F4F1E8] px-2.5 py-1 text-[#00332A] sm:px-3 sm:py-1.5">
                    <CakeSlice className="h-3.5 w-3.5 text-[#0E5B44]" />
                    Semua Bento Cake
                  </span>
                  <span className="inline-flex items-center rounded-xl border border-[#D97706]/25 bg-[#FEF3C7]/70 px-2.5 py-1 font-bold text-[#B45309] sm:px-3 sm:py-1.5">
                    +Rp 5.000
                  </span>
                </div>

                <p className="mt-3 font-mono text-[11px] text-[#687E6C] sm:mt-3.5">
                  Mau stok duluan di harga lama? Order sebelum 1 Desember yuk!
                </p>

                {/* Actions */}
                <div className="mt-4 flex flex-col-reverse gap-2 sm:mt-5 sm:flex-row sm:justify-end sm:gap-2.5">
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
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0E5B44] px-5 py-2.5 font-display text-sm font-bold text-[#F4F1E8] transition-colors hover:bg-[#0B4A37] sm:w-auto"
                  >
                    <span>Lihat Menu</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
