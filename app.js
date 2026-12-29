const CONFIG = {
  NAMA_BRAND: "SajiWeb",
  URL_LOGO: "https://res.cloudinary.com/nj31ul1n/image/upload/v1798362841/92E719DA-5512-48FD-B213-5D2C2585ACC8.jpg",
  URL_SHEETS_CSV: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQf04kdwpUrv4CdAR04Su4lGPaoMXuHEIpy3QeLwnhPW6u38lYWrosgxIzAAhdek8fehPpHShjoHLDy/pub?gid=0&single=true&output=csv",
  EMAIL_KONTAK: "halo@sajiweb.my.id",
  NOMOR_WHATSAPP: "6285119127163",
  CAKUPAN_LAYANAN: "Layanan jarak jauh (online) · Indonesia",
  HARGA_PAKET_AWAL: 500000
};

const HEADER_ALIASES = {
  nama: ["nama", "judul", "title", "layanan", "jasa", "proyek", "produk", "usaha", "item"],
  kategori: ["kategori", "category", "jenis", "tipe", "niche", "bidang"],
  deskripsi: ["deskripsi", "description", "keterangan", "ringkasan", "detail", "catatan"],
  harga: ["harga", "price", "biaya", "tarif", "paket"],
  foto: ["foto", "gambar", "image", "thumbnail", "cover", "img", "url_foto", "foto_url"],
  link: ["link", "url", "demo", "website", "tautan", "href"],
  tersedia: ["tersedia", "status", "aktif", "stok", "availability"],
  klien: ["klien", "client", "pemilik", "untuk", "sasaran"],
  tahun: ["tahun", "year", "periode", "update"]
};

const HIDDEN_STATUS_SET = new Set(["hidden", "sembunyi", "sembunyikan", "hapus"]);

const OUT_OF_STOCK_SET = new Set([
  "habis",
  "sold out",
  "kosong",
  "tidak tersedia",
  "stok habis",
  "nonaktif",
  "penuh",
  "tutup",
  "slot penuh",
  "slot ditutup"
]);

const FALLBACK_SERVICES = [
  {
    nama: "One-Page Website",
    kategori: "Website",
    deskripsi: "Pembuatan satu halaman katalog responsif yang terhubung ke Google Sheets pribadi, tombol pesan otomatis ke WhatsApp, serta domain tahun pertama.",
    harga: "Rp 500.000",
    foto: "",
    link: "",
    tersedia: "Tersedia",
    klien: "UMKM & usaha lokal",
    tahun: "2026"
  },
  {
    nama: "Payment Gateway API",
    kategori: "Integrasi",
    deskripsi: "Tambahan integrasi pembayaran otomatis seperti QRIS atau virtual account pada website yang membutuhkan alur bayar langsung.",
    harga: "Rp 150.000",
    foto: "",
    link: "",
    tersedia: "Tersedia",
    klien: "Tambahan opsional",
    tahun: "2026"
  },
  {
    nama: "Basic SEO",
    kategori: "SEO",
    deskripsi: "Penyiapan struktur halaman dasar, file robots.txt, sitemap.xml, dan pendaftaran awal ke Google Search Console.",
    harga: "Rp 50.000",
    foto: "",
    link: "",
    tersedia: "Habis",
    klien: "Slot tambahan",
    tahun: "2026"
  }
];

const state = {
  items: [],
  activeCategory: "all",
  searchQuery: "",
  viewMode: "split",
  selectedIndex: 0,
  isLoading: false,
  isFallback: false,
  lastTriggerEl: null
};

const dom = {};

function cacheDom() {
  dom.navToggle = document.getElementById("nav-toggle");
  dom.navPanel = document.getElementById("nav-panel");
  dom.navWa = document.getElementById("nav-wa");
  dom.heroPrice = document.getElementById("hero-price");
  dom.heroWa = document.getElementById("hero-wa");
  dom.heroStatus = document.getElementById("hero-status");
  dom.heroServiceList = document.getElementById("hero-service-list");
  dom.syncStatus = document.getElementById("sync-status");
  dom.btnReload = document.getElementById("btn-reload");
  dom.viewSwitch = document.getElementById("view-switch");
  dom.categoryFilters = document.getElementById("category-filters");
  dom.searchInput = document.getElementById("search-input");
  dom.servicesSection = document.getElementById("layanan");
  dom.servicesShell = document.getElementById("services-shell");
  dom.servicesList = document.getElementById("services-list");
  dom.detailPanel = document.getElementById("detail-panel");
  dom.priceMain = document.getElementById("price-main");
  dom.priceDp = document.getElementById("price-dp");
  dom.priceRest = document.getElementById("price-rest");
  dom.profitInput = document.getElementById("profit-input");
  dom.presetButtons = document.getElementById("preset-buttons");
  dom.calcOutput = document.getElementById("calc-output");
  dom.faqWa = document.getElementById("faq-wa");
  dom.closeWa = document.getElementById("close-wa");
  dom.closeEmail = document.getElementById("close-email");
  dom.footerEmail = document.getElementById("footer-email");
  dom.footerWa = document.getElementById("footer-wa");
  dom.footerCoverage = document.getElementById("footer-coverage");
  dom.currentYear = document.getElementById("current-year");
  dom.modalBackdrop = document.getElementById("detail-modal");
  dom.modalDialog = document.getElementById("modal-dialog");
  dom.modalIndex = document.getElementById("modal-index");
  dom.modalCategory = document.getElementById("modal-category");
  dom.modalStatus = document.getElementById("modal-status");
  dom.modalMedia = document.getElementById("modal-media");
  dom.modalTitle = document.getElementById("modal-title");
  dom.modalDescription = document.getElementById("modal-description");
  dom.modalMeta = document.getElementById("modal-meta");
  dom.modalUnavailNote = document.getElementById("modal-unavail-note");
  dom.modalActions = document.getElementById("modal-actions");
  dom.modalClose = document.getElementById("modal-close");
  dom.toastRegion = document.getElementById("toast-region");
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeUrl(rawUrl) {
  const trimmed = String(rawUrl ?? "").trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : "";
  } catch {
    return "";
  }
}

