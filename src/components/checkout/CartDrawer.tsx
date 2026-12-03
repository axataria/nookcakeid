"use client";
import { useState } from "react";
import { Drawer } from "vaul";
import { useCartStore } from "@/store/useCartStore";
import { formatRupiah } from "@/lib/format";
import { isStoreClosed, STORE_CLOSURE } from "@/lib/store-status";
import { BASE_OPTION_LABELS } from "@/types/catalog";

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "6285156622944";

type FulfillmentMethod = "delivery" | "pickup";

const BASE_WA_LABELS = {
  none: "Tanpa Base",
  brownies: "Brownies",
  ube: "Ube",
} as const;

export function CartDrawer() {
  const s = useCartStore();
  const storeClosed = isStoreClosed();
  const [customerName, setCustomerName] = useState("");
  const [fulfillment, setFulfillment] = useState<FulfillmentMethod>("delivery");
  const [nameError, setNameError] = useState(false);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  const getOrderSummaryText = () => {
    const trimmedName = customerName.trim();
    const fulfillmentLabel =
      fulfillment === "pickup"
        ? "Ambil Sendiri (Pick-up)"
        : "Kirim Kurir (Instant / Sameday)";

    const itemLines = s.items.map((i, idx) => {
      const details: string[] = [];
      if (i.baseOption !== undefined) {
        details.push(`   • Base: ${BASE_WA_LABELS[i.baseOption]}`);
      }
      if (i.selectedAddons.length > 0) {
        details.push(
          `   • Saus: ${i.selectedAddons.map((a) => a.name).join(", ")}`,
        );
      }
      if (i.customNote) {
        details.push(`   • Ucapan: "${i.customNote}"`);
      }

      const header = `${idx + 1}. *${i.name}* (x${i.quantity}) — ${formatRupiah(i.unitPrice * i.quantity)}`;
      return details.length > 0 ? `${header}\n${details.join("\n")}` : header;
    });

    return [
      "Halo *nook & cake*! Saya ingin memesan:",
      "",
      ...(trimmedName ? [`*Pemesan:* ${trimmedName}`] : []),
      `*Metode:* ${fulfillmentLabel}`,
      "",
      "*Detail Pesanan:*",
      ...itemLines,
      "",
      `*Total Produk:* ${formatRupiah(s.getSubtotal())}`,
      "",
      "Mohon konfirmasi ketersediaan, ongkir, dan metode pembayaran. Terima kasih!",
    ].join("\n");
  };

  const validateCustomerName = () => {
    if (!customerName.trim()) {
      setNameError(true);
      const inputEl = document.getElementById("cart-customer-name");
      inputEl?.scrollIntoView({ behavior: "smooth", block: "center" });
      inputEl?.focus();
      return false;
    }
    return true;
  };

  const getWhatsAppUrl = () => {
    const text = getOrderSummaryText();
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  };

  const handleWhatsAppClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!validateCustomerName()) {
      e.preventDefault();
    }
  };

  async function copy() {
    if (!validateCustomerName()) return;
    const text = getOrderSummaryText();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setNotice(
        "Ringkasan berhasil disalin! Kamu bisa langsung mengirimkannya via WhatsApp atau Instagram.",
      );
    } catch {
      setNotice(
        "Ringkasan belum dapat disalin otomatis. Kamu bisa klik tombol 'Pesan via WhatsApp' langsung.",
      );
    }
  }

  return (
    <Drawer.Root
      open={s.isCartDrawerOpen}
      onOpenChange={(open) => {
        s.setIsCartDrawerOpen(open);
        setNotice("");
        setCopied(false);
        setNameError(false);
      }}
    >
      <Drawer.Portal>
        <Drawer.Overlay className="drawer-overlay" />
        <Drawer.Content className="drawer-content">
          <div className="drawer-handle" aria-hidden="true" />
          <div className="drawer-header">
            <Drawer.Title>Keranjang pesanan</Drawer.Title>
            <Drawer.Close aria-label="Tutup keranjang">×</Drawer.Close>
          </div>
          <Drawer.Description className="drawer-description">
            Pilihan kue segar dari dapur kami. Konfirmasi langsung ke baker untuk jadwal pengiriman atau pengambilan.
          </Drawer.Description>
          <div className="drawer-body">
            {!s.items.length ? (
              <div className="empty">
                <h3>Masih ada ruang untuk yang manis</h3>
                <p>Pilih Basque cheesecake favoritmu dari menu.</p>
                <Drawer.Close className="button primary">
                  Kembali ke menu
                </Drawer.Close>
              </div>
            ) : (
              <>
                {s.items.map((i) => (
                  <article className="cart-item" key={i.cartItemId}>
                    <h3>{i.name}</h3>
                    {i.baseOption !== undefined && (
                      <div className="flex flex-wrap gap-1 mt-1 mb-1">
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono bg-[#FAF7F0] border border-[#D9D3C5] px-1.5 py-0.5 rounded text-[#2E4732] font-bold">
                          Base: {BASE_OPTION_LABELS[i.baseOption]}
                        </span>
                      </div>
                    )}
                    {i.selectedAddons.length > 0 ? (
                      <div className="flex flex-wrap gap-1 mt-1 mb-1">
                        {i.selectedAddons.map((a) => (
                          <span
                            key={a.sauceId}
                            className="inline-flex items-center gap-1 text-[10px] font-mono bg-[#0E5B44]/8 border border-[#0E5B44]/30 px-1.5 py-0.5 rounded text-[#0E5B44] font-bold"
                          >
                            + {a.name}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="caption">Tanpa saus tambahan</p>
                    )}
                    {i.customNote && (
                      <div className="text-[11px] font-mono bg-[#FAF7F0] border-l-2 border-[#0E5B44] px-2 py-1 rounded-r text-[#2E4732] mt-1.5 mb-1 italic">
                        💌 &ldquo;{i.customNote}&rdquo;
                      </div>
                    )}
                    <div className="cart-row">
                      <div className="stepper">
                        <button
                          aria-label={`Kurangi ${i.name}`}
                          onClick={() =>
                            s.updateQuantity(i.cartItemId, i.quantity - 1)
                          }
                        >
                          −
                        </button>
                        <output>{i.quantity}</output>
                        <button
                          aria-label={`Tambah ${i.name}`}
                          disabled={
                            s.items.reduce(
                              (n, x) =>
                                n +
                                x.quantity *
                                  (x.variant === "WHOLE"
                                    ? 20
                                    : x.variant === "SLICE"
                                      ? 4
                                      : 5),
                              0,
                            ) +
                              (i.variant === "WHOLE"
                                ? 20
                                : i.variant === "SLICE"
                                  ? 4
                                  : 5) >
                            80
                          }
                          onClick={() =>
                            s.updateQuantity(i.cartItemId, i.quantity + 1)
                          }
                        >
                          +
                        </button>
                      </div>
                      <span>{formatRupiah(i.unitPrice * i.quantity)}</span>
                      <button
                        className="text-button"
                        onClick={() => s.removeItem(i.cartItemId)}
                      >
                        Hapus
                      </button>
                    </div>
                  </article>
                ))}
                <div className="cart-total">
                  <span>Total produk</span>
                  <strong>{formatRupiah(s.getSubtotal())}</strong>
                </div>
                <div className="mt-4 mb-2">
                  <label
                    htmlFor="cart-customer-name"
                    className="block font-display font-bold text-xs text-[#00332A] mb-1.5"
                  >
                    Nama Pemesan <span className="text-[#BE123C]">*</span>
                  </label>
                  <input
                    id="cart-customer-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (nameError && e.target.value.trim()) setNameError(false);
                    }}
                    placeholder="Masukkan nama kamu..."
                    maxLength={80}
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border text-sm font-mono text-[#00332A] placeholder:text-[#687E6C]/70 focus:outline-none transition-colors ${
                      nameError
                        ? "border-[#BE123C] ring-1 ring-[#BE123C]/40"
                        : "border-[#D9D3C5] focus:border-[#0E5B44]"
                    }`}
                  />
                  {nameError && (
                    <p className="mt-1 text-[11px] font-mono text-[#BE123C]">
                      Mohon isi nama pemesan sebelum mengirim pesanan.
                    </p>
                  )}
                </div>
                <div className="mt-3 mb-3">
                  <span className="block font-display font-bold text-xs text-[#00332A] mb-1.5">
                    Metode Pengambilan
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: "delivery" as const, label: "Kirim Kurir" },
                      { id: "pickup" as const, label: "Ambil Sendiri" },
                    ].map((opt) => {
                      const active = fulfillment === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setFulfillment(opt.id)}
                          className={`px-3 py-2 rounded-xl border text-xs font-mono font-bold transition-colors ${
                            active
                              ? "bg-[#0E5B44]/10 border-[#0E5B44] text-[#00332A]"
                              : "bg-[#FAF7F0] border-[#D9D3C5] text-[#2E4732] hover:border-[#0E5B44]/50"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                {storeClosed && (
                  <div className="mt-3 mb-2 rounded-xl border border-[#D97706]/25 bg-[#FEF3C7]/70 px-3 py-2 font-mono text-[11px] leading-relaxed text-[#92400E]">
                    <strong className="font-bold text-[#78350F]">Order ditutup sementara:</strong>{" "}
                    Dapur tutup <strong>{STORE_CLOSURE.rangeLabel}</strong>. Pemesanan dibuka kembali mulai <strong>{STORE_CLOSURE.reopenShortLabel}</strong>.
                  </div>
                )}
                <p className="caption">
                  Kemasan eco bagasse & sendok kayu sudah termasuk. Ongkir dan kurir dikonfirmasi bersama baker.
                </p>
                {notice && (
                  <p role="status" className="status-message">
                    {notice}
                  </p>
                )}
              </>
            )}
          </div>
          {s.items.length > 0 && (
            <div className="drawer-footer" data-vaul-no-drag>
              {nameError && !storeClosed && (
                <p
                  role="alert"
                  className="text-[11px] font-mono font-bold text-[#BE123C] text-center"
                >
                  Mohon isi Nama Pemesan di atas terlebih dahulu ↑
                </p>
              )}
              {storeClosed ? (
                <button
                  type="button"
                  disabled
                  className="button primary text-center opacity-50 cursor-not-allowed"
                >
                  Order Tutup ({STORE_CLOSURE.rangeLabel})
                </button>
              ) : (
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleWhatsAppClick}
                  className="button primary text-center"
                >
                  Pesan via WhatsApp ↗
                </a>
              )}
              <div className="flex gap-2 w-full">
                <button
                  type="button"
                  className="button secondary flex-1 text-xs"
                  disabled={storeClosed}
                  onClick={copy}
                >
                  {copied ? "✓ Tersalin" : "Salin Ringkasan"}
                </button>
                <a
                  className="button secondary flex-1 text-xs text-center"
                  href="https://www.instagram.com/nookcakeid/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Instagram ↗
                </a>
              </div>
            </div>
          )}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
