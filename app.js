const CONFIG = {
  NAMA_BRAND: "SajiWeb",
  TAGLINE_UTAMA: "Katalog usaha rapi, harga atur sendiri lewat Google Sheets.",
  URL_LOGO: "https://res.cloudinary.com/nj31ul1n/image/upload/v1798362841/92E719DA-5512-48FD-B213-5D2C2585ACC8.jpg",
  URL_SHEETS_CSV: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQf04kdwpUrv4CdAR04Su4lGPaoMXuHEIpy3QeLwnhPW6u38lYWrosgxIzAAhdek8fehPpHShjoHLDy/pub?gid=0&single=true&output=csv",
  URL_DOMAIN: "https://sajiweb.my.id",
  EMAIL_KONTAK: "halo@sajiweb.my.id",
  NOMOR_WHATSAPP: "6285119127163",
  CAKUPAN_LAYANAN: "Layanan jarak jauh (online) · Indonesia",
  HARGA_PAKET_AWAL: 500000,
  DESKRIPSI_SEO: "SajiWeb merancang website katalog UMKM yang rapi di ponsel dengan harga dan stok yang Anda atur sendiri lewat Google Sheets. Mulai Rp 500.000 tahun pertama."
};

const HEADER_ALIASES = {
  nama: ["nama", "judul", "title", "proyek", "produk", "usaha", "item"],
  kategori: ["kategori", "category", "jenis", "tipe", "niche", "bidang"],
  deskripsi: ["deskripsi", "description", "keterangan", "ringkasan", "detail", "catatan"],
  harga: ["harga", "price", "biaya", "tarif", "paket"],
  foto: ["foto", "gambar", "image", "thumbnail", "cover", "img", "url_foto", "foto_url"],
  link: ["link", "url", "demo", "website", "tautan", "href"],
  tersedia: ["tersedia", "status", "aktif", "stok", "availability"],
  klien: ["klien", "client", "pemilik", "brand", "toko"],
  tahun: ["tahun", "year", "periode"]
};

const HIDDEN_STATUS_SET = new Set(["hidden", "sembunyi", "sembunyikan", "hapus"]);

const FALLBACK_ITEMS = [
  {
    nama: "Dapur Roti Rindu",
    kategori: "Kuliner",
    deskripsi: "Katalog harian untuk pemesanan roti tawar dan kue basah rumahan. Harga per box dan jadwal tutup PO diperbarui langsung dari ponsel pemilik.",
    harga: "Rp 500.000",
    foto: "",
    link: "",
    tersedia: "Contoh",
    klien: "Usaha Roti Rumahan",
    tahun: "2026"
  },
  {
    nama: "Teras Keramik Tanah",
    kategori: "Kerajinan",
    deskripsi: "Etalase ringkas cangkir, vas, dan piring keramik buatan tangan lengkap dengan kode produk serta tombol konfirmasi stok ke WhatsApp.",
    harga: "Rp 500.000",
    foto: "",
    link: "",
    tersedia: "Contoh",
    klien: "Perajin Lokal",
    tahun: "2026"
  },
  {
    nama: "Kopi Tepi Gang",
    kategori: "Minuman",
    deskripsi: "Daftar biji kopi kemasan 200g dan paket seduh rumah tangga dengan keterangan tingkat sangrai, harga grosir, dan pembaruan stok mingguan.",
    harga: "Rp 500.000",
    foto: "",
    link: "",
    tersedia: "Contoh",
    klien: "Roastery Rumahan",
    tahun: "2026"
  }
];

const state = {
  items: [],
  activeCategory: "all",
  searchQuery: "",
  isLoading: false,
  isFallback: false,
  lastTriggerEl: null
};

const dom = {};