function resolveOptimizedImageUrl(rawUrl, width = 880) {
  const clean = sanitizeUrl(rawUrl);
  if (!clean) return "";

  const targetWidth = Number.isFinite(width) && width > 0 ? Math.round(width) : 880;

  try {
    const parsed = new URL(clean);

    if (parsed.hostname === "res.cloudinary.com" && clean.includes("/upload/")) {
      const splitIndex = clean.indexOf("/upload/") + "/upload/".length;
      const prefix = clean.slice(0, splitIndex);
      const rest = clean.slice(splitIndex);
      const firstSegment = rest.split("/")[0] || "";
      const hasTransform =
        !firstSegment.includes(".") &&
        /^(?:(?:f|q|w|h|c|g|e|ar|dpr|fl|t|b|bo|r|o|a|l|u|x|y|z|co|cs|dn|if|pg|so|eo|du|vc|ac|br|fps|dl|ki|vs)_[^,/]+)(?:,(?:(?:f|q|w|h|c|g|e|ar|dpr|fl|t|b|bo|r|o|a|l|u|x|y|z|co|cs|dn|if|pg|so|eo|du|vc|ac|br|fps|dl|ki|vs)_[^,/]+))*$/i.test(
          firstSegment
        );
      if (hasTransform) return clean;
      return `${prefix}f_auto,q_auto,w_${targetWidth}/${rest}`;
    }

    if (parsed.hostname.includes("drive.google.com")) {
      const fileMatch = parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
      const fileId = fileMatch ? fileMatch[1] : parsed.searchParams.get("id");
      if (fileId && /^[a-zA-Z0-9_-]+$/.test(fileId)) {
        return `https://lh3.googleusercontent.com/d/${encodeURIComponent(fileId)}`;
      }
    }
  } catch {
    return clean;
  }

  return clean;
}

function formatRupiah(amount) {
  return `Rp ${new Intl.NumberFormat("id-ID").format(Math.round(amount))}`;
}

function formatHargaField(rawValue) {
  const trimmed = String(rawValue ?? "").trim();
  if (!trimmed) return "";
  return /^\d+$/.test(trimmed) ? formatRupiah(Number(trimmed)) : trimmed;
}

function formatPhoneDisplay(rawNumber) {
  const digits = String(rawNumber ?? "").replace(/\D/g, "");
  if (digits.startsWith("62") && digits.length >= 11) {
    const local = digits.slice(2);
    return `+62 ${local.slice(0, 3)}-${local.slice(3, 7)}-${local.slice(7)}`;
  }
  return rawNumber;
}

function isValidWhatsAppNumber(rawNumber) {
  const text = String(rawNumber ?? "").trim();
  if (!text || /x/i.test(text)) return false;
  const digits = text.replace(/\D/g, "");
  return /^[1-9]\d{8,14}$/.test(digits);
}

