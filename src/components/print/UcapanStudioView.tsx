"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Copy, LayoutTemplate, Palette, RotateCcw, Sparkles, Type } from "lucide-react";
import { InkTheme, STICKER_OPTIONS } from "./templateTypes";

type CardSize = "bento" | "square" | "a6";
type CardSide = "back" | "front" | "both";
type CardLayout = "classic" | "centered" | "editorial";
type NoteFont = "sans" | "mono" | "handwriting";
type TextScale = "normal" | "large" | "xl";

interface GreetingCardEntry {
  header: string;
  to: string;
  from: string;
  message: string;
}

const OCCASION_PRESETS: {
  id: string;
  label: string;
  header: string;
  message: string;
}[] = [
  {
    id: "blank",
    label: "Kosong (Tulis Tangan)",
    header: "A SWEET LITTLE NOTE",
    message: "",
  },
  {
    id: "birthday",
    label: "Ulang Tahun",
    header: "HAPPY BIRTHDAY",
    message:
      "Selamat ulang tahun! Semoga tahun barumu penuh kebahagiaan, kesehatan, dan momen manis.",
  },
  {
    id: "thanks",
    label: "Terima Kasih",
    header: "THANK YOU SO MUCH",
    message:
      "Terima kasih banyak atas kebaikan dan bantuannya. Semoga harimu selalu menyenangkan!",
  },
  {
    id: "congrats",
    label: "Selamat / Wisuda",
    header: "CONGRATULATIONS",
    message:
      "Selamat atas pencapaiannya! Bangga sekali dan semoga sukses terus untuk langkah berikutnya.",
  },
  {
    id: "getwell",
    label: "Lekas Sembuh",
    header: "GET WELL SOON",
    message:
      "Semoga lekas pulih dan kembali beraktivitas. Istirahat yang cukup dan tetap semangat ya!",
  },
];

const DEFAULT_ENTRY: GreetingCardEntry = {
  header: "A SWEET LITTLE NOTE",
  to: "",
  from: "",
  message: "",
};

const SIZE_META: Record<
  CardSize,
  { label: string; dimensions: string; count: number }
> = {
  bento: { label: "Bento 9×5.5", dimensions: "90 × 55 mm", count: 10 },
  square: { label: "Square Bento", dimensions: "90 × 90 mm", count: 6 },
  a6: { label: "A6 Hampers", dimensions: "95 × 135 mm", count: 4 },
};