function cacheDom() {
  dom.navToggle = document.getElementById("nav-toggle");
  dom.navPanel = document.getElementById("nav-panel");
  dom.navCtaWa = document.getElementById("nav-cta-wa");
  dom.heroPrice = document.getElementById("hero-price");
  dom.heroPreviewList = document.getElementById("hero-preview-list");
  dom.heroPreviewSync = document.getElementById("hero-preview-sync");
  dom.heroPhoneWa = document.getElementById("hero-phone-wa");
  dom.syncStatus = document.getElementById("sync-status");
  dom.btnReload = document.getElementById("btn-reload");
  dom.categoryFilters = document.getElementById("category-filters");
  dom.searchInput = document.getElementById("search-input");
  dom.portfolioList = document.getElementById("portfolio-list");
  dom.priceMain = document.getElementById("price-main");
  dom.priceDp = document.getElementById("price-dp");
  dom.profitInput = document.getElementById("profit-input");
  dom.presetButtons = document.getElementById("preset-buttons");
  dom.calcSummary = document.getElementById("calc-summary");
  dom.finalCtaWa = document.getElementById("final-cta-wa");
  dom.footerEmail = document.getElementById("footer-email");
  dom.footerWa = document.getElementById("footer-wa");
  dom.footerCoverage = document.getElementById("footer-coverage");
  dom.footerTagline = document.getElementById("footer-tagline");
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
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.href;
    }
    return "";
  } catch {
    return "";
  }
}

function resolveOptimizedImageUrl(rawUrl, width = 800) {
  const clean = sanitizeUrl(rawUrl);
  if (!clean) return "";

  const targetWidth = Number.isFinite(width) && width > 0 ? Math.round(width) : 800;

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
      const idParam = parsed.searchParams.get("id");
      const fileId = fileMatch ? fileMatch[1] : idParam;
      if (fileId && /^[a-zA-Z0-9_-]+$/.test(fileId)) {
        return `https://lh3.googleusercontent.com/d/${encodeURIComponent(fileId)}`;
      }
    }
  } catch {
    return clean;
  }

  return clean;
}

function formatRupiahNumber(amount) {
  return `Rp ${new Intl.NumberFormat("id-ID").format(Math.round(amount))}`;
}

function formatHargaField(rawValue) {
  const trimmed = String(rawValue ?? "").trim();
  if (!trimmed) return "";
  if (/^\d+$/.test(trimmed)) {
    return formatRupiahNumber(Number(trimmed));
  }
  return trimmed;
}

function formatPhoneDisplay(rawNumber) {
  const digits = String(rawNumber ?? "").replace(/\D/g, "");
  if (digits.startsWith("62") && digits.length >= 10) {
    const local = digits.slice(2);
    if (local.length >= 9) {
      return `+62 ${local.slice(0, 3)}-${local.slice(3, 7)}-${local.slice(7)}`;
    }
    return `+62 ${local}`;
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
  if (!isValidWhatsAppNumber(CONFIG.NOMOR_WHATSAPP)) {
    return "#";
  }
  const digits = String(CONFIG.NOMOR_WHATSAPP).replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

function buildItemWhatsAppMessage(item) {
  const categoryPart = item.kategori ? ` (${item.kategori})` : "";
  return `Halo ${CONFIG.NAMA_BRAND}, saya tertarik membuat website serupa "${item.nama}"${categoryPart}.`;
}

function getInitials(name) {
  const words = String(name ?? "")
    .trim()
    .split(/\s+/)
    .map((word) => word.replace(/[^a-zA-Z0-9]/g, ""))
    .filter(Boolean);

  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }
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
  if (lower === "false" || lower === "tidak" || lower === "0") return "Tidak tersedia";
  return trimmed;
}

function shouldHideRow(rawStatus) {
  const normalized = String(rawStatus ?? "").trim().toLowerCase();
  return HIDDEN_STATUS_SET.has(normalized);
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
      if (char === "\r" && next === "\n") {
        i += 1;
      }
      row.push(field);
      if (row.some((cell) => cell.trim() !== "")) {
        rows.push(row);
      }
      row = [];
      field = "";
    } else {
      field += char;
    }
  }

  row.push(field);
  if (row.some((cell) => cell.trim() !== "")) {
    rows.push(row);
  }

  return rows;
}