function buildWhatsAppHref(message) {
  if (!isValidWhatsAppNumber(CONFIG.NOMOR_WHATSAPP)) return "#";
  const digits = String(CONFIG.NOMOR_WHATSAPP).replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

function buildServiceWhatsAppMessage(item) {
  const parts = [];
  if (item.kategori) parts.push(item.kategori);
  if (item.harga) parts.push(item.harga);
  const detail = parts.length ? ` (${parts.join(" · ")})` : "";
  return `Halo ${CONFIG.NAMA_BRAND}, saya ingin memesan layanan "${item.nama}"${detail}.`;
}

function getInitials(name) {
  const words = String(name ?? "")
    .trim()
    .split(/\s+/)
    .map((word) => word.replace(/[^a-zA-Z0-9]/g, ""))
    .filter(Boolean);

  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return "SW";
}

function formatIndex(index) {
  return String(index + 1).padStart(2, "0");
}

function normalizeStatus(rawStatus) {
  const trimmed = String(rawStatus ?? "").trim();
  if (!trimmed) return "";
  const lower = trimmed.toLowerCase();
  if (lower === "true" || lower === "ya" || lower === "1") return "Tersedia";
  if (lower === "false" || lower === "tidak" || lower === "0") return "Habis";
  return trimmed;
}

function shouldHideRow(rawStatus) {
  return HIDDEN_STATUS_SET.has(String(rawStatus ?? "").trim().toLowerCase());
}

function isOutOfStock(status) {
  return OUT_OF_STOCK_SET.has(String(status ?? "").trim().toLowerCase());
}

function createServiceWaAction(item, styleClass) {
  if (isOutOfStock(item.tersedia)) {
    const label = item.tersedia ? `${item.tersedia} — Tidak Tersedia` : "Tidak Tersedia";
    return `<button type="button" class="btn btn-disabled" disabled>${escapeHtml(label)}</button>`;
  }
  const message = buildServiceWhatsAppMessage(item);
  const href = buildWhatsAppHref(message);
  return `<a class="btn ${styleClass}" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" data-wa-message="${escapeHtml(message)}">Pesan Layanan Ini</a>`;
}

function createStatusBadgeMarkup(status) {
  if (!status) return "";
  const offClass = isOutOfStock(status) ? " is-off" : "";
  return `<span class="status-tag${offClass}">${escapeHtml(status)}</span>`;
}

function parseCsv(rawText) {
  const text = String(rawText ?? "").replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (char === '"') {
        if (next === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      if (field.length === 0) {
        inQuotes = true;
      } else {
        field += char;
      }
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\r" || char === "\n") {
      if (char === "\r" && next === "\n") i += 1;
      row.push(field);
      if (row.some((cell) => cell.trim() !== "")) rows.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
  }

  row.push(field);
  if (row.some((cell) => cell.trim() !== "")) rows.push(row);
  return rows;
}

function mapColumnIndices(headerRow) {
  const normalized = headerRow.map((cell) =>
    String(cell ?? "").trim().toLowerCase().replace(/\s+/g, "_")
  );
  const columnMap = {};
  const claimed = new Set();
  const fieldOrder = ["foto", "nama", "kategori", "deskripsi", "harga", "link", "tersedia", "klien", "tahun"];

  fieldOrder.forEach((field) => {
    const aliases = HEADER_ALIASES[field];
    const exactIdx = normalized.findIndex((header, idx) => !claimed.has(idx) && aliases.includes(header));
    if (exactIdx !== -1) {
      columnMap[field] = exactIdx;
      claimed.add(exactIdx);
    }
  });

  fieldOrder.forEach((field) => {
    if (columnMap[field] !== undefined) return;
    const aliases = HEADER_ALIASES[field];
    const partialIdx = normalized.findIndex((header, idx) => {
      if (claimed.has(idx) || !header) return false;
      if (field === "link" && /foto|gambar|image|thumb|cover/.test(header)) return false;
      return header.split(/[_\-]+/).some((token) => aliases.includes(token));
    });
    if (partialIdx !== -1) {
      columnMap[field] = partialIdx;
      claimed.add(partialIdx);
    }
  });

  return columnMap;
}

function csvRowsToItems(rows) {
  if (!Array.isArray(rows) || rows.length < 2) return [];
  const columnMap = mapColumnIndices(rows[0]);

  return rows
    .slice(1)
    .map((cells) => {
      const read = (field) => {
        const idx = columnMap[field];
        return idx === undefined ? "" : String(cells[idx] ?? "").trim();
      };

      const rawStatus = read("tersedia");
      if (shouldHideRow(rawStatus)) return null;

      const nama = read("nama");
      const deskripsi = read("deskripsi");
      if (!nama && !deskripsi) return null;

      return {
        nama: nama || "Layanan SajiWeb",
        kategori: read("kategori") || "Umum",
        deskripsi: deskripsi || "Detail layanan dapat ditanyakan langsung lewat WhatsApp.",
        harga: formatHargaField(read("harga")),
        foto: resolveOptimizedImageUrl(read("foto"), 920),
        link: sanitizeUrl(read("link")),
        tersedia: normalizeStatus(rawStatus),
        klien: read("klien"),
        tahun: read("tahun")
      };
    })
    .filter(Boolean);
}

function showToast(message) {
  if (!dom.toastRegion) return;
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  dom.toastRegion.appendChild(toast);
  window.setTimeout(() => toast.remove(), 4000);
}

async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return legacyCopy(text);
    }
  }
  return legacyCopy(text);
}

function legacyCopy(text) {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.top = "-9999px";
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
}

function bindWhatsAppGuard() {
  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-wa-message]");
    if (!trigger || isValidWhatsAppNumber(CONFIG.NOMOR_WHATSAPP)) return;

    event.preventDefault();
    const message = trigger.getAttribute("data-wa-message") || "";
    copyToClipboard(message).then((copied) => {
      showToast(
        copied
          ? "Nomor WhatsApp belum diatur. Pesan sudah disalin ke clipboard."
          : "Nomor WhatsApp belum diatur di CONFIG."
      );
    });
  });
}

function createPlaceholderMarkup(item) {
  return `
    <div class="media-placeholder" aria-hidden="true">
      <span class="placeholder-initials">${escapeHtml(getInitials(item.nama))}</span>
      <span class="placeholder-cat">${escapeHtml(item.kategori || "Layanan")}</span>
    </div>
  `;
}

function createSpecItemsMarkup(item) {
  const entries = [];
  if (item.harga) entries.push(`<div class="spec-item"><dt>Biaya</dt><dd>${escapeHtml(item.harga)}</dd></div>`);
  if (item.klien) entries.push(`<div class="spec-item"><dt>Peruntukan</dt><dd>${escapeHtml(item.klien)}</dd></div>`);
  if (item.tahun) entries.push(`<div class="spec-item"><dt>Pembaruan</dt><dd>${escapeHtml(item.tahun)}</dd></div>`);
  return entries.join("");
}

