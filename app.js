const CONFIG = {
  NAMA_BRAND: "SajiWeb",
  URL_LOGO: "https://res.cloudinary.com/nj31ul1n/image/upload/v1798362841/92E719DA-5512-48FD-B213-5D2C2585ACC8.jpg",
  URL_SHEETS_CSV: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQf04kdwpUrv4CdAR04Su4lGPaoMXuHEIpy3QeLwnhPW6u38lYWrosgxIzAAhdek8fehPpHShjoHLDy/pub?gid=0&single=true&output=csv",
  EMAIL_KONTAK: "halo@sajiweb.my.id",
  NOMOR_WHATSAPP: "6285119127163",
  CAKUPAN_LAYANAN: "Pengerjaan daring (online) · Indonesia",
  HARGA_PAKET_AWAL: 500000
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
    kategori: "Makanan PO",
    deskripsi: "Daftar roti tawar dan kue basah harian. Harga per kotak dan jam tutup pesanan diubah sendiri lewat Google Sheets.",
    harga: "Rp 500.000",
    foto: "",
    link: "",
    tersedia: "Contoh",
    klien: "Usaha rumahan",
    tahun: "2026"
  },
  {
    nama: "Teras Keramik Tanah",
    kategori: "Kerajinan",
    deskripsi: "Katalog cangkir, piring, dan vas buatan tangan lengkap dengan kode barang serta tombol tanya stok ke WhatsApp.",
    harga: "Rp 500.000",
    foto: "",
    link: "",
    tersedia: "Contoh",
    klien: "Perajin lokal",
    tahun: "2026"
  },
  {
    nama: "Kopi Tepi Gang",
    kategori: "Minuman",
    deskripsi: "Pilihan biji kopi kemasan 200 gram dan paket seduh rumah dengan info stok mingguan yang langsung terhubung ke spreadsheet.",
    harga: "Rp 500.000",
    foto: "",
    link: "",
    tersedia: "Contoh",
    klien: "Kedai kopi",
    tahun: "2026"
  }
];