function mapColumnIndices(headerRow) {
  const normalizedHeaders = headerRow.map((cell) =>
    String(cell ?? "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "_")
  );
  const columnMap = {};
  const claimed = new Set();
  const fieldOrder = ["foto", "nama", "kategori", "deskripsi", "harga", "link", "tersedia", "klien", "tahun"];

  fieldOrder.forEach((field) => {
    const aliases = HEADER_ALIASES[field];
    const exactIdx = normalizedHeaders.findIndex(
      (header, idx) => !claimed.has(idx) && aliases.includes(header)
    );
    if (exactIdx !== -1) {
      columnMap[field] = exactIdx;
      claimed.add(exactIdx);
    }
  });

  fieldOrder.forEach((field) => {
    if (columnMap[field] !== undefined) return;
    const aliases = HEADER_ALIASES[field];
    const partialIdx = normalizedHeaders.findIndex((header, idx) => {
      if (claimed.has(idx) || !header) return false;
      if (field === "link" && /foto|gambar|image|thumb|cover/.test(header)) {
        return false;
      }
      const tokens = header.split(/[_\-]+/);
      return tokens.some((token) => aliases.includes(token));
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
  const dataRows = rows.slice(1);

  return dataRows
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
        nama: nama || "Katalog Tanpa Judul",
        kategori: read("kategori") || "Umum",
        deskripsi: deskripsi || "Tampilan katalog berbasis Google Sheets yang ringan dibuka di ponsel.",
        harga: formatHargaField(read("harga")),
        foto: resolveOptimizedImageUrl(read("foto"), 880),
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

  window.setTimeout(() => {
    toast.remove();
  }, 4000);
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
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  textarea.remove();
  return ok;
}

function bindWhatsAppGuard() {
  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-wa-message]");
    if (!trigger) return;
    if (isValidWhatsAppNumber(CONFIG.NOMOR_WHATSAPP)) return;

    event.preventDefault();
    const message = trigger.getAttribute("data-wa-message") || "";
    copyToClipboard(message).then((copied) => {
      const note = copied
        ? "Nomor WhatsApp belum diatur di CONFIG. Pesan sudah disalin ke clipboard."
        : "Nomor WhatsApp belum diatur di CONFIG. Silakan perbarui sebelum dipublikasikan.";
      showToast(note);
    });
  });
}

function createPlaceholderMarkup(item) {
  return `
    <div class="media-placeholder" aria-hidden="true">
      <span class="placeholder-initials">${escapeHtml(getInitials(item.nama))}</span>
      <span class="placeholder-cat">${escapeHtml(item.kategori || "Katalog")}</span>
    </div>
  `;
}

function attachImageFallbacks(container) {
  if (!container) return;
  const images = container.querySelectorAll("img[data-fallback-name]");
  images.forEach((img) => {
    const swapToPlaceholder = () => {
      const parent = img.parentElement;
      if (!parent) return;
      const item = {
        nama: img.getAttribute("data-fallback-name") || "",
        kategori: img.getAttribute("data-fallback-cat") || ""
      };
      parent.innerHTML = createPlaceholderMarkup(item);
    };

    img.addEventListener("error", swapToPlaceholder, { once: true });
    if (img.complete && img.naturalWidth === 0) {
      swapToPlaceholder();
    }
  });
}

function hydrateBrandLogos() {
  const logos = document.querySelectorAll("[data-brand-logo]");
  const safeLogoUrl = sanitizeUrl(CONFIG.URL_LOGO);

  logos.forEach((img) => {
    const wrap = img.closest("[data-brand-logo-wrap]");
    const markFallback = () => {
      if (wrap) wrap.classList.add("is-fallback");
    };

    img.alt = `Logo ${CONFIG.NAMA_BRAND}`;
    img.addEventListener("error", markFallback, { once: true });

    if (!safeLogoUrl) {
      markFallback();
      return;
    }

    if (img.getAttribute("src") !== safeLogoUrl) {
      img.src = safeLogoUrl;
    } else if (img.complete && img.naturalWidth === 0) {
      markFallback();
    }
  });
}

function applyConfigToPage() {
  const basePrice = Number(CONFIG.HARGA_PAKET_AWAL) || 500000;
  const dpPrice = Math.round(basePrice * 0.5);

  if (dom.heroPrice) dom.heroPrice.textContent = formatRupiahNumber(basePrice);
  if (dom.priceMain) dom.priceMain.textContent = formatRupiahNumber(basePrice);
  if (dom.priceDp) dom.priceDp.textContent = formatRupiahNumber(dpPrice);
  if (dom.footerTagline) dom.footerTagline.textContent = CONFIG.TAGLINE_UTAMA;
  if (dom.footerCoverage) dom.footerCoverage.textContent = CONFIG.CAKUPAN_LAYANAN;
  if (dom.currentYear) dom.currentYear.textContent = String(new Date().getFullYear());

  if (dom.footerEmail) {
    dom.footerEmail.textContent = CONFIG.EMAIL_KONTAK;
    dom.footerEmail.href = `mailto:${CONFIG.EMAIL_KONTAK}`;
  }

  const staticWaLinks = [
    {
      el: dom.navCtaWa,
      message: `Halo ${CONFIG.NAMA_BRAND}, saya ingin menanyakan slot pengerjaan website katalog UMKM.`
    },
    {
      el: dom.heroPhoneWa,
      message: `Halo ${CONFIG.NAMA_BRAND}, saya melihat pratinjau katalog dan ingin tanya lebih lanjut.`
    },
    {
      el: dom.finalCtaWa,
      message: `Halo ${CONFIG.NAMA_BRAND}, saya ingin berdiskusi apakah website katalog Google Sheets cocok untuk usaha saya.`
    },
    {
      el: dom.footerWa,
      message: `Halo ${CONFIG.NAMA_BRAND}, saya ingin bertanya tentang pembuatan website katalog.`,
      label: `WhatsApp Business (${formatPhoneDisplay(CONFIG.NOMOR_WHATSAPP)})`
    }
  ];

  staticWaLinks.forEach(({ el, message, label }) => {
    if (!el) return;
    el.href = buildWhatsAppHref(message);
    el.setAttribute("data-wa-message", message);
    if (label) el.textContent = label;
  });
}

function renderInlineSkeletons() {
  if (dom.heroPreviewList) {
    dom.heroPreviewList.innerHTML = `
      <li class="phone-skeleton" aria-hidden="true"></li>
      <li class="phone-skeleton" aria-hidden="true"></li>
      <li class="phone-skeleton" aria-hidden="true"></li>
    `;
  }

  if (dom.portfolioList) {
    dom.portfolioList.innerHTML = `
      <div class="work-skeleton-row" aria-hidden="true">
        <div class="skeleton-box skeleton-media"></div>
        <div class="skeleton-stack">
          <div class="skeleton-box skeleton-line-short"></div>
          <div class="skeleton-box skeleton-line-title"></div>
          <div class="skeleton-box skeleton-line-body"></div>
          <div class="skeleton-box skeleton-line-body"></div>
        </div>
      </div>
      <div class="work-skeleton-row" aria-hidden="true">
        <div class="skeleton-box skeleton-media"></div>
        <div class="skeleton-stack">
          <div class="skeleton-box skeleton-line-short"></div>
          <div class="skeleton-box skeleton-line-title"></div>
          <div class="skeleton-box skeleton-line-body"></div>
          <div class="skeleton-box skeleton-line-body"></div>
        </div>
      </div>
    `;
  }
}

function renderHeroPreview(items) {
  if (!dom.heroPreviewList) return;
  const topThree = items.slice(0, 3);

  dom.heroPreviewList.innerHTML = topThree
    .map((item) => {
      const thumbUrl = item.foto ? resolveOptimizedImageUrl(item.foto, 160) : "";
      const thumbMarkup = thumbUrl
        ? `<img src="${escapeHtml(thumbUrl)}" alt="" width="64" height="42" decoding="async" referrerpolicy="no-referrer" data-fallback-name="${escapeHtml(item.nama)}" data-fallback-cat="${escapeHtml(item.kategori)}" />`
        : createPlaceholderMarkup(item);

      return `
        <li class="phone-item">
          <div class="phone-thumb">${thumbMarkup}</div>
          <div class="phone-item-copy">
            <p class="phone-item-title">${escapeHtml(item.nama)}</p>
            <div class="phone-item-meta">
              <span class="phone-item-cat">${escapeHtml(item.kategori)}</span>
              ${item.harga ? `<span class="phone-item-price">${escapeHtml(item.harga)}</span>` : ""}
            </div>
          </div>
        </li>
      `;
    })
    .join("");

  attachImageFallbacks(dom.heroPreviewList);

  if (dom.heroPreviewSync) {
    dom.heroPreviewSync.textContent = state.isFallback
      ? "Pratinjau contoh (Sheets belum dapat diakses)"
      : `Tersinkron · ${items.length} baris aktif di Sheets`;
  }
}

function renderCategoryFilters(items) {
  if (!dom.categoryFilters) return;
  const categories = [];
  const seen = new Set();

  items.forEach((item) => {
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

  const allBtn = `
    <button type="button" class="filter-chip ${state.activeCategory === "all" ? "is-active" : ""}" data-category="all" aria-pressed="${state.activeCategory === "all"}">
      Semua (${items.length})
    </button>
  `;

  const catButtons = categories
    .map((cat) => {
      const active = state.activeCategory === cat.key;
      return `
        <button type="button" class="filter-chip ${active ? "is-active" : ""}" data-category="${escapeHtml(cat.key)}" aria-pressed="${active}">
          ${escapeHtml(cat.label)}
        </button>
      `;
    })
    .join("");

  dom.categoryFilters.innerHTML = allBtn + catButtons;
}

function getFilteredItems() {
  const query = state.searchQuery.trim().toLowerCase();
  return state.items
    .map((item, originalIndex) => ({ item, originalIndex }))
    .filter(({ item }) => {
      const matchesCategory =
        state.activeCategory === "all" || item.kategori.toLowerCase() === state.activeCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      const haystack = `${item.nama} ${item.kategori} ${item.deskripsi} ${item.klien} ${item.tahun} ${item.harga}`.toLowerCase();
      return haystack.includes(query);
    });
}

function renderPortfolio() {
  if (!dom.portfolioList) return;
  const filtered = getFilteredItems();

  if (filtered.length === 0) {
    dom.portfolioList.innerHTML = `
      <div class="empty-state">
        <h3>Tidak ada karya yang cocok</h3>
        <p>Coba kata kunci lain atau kembalikan filter kategori untuk melihat seluruh daftar katalog.</p>
        <button type="button" class="btn btn-primary" data-action="reset-filters">Tampilkan semua karya</button>
      </div>
    `;
    return;
  }

  dom.portfolioList.innerHTML = filtered
    .map(({ item, originalIndex }) => {
      const indexLabel = formatIndex(originalIndex);
      const waMessage = buildItemWhatsAppMessage(item);
      const waHref = buildWhatsAppHref(waMessage);
      const mediaMarkup = item.foto
        ? `<img src="${escapeHtml(item.foto)}" alt="Pratinjau ${escapeHtml(item.nama)}" width="640" height="400" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-fallback-name="${escapeHtml(item.nama)}" data-fallback-cat="${escapeHtml(item.kategori)}" />`
        : createPlaceholderMarkup(item);

      const specs = [];
      if (item.harga) {
        specs.push(`<div class="work-spec"><dt>Harga</dt><dd>${escapeHtml(item.harga)}</dd></div>`);
      }
      if (item.klien) {
        specs.push(`<div class="work-spec"><dt>Klien</dt><dd>${escapeHtml(item.klien)}</dd></div>`);
      }
      if (item.tahun) {
        specs.push(`<div class="work-spec"><dt>Tahun</dt><dd>${escapeHtml(item.tahun)}</dd></div>`);
      }

      const primaryAction = item.link
        ? `<a class="btn btn-secondary" href="${escapeHtml(item.link)}" target="_blank" rel="noopener noreferrer">Lihat Demo <span aria-hidden="true">↗</span></a>`
        : `<button type="button" class="btn btn-secondary" data-action="detail" data-index="${originalIndex}">Lihat Detail</button>`;

      return `
        <article class="work-row">
          <div class="work-media">
            <button
              type="button"
              class="work-media-trigger"
              data-action="detail"
              data-index="${originalIndex}"
              aria-label="Lihat detail ${escapeHtml(item.nama)}"
            >
              ${mediaMarkup}
            </button>
          </div>

          <div class="work-body">
            <div class="work-meta-top">
              <span class="work-index">${escapeHtml(indexLabel)}</span>
              <span class="work-category">${escapeHtml(item.kategori)}</span>
              ${item.tersedia ? `<span class="status-badge">${escapeHtml(item.tersedia)}</span>` : ""}
            </div>

            <h3 class="work-title">${escapeHtml(item.nama)}</h3>
            <p class="work-desc">${escapeHtml(item.deskripsi)}</p>

            ${specs.length ? `<dl class="work-specs">${specs.join("")}</dl>` : ""}

            <div class="work-actions">
              ${primaryAction}
              <a
                class="btn btn-outline"
                href="${escapeHtml(waHref)}"
                target="_blank"
                rel="noopener noreferrer"
                data-wa-message="${escapeHtml(waMessage)}"
              >
                Pesan Serupa
              </a>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  attachImageFallbacks(dom.portfolioList);
}

function updateSyncStatus(text) {
  if (dom.syncStatus) {
    dom.syncStatus.textContent = text;
  }
}

function wait(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

async function fetchCsvWithRetry(bustCache) {
  const baseUrl = sanitizeUrl(CONFIG.URL_SHEETS_CSV);
  if (!baseUrl) {
    throw new Error("URL CSV tidak valid.");
  }

  const separator = baseUrl.includes("?") ? "&" : "?";
  const requestUrl = bustCache ? `${baseUrl}${separator}t=${Date.now()}` : baseUrl;
  const maxAttempts = 3;
  let lastError = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 9000);
    try {
      const response = await fetch(requestUrl, {
        method: "GET",
        mode: "cors",
        credentials: "omit",
        redirect: "follow",
        cache: "no-store",
        signal: controller.signal
      });
      window.clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return await response.text();
    } catch (error) {
      window.clearTimeout(timeoutId);
      lastError = error;
      if (attempt < maxAttempts) {
        await wait(600);
      }
    }
  }

  throw lastError || new Error("Gagal mengambil CSV.");
}

async function loadCatalog(options = {}) {
  const bustCache = Boolean(options.bustCache);
  if (state.isLoading) return;

  state.isLoading = true;
  if (dom.btnReload) {
    dom.btnReload.disabled = true;
    dom.btnReload.textContent = "Memuat…";
  }
  updateSyncStatus("Memuat data katalog…");
  if (dom.heroPreviewSync) {
    dom.heroPreviewSync.textContent = "Menghubungkan ke Google Sheets…";
  }
  renderInlineSkeletons();

  try {
    const csvText = await fetchCsvWithRetry(bustCache);
    const parsedRows = parseCsv(csvText);
    const items = csvRowsToItems(parsedRows);

    if (items.length === 0) {
      throw new Error("Baris data kosong.");
    }

    state.items = items;
    state.isFallback = false;
    updateSyncStatus(`Tersinkron · ${items.length} karya dari Google Sheets`);
  } catch {
    state.items = FALLBACK_ITEMS.map((item) => ({ ...item }));
    state.isFallback = true;
    updateSyncStatus("Pratinjau contoh (Sheets belum dapat diakses)");
  } finally {
    state.isLoading = false;
    if (dom.btnReload) {
      dom.btnReload.disabled = false;
      dom.btnReload.textContent = "Muat ulang";
    }
  }

  renderHeroPreview(state.items);
  renderCategoryFilters(state.items);
  renderPortfolio();
}

function openDetailModal(itemIndex, triggerEl) {
  const item = state.items[itemIndex];
  if (!item || !dom.modalBackdrop) return;

  state.lastTriggerEl = triggerEl || document.activeElement;

  dom.modalIndex.textContent = formatIndex(itemIndex);
  dom.modalCategory.textContent = item.kategori || "Umum";

  if (item.tersedia) {
    dom.modalStatus.textContent = item.tersedia;
    dom.modalStatus.hidden = false;
  } else {
    dom.modalStatus.hidden = true;
  }

  dom.modalTitle.textContent = item.nama;
  dom.modalDescription.textContent = item.deskripsi;

  dom.modalMedia.innerHTML = item.foto
    ? `<img src="${escapeHtml(item.foto)}" alt="Pratinjau ${escapeHtml(item.nama)}" width="680" height="425" decoding="async" referrerpolicy="no-referrer" data-fallback-name="${escapeHtml(item.nama)}" data-fallback-cat="${escapeHtml(item.kategori)}" />`
    : createPlaceholderMarkup(item);
  attachImageFallbacks(dom.modalMedia);

  const metaEntries = [];
  if (item.harga) {
    metaEntries.push(`<div class="work-spec"><dt>Harga</dt><dd>${escapeHtml(item.harga)}</dd></div>`);
  }
  if (item.klien) {
    metaEntries.push(`<div class="work-spec"><dt>Klien</dt><dd>${escapeHtml(item.klien)}</dd></div>`);
  }
  if (item.tahun) {
    metaEntries.push(`<div class="work-spec"><dt>Tahun</dt><dd>${escapeHtml(item.tahun)}</dd></div>`);
  }
  dom.modalMeta.innerHTML = metaEntries.join("");
  dom.modalMeta.hidden = metaEntries.length === 0;

  const waMessage = buildItemWhatsAppMessage(item);
  const waHref = buildWhatsAppHref(waMessage);
  const demoBtn = item.link
    ? `<a class="btn btn-secondary" href="${escapeHtml(item.link)}" target="_blank" rel="noopener noreferrer">Lihat Demo <span aria-hidden="true">↗</span></a>`
    : "";

  dom.modalActions.innerHTML = `
    ${demoBtn}
    <a class="btn btn-primary" href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer" data-wa-message="${escapeHtml(waMessage)}">Pesan Serupa</a>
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

function getModalFocusable() {
  if (!dom.modalDialog) return [];
  return Array.from(
    dom.modalDialog.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => !el.hidden);
}

function trapModalFocus(event) {
  if (dom.modalBackdrop.hidden || event.key !== "Tab") return;
  const focusable = getModalFocusable();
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
  dom.navToggle.setAttribute("aria-label", isOpen ? "Tutup menu navigasi" : "Buka menu navigasi");
  dom.navPanel.classList.toggle("is-open", isOpen);
}

function bindNavigation() {
  if (!dom.navToggle || !dom.navPanel) return;

  dom.navToggle.addEventListener("click", () => {
    const expanded = dom.navToggle.getAttribute("aria-expanded") === "true";
    setMenuOpen(!expanded);
  });

  dom.navPanel.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      setMenuOpen(false);
    }
  });

  document.addEventListener("click", (event) => {
    if (window.innerWidth > 720) return;
    if (!dom.navPanel.classList.contains("is-open")) return;
    if (!event.target.closest("#site-header")) {
      setMenuOpen(false);
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 720) {
      setMenuOpen(false);
    }
  });
}

function updateCalculator() {
  if (!dom.profitInput || !dom.calcSummary) return;
  const packagePrice = Number(CONFIG.HARGA_PAKET_AWAL) || 500000;
  const rawProfit = Number(dom.profitInput.value);

  if (dom.presetButtons) {
    dom.presetButtons.querySelectorAll("[data-preset]").forEach((btn) => {
      const presetVal = Number(btn.getAttribute("data-preset"));
      const isMatch = Number.isFinite(rawProfit) && rawProfit === presetVal;
      btn.classList.toggle("is-active", isMatch);
      btn.setAttribute("aria-pressed", String(isMatch));
    });
  }

  if (!Number.isFinite(rawProfit) || rawProfit <= 0) {
    dom.calcSummary.innerHTML = `<p class="calc-error">Masukkan estimasi laba bersih per order lebih dari Rp 0.</p>`;
    return;
  }

  const ordersPerYear = Math.ceil(packagePrice / rawProfit);
  const perMonthValue = ordersPerYear / 12;
  const perMonthText =
    perMonthValue < 1
      ? `~${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(perMonthValue)} order`
      : `~${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(perMonthValue)} order`;

  dom.calcSummary.innerHTML = `
    <div class="calc-stat">
      <span class="calc-stat-label">Target dalam 1 tahun</span>
      <strong class="calc-stat-value">${escapeHtml(new Intl.NumberFormat("id-ID").format(ordersPerYear))} order</strong>
    </div>
    <div class="calc-stat">
      <span class="calc-stat-label">Rata-rata per bulan</span>
      <strong class="calc-stat-value">${escapeHtml(perMonthText)}</strong>
    </div>
  `;
}

function bindEvents() {
  bindNavigation();
  bindWhatsAppGuard();

  if (dom.btnReload) {
    dom.btnReload.addEventListener("click", () => {
      loadCatalog({ bustCache: true });
    });
  }

  if (dom.categoryFilters) {
    dom.categoryFilters.addEventListener("click", (event) => {
      const chip = event.target.closest("[data-category]");
      if (!chip) return;
      state.activeCategory = chip.getAttribute("data-category") || "all";
      renderCategoryFilters(state.items);
      renderPortfolio();
    });
  }

  if (dom.searchInput) {
    dom.searchInput.addEventListener("input", () => {
      state.searchQuery = dom.searchInput.value;
      renderPortfolio();
    });
  }

  if (dom.portfolioList) {
    dom.portfolioList.addEventListener("click", (event) => {
      const resetBtn = event.target.closest('[data-action="reset-filters"]');
      if (resetBtn) {
        state.activeCategory = "all";
        state.searchQuery = "";
        if (dom.searchInput) dom.searchInput.value = "";
        renderCategoryFilters(state.items);
        renderPortfolio();
        return;
      }

      const detailTrigger = event.target.closest('[data-action="detail"]');
      if (detailTrigger) {
        const index = Number(detailTrigger.getAttribute("data-index"));
        if (Number.isInteger(index)) {
          openDetailModal(index, detailTrigger);
        }
      }
    });
  }

  if (dom.modalClose) {
    dom.modalClose.addEventListener("click", closeDetailModal);
  }

  if (dom.modalBackdrop) {
    dom.modalBackdrop.addEventListener("click", (event) => {
      if (event.target === dom.modalBackdrop) {
        closeDetailModal();
      }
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

  if (dom.profitInput) {
    dom.profitInput.addEventListener("input", updateCalculator);
  }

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
  applyConfigToPage();
  hydrateBrandLogos();
  bindEvents();
  updateCalculator();
  loadCatalog({ bustCache: false });
});