function attachImageFallbacks(container) {
  if (!container) return;
  container.querySelectorAll("img[data-fallback-name]").forEach((img) => {
    const replaceWithPlaceholder = () => {
      const parent = img.parentElement;
      if (!parent) return;
      parent.innerHTML = createPlaceholderMarkup({
        nama: img.getAttribute("data-fallback-name") || "",
        kategori: img.getAttribute("data-fallback-cat") || ""
      });
    };

    img.addEventListener("error", replaceWithPlaceholder, { once: true });
    if (img.complete && img.naturalWidth === 0) replaceWithPlaceholder();
  });
}

function hydrateBrandLogos() {
  const safeLogo = sanitizeUrl(CONFIG.URL_LOGO);
  document.querySelectorAll("[data-brand-logo]").forEach((img) => {
    const wrap = img.closest("[data-brand-logo-wrap]");
    const setFallback = () => {
      if (wrap) wrap.classList.add("is-fallback");
    };

    img.alt = CONFIG.NAMA_BRAND;
    img.addEventListener("error", setFallback, { once: true });

    if (!safeLogo) {
      setFallback();
      return;
    }

    if (img.getAttribute("src") !== safeLogo) {
      img.src = safeLogo;
    } else if (img.complete && img.naturalWidth === 0) {
      setFallback();
    }
  });
}

function applyConfig() {
  const basePrice = Number(CONFIG.HARGA_PAKET_AWAL) || 500000;
  const dp = Math.round(basePrice * 0.5);
  const rest = basePrice - dp;

  if (dom.heroPrice) dom.heroPrice.textContent = `${formatRupiah(basePrice)} / thn ke-1`;
  if (dom.priceMain) dom.priceMain.textContent = formatRupiah(basePrice);
  if (dom.priceDp) dom.priceDp.textContent = formatRupiah(dp);
  if (dom.priceRest) dom.priceRest.textContent = formatRupiah(rest);
  if (dom.footerCoverage) dom.footerCoverage.textContent = CONFIG.CAKUPAN_LAYANAN;
  if (dom.currentYear) dom.currentYear.textContent = String(new Date().getFullYear());

  [dom.closeEmail, dom.footerEmail].forEach((el) => {
    if (!el) return;
    el.textContent = CONFIG.EMAIL_KONTAK;
    el.href = `mailto:${CONFIG.EMAIL_KONTAK}`;
  });

  const waTargets = [
    { el: dom.navWa, msg: `Halo ${CONFIG.NAMA_BRAND}, saya mau tanya jadwal pengerjaan website.` },
    { el: dom.heroWa, msg: `Halo ${CONFIG.NAMA_BRAND}, saya mau konsultasi soal pembuatan website untuk usaha saya.` },
    { el: dom.faqWa, msg: `Halo ${CONFIG.NAMA_BRAND}, saya masih punya pertanyaan sebelum memesan.` },
    { el: dom.closeWa, msg: `Halo ${CONFIG.NAMA_BRAND}, saya mau diskusi dulu layanan mana yang cocok untuk usaha saya.` },
    { el: dom.footerWa, msg: `Halo ${CONFIG.NAMA_BRAND}, saya mau tanya soal layanan website.`, label: formatPhoneDisplay(CONFIG.NOMOR_WHATSAPP) }
  ];

  waTargets.forEach(({ el, msg, label }) => {
    if (!el) return;
    el.href = buildWhatsAppHref(msg);
    el.setAttribute("data-wa-message", msg);
    if (label) el.textContent = label;
  });
}

function getFilteredItems() {
  const query = state.searchQuery.trim().toLowerCase();
  return state.items
    .map((item, originalIndex) => ({ item, originalIndex }))
    .filter(({ item }) => {
      const matchCat = state.activeCategory === "all" || item.kategori.toLowerCase() === state.activeCategory;
      if (!matchCat) return false;
      if (!query) return true;
      return `${item.nama} ${item.kategori} ${item.deskripsi} ${item.klien} ${item.tahun} ${item.harga} ${item.tersedia}`
        .toLowerCase()
        .includes(query);
    });
}

function renderInlineSkeletons() {
  if (dom.heroServiceList) {
    dom.heroServiceList.innerHTML = `
      <li class="hero-skeleton" aria-hidden="true"></li>
      <li class="hero-skeleton" aria-hidden="true"></li>
      <li class="hero-skeleton" aria-hidden="true"></li>
    `;
  }
  if (dom.servicesList) {
    dom.servicesList.innerHTML = `
      <div class="skeleton-card" aria-hidden="true"></div>
      <div class="skeleton-card" aria-hidden="true"></div>
      <div class="skeleton-card" aria-hidden="true"></div>
    `;
  }
  if (dom.detailPanel) {
    dom.detailPanel.innerHTML = `<div class="detail-skeleton" aria-hidden="true"></div>`;
  }
}

