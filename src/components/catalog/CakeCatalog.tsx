"use client";
import { CalendarOff } from "lucide-react";
import { PRODUCTS } from "@/data/catalogData";
import { CakeCard } from "./CakeCard";

export function CakeCatalog() {
  return (
    <section id="menu" className="py-24 bg-[#F4F1E8] border-t border-[#00332A]/10">
      <div className="w-[min(1240px,calc(100%-48px))] mx-auto">
        <div className="max-w-2xl mb-10">
          <p className="font-mono text-xs uppercase tracking-widest text-[#0E5B44] font-bold mb-3">
            02 / Menu
          </p>
          <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-[#00332A] tracking-tight">
            Pilih yang mau dipesan.
          </h2>
          <p className="font-mono text-xs sm:text-sm text-[#2E4732] mt-4 leading-relaxed">
            Bento 10 cm untuk porsi sendiri atau berdua, atau satu loyang utuh 18 cm untuk dinikmati ramai-ramai.
          </p>
        </div>

        <div className="mb-8 flex items-start sm:items-center gap-3 rounded-2xl border border-[#D97706]/25 bg-[#FEF3C7]/70 px-4 py-3 font-mono text-xs text-[#92400E]">
          <CalendarOff className="h-4 w-4 shrink-0 text-[#B45309] mt-0.5 sm:mt-0" />
          <span>
            <strong className="font-bold text-[#78350F]">Info dapur:</strong>{" "}
            Kami libur <strong>3–6 Des 2026</strong> dan buka kembali{" "}
            <strong>7 Des 2026</strong>. Pre-order tetap bisa untuk jadwal mulai 7 Des ya!
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {PRODUCTS.map((product, index) => (
            <CakeCard key={product.id} product={product} index={index} />
          ))}
        </div>

        <p className="font-mono text-xs text-[#687E6C] mt-10">
          * Seluruh pesanan sudah termasuk kemasan ramah lingkungan bagasse dan sendok kayu.
        </p>
      </div>
    </section>
  );
}