const state = {
  items: [],
  activeCategory: "all",
  searchQuery: "",
  viewMode: "ledger",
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
  dom.heroDp = document.getElementById("hero-dp");
  dom.heroWa = document.getElementById("hero-wa");
  dom.heroStatus = document.getElementById("hero-status");
  dom.heroJumpFirst = document.getElementById("hero-jump-first");
  dom.syncStatus = document.getElementById("sync-status");
  dom.btnReload = document.getElementById("btn-reload");
  dom.viewSwitch = document.getElementById("view-switch");
  dom.categoryFilters = document.getElementById("category-filters");
  dom.searchInput = document.getElementById("search-input");
  dom.catalogShell = document.getElementById("catalog-shell");
  dom.catalogList = document.getElementById("catalog-list");
  dom.previewStage = document.getElementById("preview-stage");
  dom.priceMain = document.getElementById("price-main");
  dom.priceDp = document.getElementById("price-dp");
  dom.priceRest = document.getElementById("price-rest");
  dom.profitInput = document.getElementById("profit-input");
  dom.presetButtons = document.getElementById("preset-buttons");
  dom.calcOutput = document.getElementById("calc-output");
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

function buildItemWhatsAppMessage(item) {
  const categoryPart = item.kategori ? ` (${item.kategori})` : "";
  return `Halo ${CONFIG.NAMA_BRAND}, saya mau tanya pembuatan katalog model "${item.nama}"${categoryPart}.`;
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
        nama: nama || "Item Tanpa Nama",
        kategori: read("kategori") || "Umum",
        deskripsi: deskripsi || "Tampilan katalog berbasis Google Sheets yang ringan dibuka dari HP.",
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
      <span class="placeholder-cat">${escapeHtml(item.kategori || "Katalog")}</span>
    </div>
  `;
}

function createSpecsMarkup(item) {
  const entries = [];
  if (item.harga) entries.push(`<div class="spec-item"><dt>Harga</dt><dd>${escapeHtml(item.harga)}</dd></div>`);
  if (item.klien) entries.push(`<div class="spec-item"><dt>Usaha</dt><dd>${escapeHtml(item.klien)}</dd></div>`);
  if (item.tahun) entries.push(`<div class="spec-item"><dt>Tahun</dt><dd>${escapeHtml(item.tahun)}</dd></div>`);
  return entries.length ? `<dl class="spec-grid">${entries.join("")}</dl>` : "";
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

  if (dom.heroPrice) dom.heroPrice.textContent = formatRupiah(basePrice);
  if (dom.heroDp) dom.heroDp.textContent = formatRupiah(dp);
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
    { el: dom.navWa, msg: `Halo ${CONFIG.NAMA_BRAND}, saya mau tanya jadwal pengerjaan katalog.` },
    { el: dom.heroWa, msg: `Halo ${CONFIG.NAMA_BRAND}, saya mau tanya pembuatan website katalog untuk usaha saya.` },
    { el: dom.closeWa, msg: `Halo ${CONFIG.NAMA_BRAND}, saya mau tanya apakah katalog Google Sheets cocok untuk usaha saya.` },
    { el: dom.footerWa, msg: `Halo ${CONFIG.NAMA_BRAND}, saya mau tanya soal website katalog.`, label: formatPhoneDisplay(CONFIG.NOMOR_WHATSAPP) }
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
      return `${item.nama} ${item.kategori} ${item.deskripsi} ${item.klien} ${item.tahun} ${item.harga}`
        .toLowerCase()
        .includes(query);
    });
}

function renderInlineSkeletons() {
  if (dom.catalogList) {
    dom.catalogList.innerHTML = `
      <div class="skeleton-row" aria-hidden="true"></div>
      <div class="skeleton-row" aria-hidden="true"></div>
      <div class="skeleton-row" aria-hidden="true"></div>
    `;
  }
  if (dom.previewStage) {
    dom.previewStage.innerHTML = `<div class="stage-placeholder" aria-hidden="true"></div>`;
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

  const allTab = `<button type="button" class="filter-tab ${state.activeCategory === "all" ? "is-active" : ""}" data-category="all" aria-pressed="${state.activeCategory === "all"}">Semua (${state.items.length})</button>`;
  const tabs = categories
    .map((cat) => {
      const active = state.activeCategory === cat.key;
      return `<button type="button" class="filter-tab ${active ? "is-active" : ""}" data-category="${escapeHtml(cat.key)}" aria-pressed="${active}">${escapeHtml(cat.label)}</button>`;
    })
    .join("");

  dom.categoryFilters.innerHTML = allTab + tabs;
}

function renderPreviewStage(filtered) {
  if (!dom.previewStage) return;

  if (filtered.length === 0) {
    dom.previewStage.innerHTML = "";
    return;
  }

  const activeEntry = filtered.find((entry) => entry.originalIndex === state.selectedIndex) || filtered[0];
  state.selectedIndex = activeEntry.originalIndex;
  const { item, originalIndex } = activeEntry;
  const waMsg = buildItemWhatsAppMessage(item);
  const waHref = buildWhatsAppHref(waMsg);

  const mediaMarkup = item.foto
    ? `<img src="${escapeHtml(item.foto)}" alt="Tampilan ${escapeHtml(item.nama)}" width="640" height="400" decoding="async" referrerpolicy="no-referrer" data-fallback-name="${escapeHtml(item.nama)}" data-fallback-cat="${escapeHtml(item.kategori)}" />`
    : createPlaceholderMarkup(item);

  const primaryAction = item.link
    ? `<a class="btn btn-ink" href="${escapeHtml(item.link)}" target="_blank" rel="noopener noreferrer">Buka Demo <span aria-hidden="true">↗</span></a>`
    : `<button type="button" class="btn btn-ink" data-action="modal" data-index="${originalIndex}">Lihat Detail</button>`;

  dom.previewStage.innerHTML = `
    <div class="stage-frame">
      <button type="button" class="stage-media-btn" data-action="modal" data-index="${originalIndex}" aria-label="Perbesar pratinjau ${escapeHtml(item.nama)}">
        ${mediaMarkup}
      </button>
      <div class="stage-body">
        <div class="stage-meta-top">
          <span class="stage-index">${escapeHtml(formatIndex(originalIndex))}</span>
          <span>${escapeHtml(item.kategori)}</span>
          ${item.tersedia ? `<span class="stage-status">${escapeHtml(item.tersedia)}</span>` : ""}
        </div>
        <h3 class="stage-title">${escapeHtml(item.nama)}</h3>
        <p class="stage-desc">${escapeHtml(item.deskripsi)}</p>
        ${createSpecsMarkup(item)}
        <div class="stage-actions">
          ${primaryAction}
          <a class="btn btn-primary" href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer" data-wa-message="${escapeHtml(waMsg)}">Tanya Model Ini</a>
        </div>
      </div>
    </div>
  `;

  attachImageFallbacks(dom.previewStage);
}

function renderLedgerView(filtered) {
  dom.catalogList.innerHTML = filtered
    .map(({ item, originalIndex }) => {
      const selected = originalIndex === state.selectedIndex;
      const thumbUrl = item.foto ? resolveOptimizedImageUrl(item.foto, 200) : "";
      const thumbMarkup = thumbUrl
        ? `<img src="${escapeHtml(thumbUrl)}" alt="" width="84" height="54" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-fallback-name="${escapeHtml(item.nama)}" data-fallback-cat="${escapeHtml(item.kategori)}" />`
        : createPlaceholderMarkup(item);

      return `
        <article class="ledger-item ${selected ? "is-selected" : ""}" data-row-index="${originalIndex}">
          <button
            type="button"
            class="ledger-trigger"
            data-action="select"
            data-index="${originalIndex}"
            aria-current="${selected ? "true" : "false"}"
          >
            <span class="ledger-index">${escapeHtml(formatIndex(originalIndex))}</span>
            <span class="ledger-thumb">${thumbMarkup}</span>
            <span class="ledger-copy">
              <span class="ledger-title">${escapeHtml(item.nama)}</span>
              <span class="ledger-sub">
                <span>${escapeHtml(item.kategori)}</span>
                ${item.tersedia ? `<span class="ledger-status">${escapeHtml(item.tersedia)}</span>` : ""}
              </span>
            </span>
            <span class="ledger-side">
              ${item.harga ? `<span class="ledger-price">${escapeHtml(item.harga)}</span>` : ""}
              <span class="ledger-hint">Lihat →</span>
            </span>
          </button>
        </article>
      `;
    })
    .join("");

  attachImageFallbacks(dom.catalogList);
  renderPreviewStage(filtered);
}

function renderEditorialView(filtered) {
  dom.catalogList.innerHTML = filtered
    .map(({ item, originalIndex }, position) => {
      const isFlipped = position > 0 && position % 2 === 1;
      const waMsg = buildItemWhatsAppMessage(item);
      const waHref = buildWhatsAppHref(waMsg);
      const mediaMarkup = item.foto
        ? `<img src="${escapeHtml(item.foto)}" alt="Tampilan ${escapeHtml(item.nama)}" width="720" height="450" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-fallback-name="${escapeHtml(item.nama)}" data-fallback-cat="${escapeHtml(item.kategori)}" />`
        : createPlaceholderMarkup(item);

      const primaryAction = item.link
        ? `<a class="btn btn-ink" href="${escapeHtml(item.link)}" target="_blank" rel="noopener noreferrer">Buka Demo <span aria-hidden="true">↗</span></a>`
        : `<button type="button" class="btn btn-ink" data-action="modal" data-index="${originalIndex}">Lihat Detail</button>`;

      return `
        <article class="editorial-item ${isFlipped ? "is-flipped" : ""}">
          <div class="editorial-media">
            <button type="button" class="editorial-media-btn" data-action="modal" data-index="${originalIndex}" aria-label="Lihat detail ${escapeHtml(item.nama)}">
              ${mediaMarkup}
            </button>
          </div>
          <div class="editorial-body">
            <div class="stage-meta-top">
              <span class="stage-index">${escapeHtml(formatIndex(originalIndex))}</span>
              <span>${escapeHtml(item.kategori)}</span>
              ${item.tersedia ? `<span class="stage-status">${escapeHtml(item.tersedia)}</span>` : ""}
            </div>
            <h3 class="editorial-title">${escapeHtml(item.nama)}</h3>
            <p class="editorial-desc">${escapeHtml(item.deskripsi)}</p>
            ${createSpecsMarkup(item)}
            <div class="stage-actions">
              ${primaryAction}
              <a class="btn btn-outline" href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer" data-wa-message="${escapeHtml(waMsg)}">Tanya Model Ini</a>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  attachImageFallbacks(dom.catalogList);
}

function renderCatalog() {
  if (!dom.catalogList || !dom.catalogShell) return;
  dom.catalogShell.setAttribute("data-view", state.viewMode);

  if (dom.viewSwitch) {
    dom.viewSwitch.querySelectorAll("[data-view]").forEach((btn) => {
      const isActive = btn.getAttribute("data-view") === state.viewMode;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });
  }

  const filtered = getFilteredItems();

  if (filtered.length === 0) {
    dom.catalogList.innerHTML = `
      <div class="empty-state">
        <h3>Belum ketemu yang cocok.</h3>
        <p>Coba kata kunci lain atau kembalikan pilihan kategori.</p>
        <button type="button" class="btn btn-primary" data-action="reset-filters">Reset pencarian</button>
      </div>
    `;
    if (dom.previewStage) dom.previewStage.innerHTML = "";
    return;
  }

  if (!filtered.some((entry) => entry.originalIndex === state.selectedIndex)) {
    state.selectedIndex = filtered[0].originalIndex;
  }

  if (state.viewMode === "editorial") {
    renderEditorialView(filtered);
  } else {
    renderLedgerView(filtered);
  }
}

function updateSelectedRowHighlight() {
  if (!dom.catalogList) return;
  dom.catalogList.querySelectorAll(".ledger-item").forEach((row) => {
    const idx = Number(row.getAttribute("data-row-index"));
    const isSelected = idx === state.selectedIndex;
    row.classList.toggle("is-selected", isSelected);
    const btn = row.querySelector(".ledger-trigger");
    if (btn) btn.setAttribute("aria-current", isSelected ? "true" : "false");
  });
}

function wait(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

async function fetchCsvWithRetry(bustCache) {
  const baseUrl = sanitizeUrl(CONFIG.URL_SHEETS_CSV);
  if (!baseUrl) throw new Error("URL Sheets tidak valid.");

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

  throw lastError || new Error("Gagal mengambil data CSV.");
}

async function loadCatalog(options = {}) {
  if (state.isLoading) return;
  state.isLoading = true;

  if (dom.btnReload) {
    dom.btnReload.disabled = true;
    dom.btnReload.textContent = "Memuat…";
  }
  if (dom.syncStatus) dom.syncStatus.textContent = "Mengambil data dari Google Sheets…";
  if (dom.heroStatus) dom.heroStatus.textContent = "Menyambungkan ke Google Sheets…";
  if (dom.heroJumpFirst) dom.heroJumpFirst.hidden = true;
  renderInlineSkeletons();

  try {
    const csvText = await fetchCsvWithRetry(Boolean(options.bustCache));
    const parsedItems = csvRowsToItems(parseCsv(csvText));
    if (parsedItems.length === 0) throw new Error("Data Sheets kosong.");

    state.items = parsedItems;
    state.isFallback = false;
    if (dom.syncStatus) dom.syncStatus.textContent = `${parsedItems.length} item dimuat dari Google Sheets.`;
    if (dom.heroStatus) dom.heroStatus.textContent = `${parsedItems.length} contoh aktif terbaca langsung dari Sheets.`;
  } catch {
    state.items = FALLBACK_ITEMS.map((item) => ({ ...item }));
    state.isFallback = true;
    if (dom.syncStatus) dom.syncStatus.textContent = "Data contoh (Sheets belum dapat diakses).";
    if (dom.heroStatus) dom.heroStatus.textContent = "Menampilkan data contoh sementara.";
  } finally {
    state.isLoading = false;
    if (dom.btnReload) {
      dom.btnReload.disabled = false;
      dom.btnReload.textContent = "Muat ulang";
    }
  }

  state.selectedIndex = 0;
  if (dom.heroJumpFirst && state.items.length > 0) {
    dom.heroJumpFirst.hidden = false;
  }
  renderCategoryFilters();
  renderCatalog();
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
    ? `<img src="${escapeHtml(item.foto)}" alt="Tampilan ${escapeHtml(item.nama)}" width="660" height="412" decoding="async" referrerpolicy="no-referrer" data-fallback-name="${escapeHtml(item.nama)}" data-fallback-cat="${escapeHtml(item.kategori)}" />`
    : createPlaceholderMarkup(item);
  attachImageFallbacks(dom.modalMedia);

  dom.modalMeta.innerHTML = createSpecsMarkup(item).replace(/^<dl class="spec-grid">|<\/dl>$/g, "");
  dom.modalMeta.hidden = !dom.modalMeta.innerHTML;

  const waMsg = buildItemWhatsAppMessage(item);
  const waHref = buildWhatsAppHref(waMsg);
  const demoBtn = item.link
    ? `<a class="btn btn-ink" href="${escapeHtml(item.link)}" target="_blank" rel="noopener noreferrer">Buka Demo <span aria-hidden="true">↗</span></a>`
    : "";

  dom.modalActions.innerHTML = `
    ${demoBtn}
    <a class="btn btn-primary" href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer" data-wa-message="${escapeHtml(waMsg)}">Tanya Model Ini</a>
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
    dom.calcOutput.innerHTML = `<p class="calc-error">Isi perkiraan untung bersih lebih dari Rp 0.</p>`;
    return;
  }

  const ordersYear = Math.ceil(packagePrice / profit);
  const perMonth = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(ordersYear / 12);
  const yearText = new Intl.NumberFormat("id-ID").format(ordersYear);

  dom.calcOutput.innerHTML = `Butuh <strong>${escapeHtml(yearText)} order</strong> setahun untuk menutup ${escapeHtml(formatRupiah(packagePrice))} — rata-rata sekitar <strong>${escapeHtml(perMonth)} order per bulan</strong>.`;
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
      if (window.innerWidth > 760 || !dom.navPanel.classList.contains("is-open")) return;
      if (!event.target.closest("#site-header")) setMenuOpen(false);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 760) setMenuOpen(false);
    });
  }

  if (dom.heroJumpFirst) {
    dom.heroJumpFirst.addEventListener("click", () => {
      if (state.items.length === 0) return;
      openDetailModal(0, dom.heroJumpFirst);
    });
  }

  if (dom.btnReload) {
    dom.btnReload.addEventListener("click", () => loadCatalog({ bustCache: true }));
  }

  if (dom.viewSwitch) {
    dom.viewSwitch.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-view]");
      if (!btn) return;
      const nextView = btn.getAttribute("data-view");
      if (nextView === "ledger" || nextView === "editorial") {
        state.viewMode = nextView;
        renderCatalog();
      }
    });
  }

  if (dom.categoryFilters) {
    dom.categoryFilters.addEventListener("click", (event) => {
      const tab = event.target.closest("[data-category]");
      if (!tab) return;
      state.activeCategory = tab.getAttribute("data-category") || "all";
      renderCategoryFilters();
      renderCatalog();
    });
  }

  if (dom.searchInput) {
    dom.searchInput.addEventListener("input", () => {
      state.searchQuery = dom.searchInput.value;
      renderCatalog();
    });
  }

  if (dom.catalogList) {
    dom.catalogList.addEventListener("click", (event) => {
      if (event.target.closest('[data-action="reset-filters"]')) {
        state.activeCategory = "all";
        state.searchQuery = "";
        if (dom.searchInput) dom.searchInput.value = "";
        renderCategoryFilters();
        renderCatalog();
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
          renderPreviewStage(getFilteredItems());
        }
      }
    });
  }

  if (dom.previewStage) {
    dom.previewStage.addEventListener("click", (event) => {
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
  loadCatalog({ bustCache: false });
});