function renderHeroPanel() {
  if (!dom.heroServiceList) return;
  const preview = state.items.slice(0, 4);

  dom.heroServiceList.innerHTML = preview
    .map((item, index) => {
      const offClass = isOutOfStock(item.tersedia) ? " is-off" : "";
      const statusText = item.tersedia || "Aktif";
      return `
        <li class="hero-service-item">
          <button type="button" class="hero-service-btn" data-hero-jump="${index}">
            <span class="hero-service-main">
              <span class="hero-service-name">${escapeHtml(item.nama)}</span>
              <span class="hero-service-meta">
                <span class="status-dot${offClass}" aria-hidden="true"></span>
                <span>${escapeHtml(item.kategori)} · ${escapeHtml(statusText)}</span>
              </span>
            </span>
            ${item.harga ? `<span class="hero-service-price">${escapeHtml(item.harga)}</span>` : ""}
          </button>
        </li>
      `;
    })
    .join("");

  if (dom.heroStatus) {
    const openCount = state.items.filter((item) => !isOutOfStock(item.tersedia)).length;
    dom.heroStatus.textContent = state.isFallback
      ? "Daftar contoh sementara (Sheets belum terjangkau)"
      : `${openCount} dari ${state.items.length} layanan menerima pesanan`;
  }
}

function renderCategoryFilters() {
  if (!dom.categoryFilters) return;
  const categories = [];
  const seen = new Set();

  state.items.forEach((item) => {
    const label = item.kategori || "Umum";
    const key = label.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      categories.push({ key, label });
    }
  });

  if (state.activeCategory !== "all" && !seen.has(state.activeCategory)) {
    state.activeCategory = "all";
  }

  const allPill = `<button type="button" class="filter-pill ${state.activeCategory === "all" ? "is-active" : ""}" data-category="all" aria-pressed="${state.activeCategory === "all"}">Semua (${state.items.length})</button>`;
  const pills = categories
    .map((cat) => {
      const active = state.activeCategory === cat.key;
      return `<button type="button" class="filter-pill ${active ? "is-active" : ""}" data-category="${escapeHtml(cat.key)}" aria-pressed="${active}">${escapeHtml(cat.label)}</button>`;
    })
    .join("");

  dom.categoryFilters.innerHTML = allPill + pills;
}

function renderDetailPanel(filtered) {
  if (!dom.detailPanel) return;

  if (filtered.length === 0) {
    dom.detailPanel.innerHTML = "";
    return;
  }

  const entry = filtered.find((item) => item.originalIndex === state.selectedIndex) || filtered[0];
  state.selectedIndex = entry.originalIndex;
  const { item, originalIndex } = entry;
  const specsMarkup = createSpecItemsMarkup(item);
  const waAction = createServiceWaAction(item, "btn-primary");
  const secondaryAction = item.link
    ? `<a class="btn btn-outline" href="${escapeHtml(item.link)}" target="_blank" rel="noopener noreferrer">Lihat Contoh <span aria-hidden="true">↗</span></a>`
    : "";
  const unavailNote = isOutOfStock(item.tersedia)
    ? `<p class="unavail-note">Layanan ini sedang tidak menerima pesanan baru.</p>`
    : "";

  const mediaMarkup = item.foto
    ? `<img src="${escapeHtml(item.foto)}" alt="Ilustrasi ${escapeHtml(item.nama)}" width="640" height="400" decoding="async" referrerpolicy="no-referrer" data-fallback-name="${escapeHtml(item.nama)}" data-fallback-cat="${escapeHtml(item.kategori)}" />`
    : createPlaceholderMarkup(item);

  dom.detailPanel.innerHTML = `
    <div class="detail-card">
      <button type="button" class="detail-media-btn" data-action="modal" data-index="${originalIndex}" aria-label="Perbesar rincian ${escapeHtml(item.nama)}">
        ${mediaMarkup}
      </button>
      <div class="detail-body">
        <div class="detail-top-meta">
          <span class="detail-index">${escapeHtml(formatIndex(originalIndex))}</span>
          <span>${escapeHtml(item.kategori)}</span>
          ${createStatusBadgeMarkup(item.tersedia)}
        </div>
        <h3 class="detail-title">${escapeHtml(item.nama)}</h3>
        <p class="detail-desc">${escapeHtml(item.deskripsi)}</p>
        ${specsMarkup ? `<dl class="spec-grid">${specsMarkup}</dl>` : ""}
        ${unavailNote}
        <div class="detail-actions">
          ${waAction}
          ${secondaryAction}
        </div>
      </div>
    </div>
  `;

  attachImageFallbacks(dom.detailPanel);
}

function renderSplitView(filtered) {
  dom.servicesList.innerHTML = filtered
    .map(({ item, originalIndex }) => {
      const selected = originalIndex === state.selectedIndex;
      const thumbUrl = item.foto ? resolveOptimizedImageUrl(item.foto, 200) : "";
      const thumbMarkup = thumbUrl
        ? `<img src="${escapeHtml(thumbUrl)}" alt="" width="88" height="58" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-fallback-name="${escapeHtml(item.nama)}" data-fallback-cat="${escapeHtml(item.kategori)}" />`
        : createPlaceholderMarkup(item);

      return `
        <article class="list-item-card ${selected ? "is-selected" : ""}" data-row-index="${originalIndex}">
          <button
            type="button"
            class="list-item-btn"
            data-action="select"
            data-index="${originalIndex}"
            aria-current="${selected ? "true" : "false"}"
          >
            <span class="item-thumb">${thumbMarkup}</span>
            <span class="item-main">
              <span class="item-title">${escapeHtml(item.nama)}</span>
              <span class="item-meta">
                <span>${escapeHtml(item.kategori)}</span>
                ${createStatusBadgeMarkup(item.tersedia)}
              </span>
            </span>
            <span class="item-right">
              ${item.harga ? `<span class="item-price">${escapeHtml(item.harga)}</span>` : ""}
              <span class="item-cue">Rincian →</span>
            </span>
          </button>
        </article>
      `;
    })
    .join("");

  attachImageFallbacks(dom.servicesList);
  renderDetailPanel(filtered);
}