export function UcapanStudioView({ showCropMarks }: { showCropMarks: boolean }) {
  const [cardSize, setCardSize] = useState<CardSize>("bento");
  const [cardSide, setCardSide] = useState<CardSide>("both");
  const [cardLayout, setCardLayout] = useState<CardLayout>("centered");
  const [theme, setTheme] = useState<InkTheme>("cream");
  const [noteFont, setNoteFont] = useState<NoteFont>("sans");
  const [textScale, setTextScale] = useState<TextScale>("large");
  const [showFrame, setShowFrame] = useState(true);
  const [frontTagline, setFrontTagline] = useState("your sweetest little escape.");
  const [frontSub, setFrontSub] = useState("BASQUE CHEESECAKE · HANDCRAFTED");
  const [stickerUrl, setStickerUrl] = useState<string>(
    "/stickers/sticker-slice-classic.png"
  );
  const [footerHandle, setFooterHandle] = useState("@nookcakeid");
  const [batchPerSlot, setBatchPerSlot] = useState(false);

  const [singleEntry, setSingleEntry] = useState<GreetingCardEntry>(DEFAULT_ENTRY);
  const [slotEntries, setSlotEntries] = useState<GreetingCardEntry[]>(() =>
    Array.from({ length: 10 }, () => ({ ...DEFAULT_ENTRY }))
  );
  const [activeSlot, setActiveSlot] = useState(0);

  const slotCount = SIZE_META[cardSize].count;
  const activeEntry = batchPerSlot
    ? slotEntries[activeSlot] ?? DEFAULT_ENTRY
    : singleEntry;

  function updateActiveEntry(patch: Partial<GreetingCardEntry>) {
    if (batchPerSlot) {
      setSlotEntries((prev) =>
        prev.map((item, idx) => (idx === activeSlot ? { ...item, ...patch } : item))
      );
    } else {
      setSingleEntry((prev) => ({ ...prev, ...patch }));
    }
  }

  function resetAll() {
    setSingleEntry(DEFAULT_ENTRY);
    setSlotEntries(Array.from({ length: 10 }, () => ({ ...DEFAULT_ENTRY })));
  }

  const cardsToRender = batchPerSlot
    ? slotEntries.slice(0, slotCount)
    : Array.from({ length: slotCount }, () => singleEntry);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 print:p-0 grid grid-cols-1 xl:grid-cols-[380px_1fr] gap-6 items-start">
      {/* LEFT CONTROLS */}
      <aside className="print:hidden bg-[#F4F1E8] border border-[#D9D3C5] rounded-2xl p-4 space-y-5 xl:sticky xl:top-20 max-h-[calc(100vh-104px)] overflow-y-auto">
        {/* 1. Card Size */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="font-mono text-[11px] uppercase tracking-wider font-bold text-[#0E5B44]">
              1. Ukuran Kartu
            </label>
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-[#687E6C] hover:text-[#00332A]"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {(Object.keys(SIZE_META) as CardSize[]).map((sizeKey) => {
              const meta = SIZE_META[sizeKey];
              return (
                <button
                  key={sizeKey}
                  type="button"
                  onClick={() => {
                    setCardSize(sizeKey);
                    if (activeSlot >= meta.count) setActiveSlot(0);
                  }}
                  className={`p-2 rounded-xl text-left transition-colors border ${
                    cardSize === sizeKey
                      ? "bg-[#00332A] text-[#C4DE6E] border-[#00332A]"
                      : "bg-white text-[#2E4732] border-[#D9D3C5] hover:border-[#0E5B44]"
                  }`}
                >
                  <p className="font-display font-bold text-xs leading-tight">
                    {meta.label}
                  </p>
                  <p className="font-mono text-[9.5px] opacity-80 mt-0.5">
                    {meta.dimensions}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Sisi & Layout Kartu */}
        <section className="space-y-2">
          <label className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider font-bold text-[#0E5B44]">
            <LayoutTemplate className="w-3.5 h-3.5" />
            2. Sisi &amp; Layout Kartu
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                ["both", "Depan + Blkg"],
                ["front", "Depan Saja"],
                ["back", "Belakang Saja"],
              ] as [CardSide, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setCardSide(key)}
                className={`font-mono text-[10.5px] font-bold px-2 py-1.5 rounded-lg border transition-colors ${
                  cardSide === key
                    ? "bg-[#C4DE6E]/45 border-[#0E5B44] text-[#00332A]"
                    : "bg-white text-[#2E4732] border-[#D9D3C5] hover:border-[#0E5B44]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                ["centered", "Kartu Pos"],
                ["classic", "Klasik Garis"],
                ["editorial", "Editorial"],
              ] as [CardLayout, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setCardLayout(key)}
                className={`font-mono text-[11px] font-bold px-2 py-2 rounded-xl border transition-colors ${
                  cardLayout === key
                    ? "bg-[#00332A] text-[#C4DE6E] border-[#00332A]"
                    : "bg-white text-[#2E4732] border-[#D9D3C5] hover:border-[#0E5B44]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 font-mono text-[11px] text-[#2E4732] pt-0.5 cursor-pointer">
            <input
              type="checkbox"
              checked={showFrame}
              onChange={(e) => setShowFrame(e.target.checked)}
            />
            Bingkai dalam aesthetic
          </label>
        </section>

        {/* 3. Theme, Font & Text Size */}
        <section className="space-y-2">
          <label className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider font-bold text-[#0E5B44]">
            <Palette className="w-3.5 h-3.5" />
            3. Warna &amp; Kejelasan Teks
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                ["cream", "Cream"],
                ["forest", "Forest Green"],
                ["eco", "Kraft / Eco"],
              ] as [InkTheme, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTheme(key)}
                className={`font-mono text-[11px] font-bold px-2 py-1.5 rounded-lg border transition-colors ${
                  theme === key
                    ? "bg-[#C4DE6E]/45 border-[#0E5B44] text-[#00332A]"
                    : "bg-white border-[#D9D3C5] text-[#2E4732]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-1.5 pt-1">
            {(
              [
                ["sans", "Jelas (Sans)"],
                ["mono", "Typewriter"],
                ["handwriting", "Script"],
              ] as [NoteFont, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setNoteFont(key)}
                className={`font-mono text-[10.5px] font-bold px-2 py-1.5 rounded-lg border ${
                  noteFont === key
                    ? "bg-[#00332A] text-[#C4DE6E] border-[#00332A]"
                    : "bg-white text-[#2E4732] border-[#D9D3C5]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 pt-1">
            <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-[#2E4732] shrink-0">
              <Type className="w-3 h-3 text-[#0E5B44]" />
              Ukuran Teks:
            </span>
            {(
              [
                ["normal", "Normal"],
                ["large", "Besar"],
                ["xl", "Ekstra"],
              ] as [TextScale, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTextScale(key)}
                className={`flex-1 font-mono text-[10.5px] font-bold py-1 rounded-lg border ${
                  textScale === key
                    ? "bg-[#C4DE6E]/45 border-[#0E5B44] text-[#00332A]"
                    : "bg-white border-[#D9D3C5] text-[#2E4732]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div>
            <span className="block font-mono text-[10px] font-bold text-[#2E4732] mb-1">
              Stiker Hiasan (Square / A6)
            </span>
            <select
              value={stickerUrl}
              onChange={(e) => setStickerUrl(e.target.value)}
              className="w-full font-mono text-[11px] bg-white px-2.5 py-1.5 rounded-lg border border-[#D9D3C5] outline-none focus:border-[#0E5B44]"
            >
              {STICKER_OPTIONS.map((opt) => (
                <option key={opt.label} value={opt.url}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* 4. Batch Mode */}
        <section className="space-y-2 pt-2 border-t border-[#00332A]/10">
          <div className="flex items-center justify-between">
            <label className="font-mono text-[11px] uppercase tracking-wider font-bold text-[#0E5B44]">
              4. Mode Cetak A4
            </label>
            {!batchPerSlot && (
              <button
                type="button"
                onClick={() => {
                  setSlotEntries(Array.from({ length: 8 }, () => ({ ...singleEntry })));
                  setBatchPerSlot(true);
                }}
                className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-[#0E5B44] hover:underline"
              >
                <Copy className="w-3 h-3" />
                Beda-beda per order
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setBatchPerSlot(false)}
              className={`font-mono text-[11px] font-bold px-2.5 py-1.5 rounded-lg border ${
                !batchPerSlot
                  ? "bg-[#00332A] text-[#C4DE6E] border-[#00332A]"
                  : "bg-white text-[#2E4732] border-[#D9D3C5]"
              }`}
            >
              Semua Sama ({slotCount}×)
            </button>
            <button
              type="button"
              onClick={() => setBatchPerSlot(true)}
              className={`font-mono text-[11px] font-bold px-2.5 py-1.5 rounded-lg border ${
                batchPerSlot
                  ? "bg-[#00332A] text-[#C4DE6E] border-[#00332A]"
                  : "bg-white text-[#2E4732] border-[#D9D3C5]"
              }`}
            >
              Isi Per Slot ({slotCount} Order)
            </button>
          </div>

          {batchPerSlot && (
            <div className="flex flex-wrap gap-1 pt-1">
              {Array.from({ length: slotCount }).map((_, idx) => {
                const hasText = Boolean(
                  slotEntries[idx]?.to || slotEntries[idx]?.message
                );
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveSlot(idx)}
                    className={`font-mono text-[11px] font-bold px-2.5 py-1 rounded-md border ${
                      activeSlot === idx
                        ? "bg-[#0E5B44] text-[#C4DE6E] border-[#0E5B44]"
                        : hasText
                        ? "bg-[#C4DE6E]/40 text-[#00332A] border-[#0E5B44]/40"
                        : "bg-white text-[#687E6C] border-[#D9D3C5]"
                    }`}
                  >
                    #{idx + 1}
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* 5. Occasion Presets & Text Inputs */}
        <section className="space-y-2.5 pt-2 border-t border-[#00332A]/10">
          <label className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider font-bold text-[#0E5B44]">
            <Sparkles className="w-3.5 h-3.5" />
            5. Isi Kartu {batchPerSlot ? `(Slot #${activeSlot + 1})` : ""}
          </label>

          <div className="flex flex-wrap gap-1">
            {OCCASION_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() =>
                  updateActiveEntry({ header: p.header, message: p.message })
                }
                className="font-mono text-[10px] font-bold bg-white border border-[#D9D3C5] hover:border-[#0E5B44] text-[#2E4732] px-2 py-1 rounded-md"
              >
                {p.label}
              </button>
            ))}
          </div>

          <label className="block">
            <span className="block font-mono text-[10px] font-bold text-[#2E4732] mb-0.5">
              Header Ucapan
            </span>
            <input
              type="text"
              value={activeEntry.header}
              onChange={(e) => updateActiveEntry({ header: e.target.value })}
              className="w-full font-mono text-[11px] bg-white px-2.5 py-1.5 rounded-lg border border-[#D9D3C5] outline-none focus:border-[#0E5B44]"
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            <label className="block">
              <span className="block font-mono text-[10px] font-bold text-[#2E4732] mb-0.5">
                Untuk
              </span>
              <input
                type="text"
                value={activeEntry.to}
                placeholder="Kosong = tulis tangan"
                onChange={(e) => updateActiveEntry({ to: e.target.value })}
                className="w-full font-mono text-[11px] bg-white px-2.5 py-1.5 rounded-lg border border-[#D9D3C5] outline-none focus:border-[#0E5B44]"
              />
            </label>

            <label className="block">
              <span className="block font-mono text-[10px] font-bold text-[#2E4732] mb-0.5">
                Dari
              </span>
              <input
                type="text"
                value={activeEntry.from}
                placeholder="Kosong = tulis tangan"
                onChange={(e) => updateActiveEntry({ from: e.target.value })}
                className="w-full font-mono text-[11px] bg-white px-2.5 py-1.5 rounded-lg border border-[#D9D3C5] outline-none focus:border-[#0E5B44]"
              />
            </label>
          </div>

          <label className="block">
            <span className="block font-mono text-[10px] font-bold text-[#2E4732] mb-0.5">
              Pesan Ucapan
            </span>
            <textarea
              rows={3}
              value={activeEntry.message}
              placeholder="Kosongkan jika ingin ditulis manual dengan pulpen..."
              onChange={(e) => updateActiveEntry({ message: e.target.value })}
              className="w-full font-mono text-[11px] bg-white px-2.5 py-1.5 rounded-lg border border-[#D9D3C5] outline-none focus:border-[#0E5B44] resize-y"
            />
          </label>

          <label className="block">
            <span className="block font-mono text-[10px] font-bold text-[#2E4732] mb-0.5">
              Tagline Depan
            </span>
            <input
              type="text"
              value={frontTagline}
              onChange={(e) => setFrontTagline(e.target.value)}
              className="w-full font-mono text-[11px] bg-white px-2.5 py-1.5 rounded-lg border border-[#D9D3C5] outline-none focus:border-[#0E5B44]"
            />
          </label>

          <label className="block">
            <span className="block font-mono text-[10px] font-bold text-[#2E4732] mb-0.5">
              Sub-label Depan
            </span>
            <input
              type="text"
              value={frontSub}
              onChange={(e) => setFrontSub(e.target.value)}
              className="w-full font-mono text-[11px] bg-white px-2.5 py-1.5 rounded-lg border border-[#D9D3C5] outline-none focus:border-[#0E5B44]"
            />
          </label>

          <label className="block">
            <span className="block font-mono text-[10px] font-bold text-[#2E4732] mb-0.5">
              Footer Handle
            </span>
            <input
              type="text"
              value={footerHandle}
              onChange={(e) => setFooterHandle(e.target.value)}
              className="w-full font-mono text-[11px] bg-white px-2.5 py-1.5 rounded-lg border border-[#D9D3C5] outline-none focus:border-[#0E5B44]"
            />
          </label>
        </section>
      </aside>

      {/* RIGHT: A4 PRINT SHEET(S) */}
      <main className="flex flex-col items-center gap-6 overflow-x-auto pb-8 print:p-0 print:gap-0 print:overflow-visible">
        {(cardSide === "front" || cardSide === "both") && (
          <div
            data-sheet="a4-ucapan-front"
            className="w-[210mm] min-h-[297mm] print:min-h-0 bg-white shadow-xl print:shadow-none p-[4mm] print:p-0 mx-auto shrink-0"
          >
            <div className="w-fit mx-auto grid grid-cols-2 gap-[1.5mm]">
              {cardsToRender.map((_, idx) => (
                <UcapanFrontCard
                  key={idx}
                  size={cardSize}
                  theme={theme}
                  showFrame={showFrame}
                  stickerUrl={stickerUrl}
                  tagline={frontTagline}
                  subLabel={frontSub}
                  footerHandle={footerHandle}
                  crop={showCropMarks}
                />
              ))}
            </div>
          </div>
        )}

        {(cardSide === "back" || cardSide === "both") && (
          <div
            data-sheet="a4-ucapan"
            className={`w-[210mm] min-h-[297mm] print:min-h-0 bg-white shadow-xl print:shadow-none p-[4mm] print:p-0 mx-auto shrink-0 ${
              cardSide === "both" ? "print:break-before-page" : ""
            }`}
          >
            <div className="w-fit mx-auto grid grid-cols-2 gap-[1.5mm]">
              {cardsToRender.map((entry, idx) => (
                <UcapanCard
                  key={idx}
                  entry={entry}
                  size={cardSize}
                  layout={cardLayout}
                  theme={theme}
                  noteFont={noteFont}
                  textScale={textScale}
                  showFrame={showFrame}
                  stickerUrl={stickerUrl}
                  footerHandle={footerHandle}
                  crop={showCropMarks}
                />
              ))}
            </div>
          </div>
        )}

        <p className="print:hidden font-mono text-xs text-[#2E4732] mt-2 text-center max-w-xl">
          Tip cetak bolak-balik: 1 lembar A4 muat <strong>{slotCount} kartu</strong>{" "}
          ({SIZE_META[cardSize].dimensions}) dengan jarak potong tipis 1.5 mm. Gunakan kertas{" "}
          <strong className="text-[#00332A]">Linen / Jasmine / Kraft 250 gsm</strong>.
        </p>
      </main>
    </div>
  );
}

function getMessageFontSpec(
  noteFont: NoteFont,
  size: CardSize,
  scale: TextScale
): { className: string; style?: React.CSSProperties } {
  const boost = scale === "normal" ? 0 : scale === "large" ? 2 : 4;
  const basePx = size === "bento" ? 11 : size === "square" ? 13 : 15;

  if (noteFont === "handwriting") {
    return {
      className: "font-semibold leading-snug",
      style: {
        fontFamily: "'Caveat', cursive",
        fontSize: `${basePx + 5 + boost}px`,
      },
    };
  }
  if (noteFont === "mono") {
    return {
      className: "font-mono font-medium leading-relaxed",
      style: { fontSize: `${basePx + boost * 0.75}px` },
    };
  }
  return {
    className: "font-display font-bold leading-relaxed",
    style: { fontSize: `${basePx + 0.5 + boost * 0.85}px` },
  };
}

function UcapanCard({
  entry,
  size,
  layout,
  theme,
  noteFont,
  textScale,
  showFrame,
  stickerUrl,
  footerHandle,
  crop,
}: {
  entry: GreetingCardEntry;
  size: CardSize;
  layout: CardLayout;
  theme: InkTheme;
  noteFont: NoteFont;
  textScale: TextScale;
  showFrame: boolean;
  stickerUrl: string;
  footerHandle: string;
  crop: boolean;
}) {
  const isEco = theme === "eco";
  const isDark = theme === "forest";
  const useArtworkBg = !isEco && !isDark;

  const sizeClass = useArtworkBg
    ? size === "bento"
      ? "w-[90mm] h-[55mm] pt-[8.5mm] pb-[7.5mm] px-[6.5mm]"
      : size === "square"
      ? "w-[90mm] h-[90mm] pt-[12mm] pb-[10mm] px-[7mm]"
      : "w-[95mm] h-[135mm] pt-[16mm] pb-[13mm] px-[8mm]"
    : size === "bento"
    ? "w-[90mm] h-[55mm] p-2.5"
    : size === "square"
    ? "w-[90mm] h-[90mm] p-3.5"
    : "w-[95mm] h-[135mm] p-4";

  const bgClass = isEco
    ? "bg-white text-[#00332A]"
    : isDark
    ? "bg-[#00332A] text-[#FFFFFF]"
    : "bg-[#F4EDE0] text-[#00332A]";

  const frameBorder = isDark ? "border-[#C4DE6E]/35" : "border-[#0E5B44]/25";
  const lineBorder = isDark ? "border-[#C4DE6E]/45" : "border-[#00332A]/30";
  const labelColor = isDark ? "text-[#C4DE6E]" : "text-[#0E5B44]";
  const bodyColor = isDark ? "text-white" : "text-[#00332A]";
  const metaColor = isDark ? "text-[#C4DE6E]/90" : "text-[#2E4732]";

  const msgSpec = getMessageFontSpec(noteFont, size, textScale);
  const nameSizePx =
    (size === "bento" ? 11 : 12.5) +
    (textScale === "normal" ? 0 : textScale === "large" ? 1.5 : 3);

  const artworkOverlay = useArtworkBg ? (
    <img
      src="/print-assets/ucapan-back-bg.png"
      alt=""
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 w-full h-full object-fill"
    />
  ) : null;

  const innerFrame = (children: React.ReactNode, extraClass = "") => (
    <div
      className={`relative z-10 w-full h-full flex flex-col justify-between ${
        !useArtworkBg && showFrame
          ? `border ${frameBorder} rounded-xl ${size === "bento" ? "px-3 py-2" : "p-3"}`
          : "p-0.5"
      } ${extraClass}`}
    >
      {children}
    </div>
  );

  /* ==========================================================================
     LAYOUT 1: CENTERED (Kartu Pos / Boutique Stationery)
     ========================================================================== */
  if (layout === "centered") {
    return (
      <article
        className={`${sizeClass} ${bgClass} ${
          crop ? "border border-dashed border-[#687E6C]/60" : ""
        } relative overflow-hidden`}
      >
        {artworkOverlay}
        {innerFrame(
          <>
            {/* Top Brand + Occasion */}
            <div className="text-center space-y-0.5">
              {!useArtworkBg && (
                <div className="flex items-center justify-center gap-2">
                  <span className={`text-[9px] ${labelColor}`}>✦</span>
                  <span
                    className={`font-holiday leading-none ${
                      size === "bento" ? "text-lg" : "text-2xl"
                    } ${isDark ? "text-[#C4DE6E]" : "text-[#0E5B44]"}`}
                  >
                    nook cake
                  </span>
                  <span className={`text-[9px] ${labelColor}`}>✦</span>
                </div>
              )}
              <p
                className={`font-mono text-[8.5px] uppercase tracking-[0.2em] font-bold ${labelColor}`}
              >
                {entry.header || "A SWEET LITTLE NOTE"}
              </p>
            </div>

            {/* Center Message */}
            <div className="my-auto text-center px-2 py-0.5 flex flex-col items-center justify-center">
              {entry.message ? (
                <p className={`${msgSpec.className} ${bodyColor}`} style={msgSpec.style}>
                  {entry.message}
                </p>
              ) : (
                <div className="w-full space-y-3 py-1">
                  <div className={`w-full border-b border-dotted ${lineBorder}`} />
                  <div className={`w-full border-b border-dotted ${lineBorder}`} />
                  {size !== "bento" && (
                    <div className={`w-full border-b border-dotted ${lineBorder}`} />
                  )}
                </div>
              )}
            </div>

            {/* Bottom To / From + Sticker */}
            <div
              className={`border-t pt-1.5 flex items-end justify-between gap-2 ${
                isDark ? "border-[#C4DE6E]/25" : "border-[#00332A]/15"
              }`}
            >
              <div className="space-y-0.5 font-mono text-left min-w-0 flex-1">
                <p className="truncate" style={{ fontSize: `${nameSizePx}px` }}>
                  <span className={`font-bold ${labelColor}`}>Untuk: </span>
                  <span className={`font-bold ${bodyColor}`}>
                    {entry.to || ".................."}
                  </span>
                </p>
                <p className="truncate" style={{ fontSize: `${nameSizePx}px` }}>
                  <span className={`font-bold ${labelColor}`}>Dari: </span>
                  <span className={`font-bold ${bodyColor}`}>
                    {entry.from || ".................."}
                  </span>
                </p>
              </div>

              {!useArtworkBg && (
                <div className="flex items-end gap-1.5 shrink-0">
                  {stickerUrl && size !== "bento" && (
                    <Image
                      src={stickerUrl}
                      alt="Sticker"
                      width={size === "a6" ? 38 : 28}
                      height={size === "a6" ? 32 : 24}
                      className="object-contain"
                    />
                  )}
                  <span className={`font-mono text-[8px] font-bold ${metaColor}`}>
                    {footerHandle}
                  </span>
                </div>
              )}
            </div>
          </>
        )}
      </article>
    );
  }

  /* ==========================================================================
     LAYOUT 2: EDITORIAL (Left Accent Strip + Crisp Signature)
     ========================================================================== */
  if (layout === "editorial") {
    return (
      <article
        className={`${sizeClass} ${bgClass} ${
          crop ? "border border-dashed border-[#687E6C]/60" : ""
        } relative overflow-hidden`}
      >
        {artworkOverlay}
        {innerFrame(
          <div className="flex h-full gap-3">
            {/* Left Accent Bar */}
            <div
              className={`w-1.5 rounded-full shrink-0 ${
                isEco
                  ? "bg-[#00332A]"
                  : isDark
                  ? "bg-[#C4DE6E]"
                  : "bg-[#0E5B44]"
              }`}
            />

            <div className="flex-1 flex flex-col justify-between min-w-0">
              {/* Top */}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span
                    className={`inline-block font-mono text-[8.5px] uppercase tracking-widest font-bold px-2 py-0.5 rounded ${
                      isEco
                        ? "border border-[#00332A] text-[#00332A]"
                        : isDark
                        ? "bg-[#C4DE6E] text-[#00332A]"
                        : "bg-[#0E5B44] text-[#C4DE6E]"
                    }`}
                  >
                    {entry.header || "A SWEET LITTLE NOTE"}
                  </span>
                  <p
                    className={`font-mono font-bold mt-1.5 truncate ${bodyColor}`}
                    style={{ fontSize: `${nameSizePx}px` }}
                  >
                    <span className={labelColor}>Untuk </span>
                    {entry.to || "....................."}
                  </p>
                </div>

                {stickerUrl && size !== "bento" ? (
                  <Image
                    src={stickerUrl}
                    alt="Sticker"
                    width={size === "a6" ? 40 : 32}
                    height={size === "a6" ? 34 : 27}
                    className="object-contain shrink-0"
                  />
                ) : (
                  <span
                    className={`font-holiday text-lg leading-none shrink-0 ${
                      isDark ? "text-[#C4DE6E]" : "text-[#0E5B44]"
                    }`}
                  >
                    nook cake
                  </span>
                )}
              </div>

              {/* Message */}
              <div className="my-auto py-1">
                {entry.message ? (
                  <p className={`${msgSpec.className} ${bodyColor}`} style={msgSpec.style}>
                    {entry.message}
                  </p>
                ) : (
                  <div className="space-y-3 py-1">
                    <div className={`w-full border-b border-dotted ${lineBorder}`} />
                    <div className={`w-full border-b border-dotted ${lineBorder}`} />
                    {size !== "bento" && (
                      <div className={`w-full border-b border-dotted ${lineBorder}`} />
                    )}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div
                className={`border-t pt-1.5 flex items-baseline justify-between gap-2 ${
                  isDark ? "border-[#C4DE6E]/25" : "border-[#00332A]/15"
                }`}
              >
                <p
                  className={`font-mono font-bold truncate ${bodyColor}`}
                  style={{ fontSize: `${nameSizePx}px` }}
                >
                  <span className={labelColor}>Dari: </span>
                  {entry.from || "................"}
                </p>
                <span className={`font-holiday text-base leading-none shrink-0 ${labelColor}`}>
                  nook cake
                </span>
              </div>
            </div>
          </div>
        )}
      </article>
    );
  }

  /* ==========================================================================
     LAYOUT 3: CLASSIC (Klasik Garis — High-Contrast Dotted Lines)
     ========================================================================== */
  return (
    <article
      className={`${sizeClass} ${bgClass} ${
        crop ? "border border-dashed border-[#687E6C]/60" : ""
      } relative overflow-hidden`}
    >
      {artworkOverlay}
      {innerFrame(
        <>
          <div
            className={`flex items-center justify-between gap-2 border-b pb-1.5 ${
              isDark ? "border-[#C4DE6E]/25" : "border-[#00332A]/15"
            }`}
          >
            <span
              className={`font-mono text-[9px] uppercase tracking-widest font-bold ${labelColor}`}
            >
              {entry.header || "A SWEET LITTLE NOTE"}
            </span>
            <span
              className={`font-holiday leading-none ${
                size === "bento" ? "text-lg" : "text-xl"
              } ${isDark ? "text-[#C4DE6E]" : "text-[#0E5B44]"}`}
            >
              nook cake
            </span>
          </div>

          <div
            className={`my-auto py-1 ${
              size === "bento" ? "space-y-1.5" : "space-y-3"
            }`}
          >
            <div
              className={`flex items-baseline gap-1.5 border-b border-dotted pb-0.5 ${lineBorder}`}
              style={{ fontSize: `${nameSizePx}px` }}
            >
              <span className={`font-mono font-bold shrink-0 ${labelColor}`}>Untuk:</span>
              <span className={`font-bold truncate ${bodyColor}`} style={msgSpec.style}>
                {entry.to}
              </span>
            </div>

            <div
              className={`border-b border-dotted flex items-start pt-0.5 ${lineBorder} ${
                size === "bento"
                  ? "min-h-[12mm]"
                  : size === "square"
                  ? "min-h-[34mm]"
                  : "min-h-[64mm]"
              }`}
            >
              <p style={msgSpec.style} className={`${msgSpec.className} ${bodyColor}`}>
                {entry.message || "\u00A0"}
              </p>
            </div>

            <div className="flex items-baseline justify-between gap-2 pt-0.5">
              <div
                className={`flex items-baseline gap-1.5 flex-1 border-b border-dotted pb-0.5 ${lineBorder}`}
                style={{ fontSize: `${nameSizePx}px` }}
              >
                <span className={`font-mono font-bold shrink-0 ${labelColor}`}>Dari:</span>
                <span className={`font-bold truncate ${bodyColor}`} style={msgSpec.style}>
                  {entry.from}
                </span>
              </div>
              {stickerUrl && size !== "bento" && (
                <Image
                  src={stickerUrl}
                  alt="Sticker"
                  width={size === "a6" ? 38 : 28}
                  height={size === "a6" ? 32 : 24}
                  className="object-contain shrink-0 -mt-2"
                />
              )}
              <span className={`font-mono text-[8.5px] font-bold shrink-0 ${metaColor}`}>
                {footerHandle}
              </span>
            </div>
          </div>
        </>
      )}
    </article>
  );
}

/* ============================================================================
   TAMPILAN DEPAN (FRONT COVER — 90x55mm / 90x90mm / 95x135mm)
   ============================================================================ */
function UcapanFrontCard({
  size,
  theme,
  showFrame,
  stickerUrl,
  tagline,
  subLabel,
  footerHandle,
  crop,
}: {
  size: CardSize;
  theme: InkTheme;
  showFrame: boolean;
  stickerUrl: string;
  tagline: string;
  subLabel: string;
  footerHandle: string;
  crop: boolean;
}) {
  const isEco = theme === "eco";
  const isDark = theme === "forest";

  const sizeClass =
    size === "bento"
      ? "w-[90mm] h-[55mm]"
      : size === "square"
      ? "w-[90mm] h-[90mm]"
      : "w-[95mm] h-[135mm]";

  // Use the custom uploaded front artwork unless Eco (hemat tinta) is selected
  if (!isEco) {
    return (
      <article
        className={`${sizeClass} ${
          crop ? "border border-dashed border-[#687E6C]/60" : ""
        } relative overflow-hidden bg-[#0E5B44]`}
      >
        <img
          src="/print-assets/ucapan-front.jpg"
          alt="nook cake front card"
          className="w-full h-full object-cover"
        />
      </article>
    );
  }

  // Eco / Kraft fallback
  const bgClass = "bg-white text-[#00332A]";
  const frameBorder = "border-[#0E5B44]/25";
  const accentText = "text-[#0E5B44]";
  const mutedText = "text-[#2E4732]";

  return (
    <article
      className={`${sizeClass} p-2.5 ${bgClass} ${
        crop ? "border border-dashed border-[#687E6C]/60" : ""
      } relative overflow-hidden`}
    >
      <div
        className={`relative z-10 w-full h-full flex flex-col justify-between ${
          showFrame
            ? `border ${frameBorder} rounded-xl ${size === "bento" ? "px-3 py-2" : "p-3.5"}`
            : "p-1"
        }`}
      >
        <div className="flex items-center justify-between">
          <span
            className={`font-mono text-[7.5px] uppercase tracking-[0.18em] font-bold ${accentText}`}
          >
            {subLabel}
          </span>
          <span className={`text-[9px] ${accentText}`}>✦</span>
        </div>

        <div className="my-auto flex flex-col items-center justify-center text-center">
          <div className="flex items-center gap-2.5">
            {stickerUrl && (
              <Image
                src={stickerUrl}
                alt="Sticker"
                width={size === "bento" ? 30 : 40}
                height={size === "bento" ? 25 : 34}
                className="object-contain shrink-0 drop-shadow-sm"
              />
            )}
            <span
              className={`font-holiday leading-none ${
                size === "bento" ? "text-3xl" : size === "square" ? "text-4xl" : "text-5xl"
              } ${accentText}`}
            >
              nook cake
            </span>
          </div>
          <p className={`font-mono text-[9px] italic mt-1 ${mutedText}`}>{tagline}</p>
        </div>

        <div className="flex items-center justify-between font-mono text-[7.5px] font-bold">
          <span className={mutedText}>{footerHandle}</span>
          <span className={accentText}>with love ✦</span>
        </div>
      </div>
    </article>
  );
}