function renderRowsView(filtered) {
  dom.servicesList.innerHTML = filtered
    .map(({ item, originalIndex }) => {
      const specsMarkup = createSpecItemsMarkup(item);
      const waAction = createServiceWaAction(item, "btn-primary");
      const detailAction = item.link
        ? `<a class="btn btn-outline" href="${escapeHtml(item.link)}" target="_blank" rel="noopener noreferrer">Lihat Contoh <span aria-hidden="true">↗</span></a>`
        : `<button type="button" class="btn btn-outline" data-action="modal" data-index="${originalIndex}">Lihat Rincian</button>`;
      const unavailNote = isOutOfStock(item.tersedia)
        ? `<p class="unavail-note">Layanan ini sedang tidak menerima pesanan baru.</p>`
        : "";

      const mediaMarkup = item.foto
        ? `<img src="${escapeHtml(item.foto)}" alt="Ilustrasi ${escapeHtml(item.nama)}" width="640" height="400" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-fallback-name="${escapeHtml(item.nama)}" data-fallback-cat="${escapeHtml(item.kategori)}" />`
        : createPlaceholderMarkup(item);

      return `
        <article class="service-row-card">
          <button type="button" class="row-media-btn" data-action="modal" data-index="${originalIndex}" aria-label="Buka rincian ${escapeHtml(item.nama)}">
            ${mediaMarkup}
          </button>
          <div class="row-body">
            <div class="detail-top-meta">
              <span class="detail-index">${escapeHtml(formatIndex(originalIndex))}</span>
              <span>${escapeHtml(item.kategori)}</span>
              ${createStatusBadgeMarkup(item.tersedia)}
            </div>
            <h3 class="detail-title">${escapeHtml(item.nama)}</h3>
            <p class="detail-desc">${escapeHtml(item.deskripsi)}</p>
            ${specsMarkup ? `<dl class="spec-grid">${specsMarkup}</dl>` : ""}
            ${unavailNote}
            <div class="detail-actions">
              ${waAction}
              ${detailAction}
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  attachImageFallbacks(dom.servicesList);
}

function renderServices() {
  if (!dom.servicesList || !dom.servicesShell) return;
  dom.servicesShell.setAttribute("data-view", state.viewMode);

  if (dom.viewSwitch) {
    dom.viewSwitch.querySelectorAll("[data-view]").forEach((btn) => {
      const active = btn.getAttribute("data-view") === state.viewMode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  const filtered = getFilteredItems();

  if (filtered.length === 0) {
    dom.servicesList.innerHTML = `
      <div class="empty-state">
        <h3>Layanan yang dicari tidak ketemu.</h3>
        <p>Coba kata kunci lain atau kembalikan filter kategori untuk melihat semua layanan.</p>
        <button type="button" class="btn btn-primary" data-action="reset-filters">Tampilkan semua layanan</button>
      </div>
    `;
    if (dom.detailPanel) dom.detailPanel.innerHTML = "";
    return;
  }

  if (!filtered.some((entry) => entry.originalIndex === state.selectedIndex)) {
    state.selectedIndex = filtered[0].originalIndex;
  }

  if (state.viewMode === "rows") {
    renderRowsView(filtered);
  } else {
    renderSplitView(filtered);
  }
}

function updateSelectedRowHighlight() {
  if (!dom.servicesList) return;
  dom.servicesList.querySelectorAll(".list-item-card").forEach((card) => {
    const idx = Number(card.getAttribute("data-row-index"));
    const selected = idx === state.selectedIndex;
    card.classList.toggle("is-selected", selected);
    const btn = card.querySelector(".list-item-btn");
    if (btn) btn.setAttribute("aria-current", selected ? "true" : "false");
  });
}

function wait(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

async function fetchCsvWithRetry(bustCache) {
  const baseUrl = sanitizeUrl(CONFIG.URL_SHEETS_CSV);
  if (!baseUrl) throw new Error("URL CSV tidak valid.");

  const separator = baseUrl.includes("?") ? "&" : "?";
  const requestUrl = bustCache ? `${baseUrl}${separator}t=${Date.now()}` : baseUrl;
  let lastError = null;

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 9000);
    try {
      const response = await fetch(requestUrl, {
        method: "GET",
        mode: "cors",
        credentials: "omit",
        redirect: "follow",
        cache: "no-store",
        signal: controller.signal
      });
      window.clearTimeout(timer);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.text();
    } catch (error) {
      window.clearTimeout(timer);
      lastError = error;
      if (attempt < 3) await wait(600);
    }
  }

  throw lastError || new Error("Gagal memuat CSV.");
}

async function loadServices(options = {}) {
  if (state.isLoading) return;
  state.isLoading = true;

  if (dom.btnReload) {
    dom.btnReload.disabled = true;
    dom.btnReload.textContent = "Memuat…";
  }
  if (dom.syncStatus) dom.syncStatus.textContent = "Mengambil daftar layanan…";
  if (dom.heroStatus) dom.heroStatus.textContent = "Memuat daftar terbaru…";
  renderInlineSkeletons();

  try {
    const csvText = await fetchCsvWithRetry(Boolean(options.bustCache));
    const parsedItems = csvRowsToItems(parseCsv(csvText));
    if (parsedItems.length === 0) throw new Error("Baris layanan kosong.");

    state.items = parsedItems;
    state.isFallback = false;
    if (dom.syncStatus) dom.syncStatus.textContent = `${parsedItems.length} layanan dimuat langsung dari daftar aktif.`;
  } catch {
    state.items = FALLBACK_SERVICES.map((item) => ({ ...item }));
    state.isFallback = true;
    if (dom.syncStatus) dom.syncStatus.textContent = "Menampilkan data contoh sementara (daftar utama belum terjangkau).";
  } finally {
    state.isLoading = false;
    if (dom.btnReload) {
      dom.btnReload.disabled = false;
      dom.btnReload.textContent = "Muat ulang";
    }
  }

  state.selectedIndex = 0;
  renderHeroPanel();
  renderCategoryFilters();
  renderServices();
}

function openDetailModal(itemIndex, triggerEl) {
  const item = state.items[itemIndex];
  if (!item || !dom.modalBackdrop) return;

  state.lastTriggerEl = triggerEl || document.activeElement;
  dom.modalIndex.textContent = formatIndex(itemIndex);
  dom.modalCategory.textContent = item.kategori || "Umum";

  if (item.tersedia) {
    dom.modalStatus.textContent = item.tersedia;
    dom.modalStatus.classList.toggle("is-off", isOutOfStock(item.tersedia));
    dom.modalStatus.hidden = false;
  } else {
    dom.modalStatus.hidden = true;
  }

  dom.modalTitle.textContent = item.nama;
  dom.modalDescription.textContent = item.deskripsi;
  dom.modalMedia.innerHTML = item.foto
    ? `<img src="${escapeHtml(item.foto)}" alt="Ilustrasi ${escapeHtml(item.nama)}" width="640" height="400" decoding="async" referrerpolicy="no-referrer" data-fallback-name="${escapeHtml(item.nama)}" data-fallback-cat="${escapeHtml(item.kategori)}" />`
    : createPlaceholderMarkup(item);
  attachImageFallbacks(dom.modalMedia);

  const specsMarkup = createSpecItemsMarkup(item);
  dom.modalMeta.innerHTML = specsMarkup;
  dom.modalMeta.hidden = !specsMarkup;

  dom.modalUnavailNote.hidden = !isOutOfStock(item.tersedia);

  const demoBtn = item.link
    ? `<a class="btn btn-outline" href="${escapeHtml(item.link)}" target="_blank" rel="noopener noreferrer">Lihat Contoh <span aria-hidden="true">↗</span></a>`
    : "";

  dom.modalActions.innerHTML = `
    ${createServiceWaAction(item, "btn-primary")}
    ${demoBtn}
  `;

  dom.modalBackdrop.hidden = false;
  document.body.classList.add("modal-open");
  dom.modalClose.focus();
}

function closeDetailModal() {
  if (!dom.modalBackdrop || dom.modalBackdrop.hidden) return;
  dom.modalBackdrop.hidden = true;
  document.body.classList.remove("modal-open");
  if (state.lastTriggerEl && document.contains(state.lastTriggerEl)) {
    state.lastTriggerEl.focus();
  }
  state.lastTriggerEl = null;
}

function trapModalFocus(event) {
  if (!dom.modalBackdrop || dom.modalBackdrop.hidden || event.key !== "Tab") return;
  const focusable = Array.from(
    dom.modalDialog.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')
  ).filter((el) => !el.hidden);
  if (focusable.length === 0) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function setMenuOpen(isOpen) {
  if (!dom.navToggle || !dom.navPanel) return;
  dom.navToggle.setAttribute("aria-expanded", String(isOpen));
  dom.navToggle.setAttribute("aria-label", isOpen ? "Tutup menu" : "Buka menu");
  dom.navPanel.classList.toggle("is-open", isOpen);
}

function updateCalculator() {
  if (!dom.profitInput || !dom.calcOutput) return;
  const packagePrice = Number(CONFIG.HARGA_PAKET_AWAL) || 500000;
  const profit = Number(dom.profitInput.value);

  if (dom.presetButtons) {
    dom.presetButtons.querySelectorAll("[data-preset]").forEach((btn) => {
      const match = Number.isFinite(profit) && profit === Number(btn.getAttribute("data-preset"));
      btn.classList.toggle("is-active", match);
      btn.setAttribute("aria-pressed", String(match));
    });
  }

  if (!Number.isFinite(profit) || profit <= 0) {
    dom.calcOutput.innerHTML = `<p class="calc-error">Masukkan perkiraan laba bersih lebih dari Rp 0.</p>`;
    return;
  }

  const ordersYear = Math.ceil(packagePrice / profit);
  const perMonth = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(ordersYear / 12);
  const yearText = new Intl.NumberFormat("id-ID").format(ordersYear);

  dom.calcOutput.innerHTML = `Cukup <strong>${escapeHtml(yearText)} order</strong> dalam setahun untuk menutup ${escapeHtml(formatRupiah(packagePrice))} — rata-rata sekitar <strong>${escapeHtml(perMonth)} order per bulan</strong>.`;
}

function bindEvents() {
  bindWhatsAppGuard();

  if (dom.navToggle && dom.navPanel) {
    dom.navToggle.addEventListener("click", () => {
      setMenuOpen(dom.navToggle.getAttribute("aria-expanded") !== "true");
    });

    dom.navPanel.addEventListener("click", (event) => {
      if (event.target.closest("a")) setMenuOpen(false);
    });

    document.addEventListener("click", (event) => {
      if (window.innerWidth > 780 || !dom.navPanel.classList.contains("is-open")) return;
      if (!event.target.closest("#site-header")) setMenuOpen(false);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 780) setMenuOpen(false);
    });
  }

  if (dom.heroServiceList) {
    dom.heroServiceList.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-hero-jump]");
      if (!trigger) return;
      const idx = Number(trigger.getAttribute("data-hero-jump"));
      if (!Number.isInteger(idx) || !state.items[idx]) return;

      state.selectedIndex = idx;
      if (window.innerWidth <= 960) {
        openDetailModal(idx, trigger);
        return;
      }

      if (state.activeCategory !== "all" || state.searchQuery) {
        state.activeCategory = "all";
        state.searchQuery = "";
        if (dom.searchInput) dom.searchInput.value = "";
        renderCategoryFilters();
      }
      renderServices();
      if (dom.servicesSection) {
        dom.servicesSection.scrollIntoView({ behavior: "smooth" });
      }
    });
  }

  if (dom.btnReload) {
    dom.btnReload.addEventListener("click", () => loadServices({ bustCache: true }));
  }

  if (dom.viewSwitch) {
    dom.viewSwitch.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-view]");
      if (!btn) return;
      const nextView = btn.getAttribute("data-view");
      if (nextView === "split" || nextView === "rows") {
        state.viewMode = nextView;
        renderServices();
      }
    });
  }

  if (dom.categoryFilters) {
    dom.categoryFilters.addEventListener("click", (event) => {
      const pill = event.target.closest("[data-category]");
      if (!pill) return;
      state.activeCategory = pill.getAttribute("data-category") || "all";
      renderCategoryFilters();
      renderServices();
    });
  }

  if (dom.searchInput) {
    dom.searchInput.addEventListener("input", () => {
      state.searchQuery = dom.searchInput.value;
      renderServices();
    });
  }

  if (dom.servicesList) {
    dom.servicesList.addEventListener("click", (event) => {
      if (event.target.closest('[data-action="reset-filters"]')) {
        state.activeCategory = "all";
        state.searchQuery = "";
        if (dom.searchInput) dom.searchInput.value = "";
        renderCategoryFilters();
        renderServices();
        return;
      }

      const modalTrigger = event.target.closest('[data-action="modal"]');
      if (modalTrigger) {
        const idx = Number(modalTrigger.getAttribute("data-index"));
        if (Number.isInteger(idx)) openDetailModal(idx, modalTrigger);
        return;
      }

      const selectTrigger = event.target.closest('[data-action="select"]');
      if (selectTrigger) {
        const idx = Number(selectTrigger.getAttribute("data-index"));
        if (!Number.isInteger(idx)) return;
        state.selectedIndex = idx;
        if (window.innerWidth <= 960) {
          openDetailModal(idx, selectTrigger);
        } else {
          updateSelectedRowHighlight();
          renderDetailPanel(getFilteredItems());
        }
      }
    });
  }

  if (dom.detailPanel) {
    dom.detailPanel.addEventListener("click", (event) => {
      const modalTrigger = event.target.closest('[data-action="modal"]');
      if (!modalTrigger) return;
      const idx = Number(modalTrigger.getAttribute("data-index"));
      if (Number.isInteger(idx)) openDetailModal(idx, modalTrigger);
    });
  }

  if (dom.modalClose) dom.modalClose.addEventListener("click", closeDetailModal);

  if (dom.modalBackdrop) {
    dom.modalBackdrop.addEventListener("click", (event) => {
      if (event.target === dom.modalBackdrop) closeDetailModal();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (dom.modalBackdrop && !dom.modalBackdrop.hidden) {
        closeDetailModal();
      } else if (dom.navPanel && dom.navPanel.classList.contains("is-open")) {
        setMenuOpen(false);
        if (dom.navToggle) dom.navToggle.focus();
      }
    }
    trapModalFocus(event);
  });

  if (dom.profitInput) dom.profitInput.addEventListener("input", updateCalculator);

  if (dom.presetButtons) {
    dom.presetButtons.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-preset]");
      if (!btn || !dom.profitInput) return;
      dom.profitInput.value = btn.getAttribute("data-preset") || "50000";
      updateCalculator();
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  cacheDom();
  applyConfig();
  hydrateBrandLogos();
  bindEvents();
  updateCalculator();
  loadServices({ bustCache: false });
});
