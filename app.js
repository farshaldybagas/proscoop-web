/* ==========================================================================
   Proscoop Interactive MVP Prototype Logic
   ========================================================================== */

// Nomor WhatsApp Business Proscoop (format internasional tanpa + atau 0)
const WA_NUMBER = '6281298341644';
const BATCH_QUOTA = 50;

const PRODUCTS = {
  'choco-banana': {
    id: 'choco-banana',
    name: 'Tempe Choco-Banana',
    shortName: 'Tempe Choco-Banana (100 ml)',
    price: 15000,
    cups: 1,
    tone: 'gold',
    image: 'assets/varian-choco-banana.png',
    badge: 'Varian 1 • Fokus MVP',
    protein: '~10–12 g*',
    volume: '100 ml',
    lactose: 'Bebas susu sapi',
    storage: 'Beku -18°C',
    summary:
      'Varian utama Proscoop untuk validasi MVP. Tempe lokal dikukus hingga matang lalu dihaluskan bersama pisang matang dan bubuk kakao murni agar aroma kedelai/ragi (langu) tersamarkan dengan rasa cokelat-pisang yang lembut.',
    ingredients: 'Tempe kukus lokal (kandungan protein bahan ~18–20 g/100 g), pisang matang, bubuk kakao murni, susu kedelai, pemanis alami secukupnya.',
    note: 'Foto produk menggunakan visual ilustrasi awal dari Pitch Deck Canva. Kadar protein resmi menunggu hasil uji laboratorium pangan.'
  },
  'kedelai-matcha': {
    id: 'kedelai-matcha',
    name: 'Susu Kedelai Matcha',
    shortName: 'Susu Kedelai Matcha (100 ml)',
    price: 15000,
    cups: 1,
    tone: 'gold',
    image: 'assets/varian-matcha.png',
    badge: 'Varian 2 • Bebas Laktosa',
    protein: '~10–12 g*',
    volume: '100 ml',
    lactose: '100% Bebas Laktosa',
    storage: 'Beku -18°C',
    summary:
      'Menggunakan susu kedelai sebagai pengganti susu sapi sehingga aman untuk pengidap intoleransi laktosa dan pelaku pola makan plant-based. Dipadukan bubuk matcha dengan manis ringan.',
    ingredients: 'Susu kedelai lokal murni, bubuk teh hijau matcha, pengemulsi nabati, pemanis alami secukupnya.',
    note: 'Foto produk menggunakan visual ilustrasi awal dari Pitch Deck Canva. Kadar protein resmi menunggu hasil uji laboratorium pangan.'
  },
  'bundle-3': {
    id: 'bundle-3',
    name: 'Paket Bundling Coba (3 Cup)',
    shortName: 'Bundling 3 Cup (Mix)',
    price: 42000,
    cups: 3,
    tone: 'dark'
  },
  'sub-5': {
    id: 'sub-5',
    name: 'Langganan Mingguan (5 Cup)',
    shortName: 'Langganan 5 Cup / Minggu',
    price: 69000,
    cups: 5,
    tone: 'dark'
  }
};

const PERSONAS = {
  rizky: {
    problem: 'Ngegym 4× seminggu tapi uang saku terbatas untuk beli whey rutin, dan cepat bosan makan dada ayam rebus.',
    answer: '<em>Tempe Choco-Banana</em> — protein lokal terjangkau Rp15.000/cup yang enak disantap habis latihan.'
  },
  dinda: {
    problem: 'Karyawan sibuk, jarang sempat masak sehingga protein sering terlewat, dan perut bermasalah jika minum susu sapi.',
    answer: '<em>Susu Kedelai Matcha</em> — camilan manis tinggi protein yang sepenuhnya bebas laktosa dan praktis.'
  }
};

const LABELS = {
  choco: {
    name: 'TEMPE CHOCO-BANANA',
    protein: 'Est. Protein: ~10–12 g / cup*',
    ing: '<strong>Komposisi:</strong> Tempe kukus lokal, pisang matang, bubuk kakao murni, susu kedelai, pemanis alami.'
  },
  matcha: {
    name: 'SUSU KEDELAI MATCHA (BEBAS LAKTOSA)',
    protein: 'Est. Protein: ~10–12 g / cup* • Plant-Based',
    ing: '<strong>Komposisi:</strong> Susu kedelai lokal murni, bubuk teh hijau matcha, pengemulsi nabati, pemanis alami.'
  }
};

const DEFAULT_IDEAS = [
  { id: 'peanut', name: 'Tempe Selai Kacang (Peanut Butter)', base: 'Tempe', votes: 0, voted: false },
  { id: 'coffee', name: 'Kedelai Kopi Susu Lokal', base: 'Susu Kedelai', votes: 0, voted: false },
  { id: 'salted-caramel', name: 'Dada Ayam Salted Caramel', base: 'Dada Ayam (Fase 2)', votes: 0, voted: false },
  { id: 'cheese', name: 'Dada Ayam Keju Manis-Gurih', base: 'Dada Ayam (Fase 2)', votes: 0, voted: false }
];

// ==========================================================================
// State Helpers (localStorage)
// ==========================================================================
const loadJSON = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const saveJSON = (key, val) => {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore storage quota errors
  }
};

let cart = loadJSON('proscoop_cart', {});
let feedbackLogs = loadJSON('proscoop_feedback', []);
let stamps = Number(loadJSON('proscoop_stamps', 0)) || 0;
let flavorIdeas = loadJSON('proscoop_ideas', DEFAULT_IDEAS);
let waitlistJoined = Boolean(loadJSON('proscoop_waitlist_chicken', false));

const formatIDR = (num) => 'Rp' + num.toLocaleString('id-ID');

// Toast helper
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 2400);
}

// ==========================================================================
// Cart & Quantity Controls
// ==========================================================================
function getCartTotals() {
  let items = 0;
  let cups = 0;
  let total = 0;
  for (const [id, qty] of Object.entries(cart)) {
    if (qty > 0 && PRODUCTS[id]) {
      items += qty;
      cups += qty * PRODUCTS[id].cups;
      total += qty * PRODUCTS[id].price;
    }
  }
  return { items, cups, total };
}

function updateQty(id, delta) {
  const next = (cart[id] || 0) + delta;
  if (next <= 0) {
    delete cart[id];
  } else {
    cart[id] = next;
  }
  saveJSON('proscoop_cart', cart);
  renderQtySlots();
  renderCartDrawer();
  if (delta > 0 && PRODUCTS[id]) {
    showToast(`${PRODUCTS[id].name} ditambahkan ke keranjang`);
  }
}

function renderQtySlots() {
  document.querySelectorAll('.qty-slot').forEach((slot) => {
    const id = slot.dataset.productId;
    const prod = PRODUCTS[id];
    const qty = cart[id] || 0;
    const isDark = prod.tone === 'dark';

    if (qty === 0) {
      slot.innerHTML = `<button type="button" class="${isDark ? 'btn-add-dark' : 'btn-add-gold'}" data-add="${id}">+ Tambah</button>`;
    } else {
      slot.innerHTML = `
        <div class="stepper ${isDark ? 'stepper-dark' : ''}">
          <button type="button" data-dec="${id}" aria-label="Kurangi ${prod.name}">−</button>
          <span>${qty}</span>
          <button type="button" data-inc="${id}" aria-label="Tambah ${prod.name}">+</button>
        </div>
      `;
    }
  });

  const { items, cups } = getCartTotals();
  const hBadge = document.getElementById('headerCartCount');
  const mBadge = document.getElementById('mobileCartCount');
  [hBadge, mBadge].forEach((b) => {
    b.textContent = String(items);
    b.hidden = items === 0;
  });

  const remaining = Math.max(0, BATCH_QUOTA - cups);
  const qEl = document.getElementById('heroQuotaText');
  qEl.innerHTML = cups > 0
    ? `${remaining} / ${BATCH_QUOTA} cup <small>${cups} di keranjangmu</small>`
    : `${BATCH_QUOTA} cup <small>per batch</small>`;
}

function buildWaMessage() {
  const name = document.getElementById('custName').value.trim() || '[Nama Pemesan]';
  const method = document.getElementById('deliveryMethod').value;
  const batch = document.getElementById('batchSlot').value;
  const notes = document.getElementById('custNotes').value.trim();

  const lines = [];
  for (const [id, qty] of Object.entries(cart)) {
    if (qty > 0 && PRODUCTS[id]) {
      const p = PRODUCTS[id];
      lines.push(`- ${qty}x ${p.shortName} = ${formatIDR(p.price * qty)}`);
    }
  }
  const { cups, total } = getCartTotals();

  return [
    'Halo Tim Proscoop! Saya mau Pre-Order:',
    '',
    ...lines,
    '',
    `Total: ${formatIDR(total)} (${cups} cup 100 ml)`,
    `Nama: ${name}`,
    `Metode: ${method}`,
    `Jadwal: ${batch}`,
    notes ? `Catatan: ${notes}` : 'Catatan: -'
  ].join('\n');
}

function renderCartDrawer() {
  const list = document.getElementById('cartItemsList');
  const form = document.getElementById('checkoutForm');
  const footer = document.getElementById('cartFooter');
  const entries = Object.entries(cart).filter(([id, qty]) => qty > 0 && PRODUCTS[id]);

  if (entries.length === 0) {
    list.innerHTML = `
      <li class="empty-note">
        Keranjang pre-order masih kosong.<br/>Pilih varian Tempe Choco-Banana atau Susu Kedelai Matcha dulu.
      </li>
    `;
    form.hidden = true;
    footer.hidden = true;
    return;
  }

  list.innerHTML = entries
    .map(([id, qty]) => {
      const p = PRODUCTS[id];
      return `
        <li class="cart-row">
          <div>
            <strong>${p.name}</strong>
            <small>${formatIDR(p.price)} × ${qty} = ${formatIDR(p.price * qty)}</small>
          </div>
          <div class="stepper stepper-dark">
            <button type="button" data-dec="${id}" aria-label="Kurangi ${p.name}">−</button>
            <span>${qty}</span>
            <button type="button" data-inc="${id}" aria-label="Tambah ${p.name}">+</button>
          </div>
        </li>
      `;
    })
    .join('');

  const { cups, total } = getCartTotals();
  document.getElementById('cartTotalPrice').textContent = formatIDR(total);
  document.getElementById('totalCupsMeta').textContent = `${cups} cup 100 ml • tanpa komisi platform`;
  document.getElementById('waPreviewText').textContent = buildWaMessage();

  form.hidden = false;
  footer.hidden = false;
}

// ==========================================================================
// Product Detail Modal
// ==========================================================================
function openProductDetail(id) {
  const p = PRODUCTS[id];
  if (!p) return;
  const container = document.getElementById('detailContent');
  container.innerHTML = `
    <img class="detail-img" src="${p.image}" alt="Cup Proscoop ${p.name}" />
    <div>
      <span class="pack-tag">${p.badge}</span>
      <h3 id="detailTitle" style="font-size:1.6rem;margin:10px 0 8px;">${p.name}</h3>
      <p style="margin:0 0 10px;font-size:0.93rem;color:var(--cocoa-muted);">${p.summary}</p>
      <div class="detail-specs">
        <div class="spec-chip"><span>Estimasi protein</span><strong>${p.protein}</strong></div>
        <div class="spec-chip"><span>Ukuran saji</span><strong>${p.volume}</strong></div>
        <div class="spec-chip"><span>Status laktosa</span><strong>${p.lactose}</strong></div>
        <div class="spec-chip"><span>Penyimpanan</span><strong>${p.storage}</strong></div>
      </div>
      <p style="font-size:0.86rem;margin:0 0 10px;"><strong>Komposisi:</strong> ${p.ingredients}</p>
      <p style="font-size:0.78rem;color:var(--cocoa-muted);margin:0 0 16px;"><em>${p.note}</em></p>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
        <strong style="font-family:var(--font-display);font-size:1.45rem;">${formatIDR(p.price)}</strong>
        <button type="button" class="btn btn-gold" data-modal-add="${p.id}">Tambah ke Keranjang</button>
      </div>
    </div>
  `;
  document.getElementById('detailModal').hidden = false;
}

// ==========================================================================
// Filter Bar
// ==========================================================================
function setupFilters() {
  const chips = document.querySelectorAll('.filter-bar .filter-chip');
  const cards = document.querySelectorAll('[data-category]');
  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chips.forEach((c) => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      const filter = chip.dataset.filter;
      cards.forEach((card) => {
        const cats = card.dataset.category.split(' ');
        card.hidden = filter !== 'all' && !cats.includes(filter);
      });
    });
  });
}

// ==========================================================================
// Persona Switcher
// ==========================================================================
function setupPersonas() {
  const btns = document.querySelectorAll('.persona-btn');
  const box = document.getElementById('personaBox');
  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      btns.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      const data = PERSONAS[btn.dataset.persona];
      box.innerHTML = `
        <p class="persona-problem"><strong>Tantangan:</strong> ${data.problem}</p>
        <p class="persona-answer"><strong>Rekomendasi Proscoop:</strong> ${data.answer}</p>
      `;
    });
  });
}

// ==========================================================================
// Waitlist Fase 2 (Dada Ayam)
// ==========================================================================
function renderWaitlist() {
  const btn = document.getElementById('joinWaitlistBtn');
  const txt = document.getElementById('waitlistCountText');
  if (waitlistJoined) {
    btn.textContent = 'Minat Tercatat ✓';
    btn.classList.add('is-joined');
    txt.textContent = 'Kamu masuk daftar info Fase 2';
  } else {
    btn.textContent = 'Tandai Minat';
    btn.classList.remove('is-joined');
    txt.textContent = 'Belum dibuka PO';
  }
}

// ==========================================================================
// QR Hub Tabs
// ==========================================================================
function switchHubTab(tabName) {
  document.querySelectorAll('.hub-tab').forEach((t) => {
    const active = t.dataset.tab === tabName;
    t.classList.toggle('is-active', active);
    t.setAttribute('aria-selected', String(active));
  });
  document.querySelectorAll('.hub-panel').forEach((p) => {
    const active = p.id === `panel-${tabName}`;
    p.hidden = !active;
    p.classList.toggle('is-active', active);
  });
}

// ==========================================================================
// Blind Taste Feedback Form & CSV Export
// ==========================================================================
function renderFeedbackLogs() {
  const list = document.getElementById('feedbackList');
  const countEl = document.getElementById('kpiCount');
  const avgEl = document.getElementById('kpiAvg');
  const maskedEl = document.getElementById('kpiMasked');
  const clearBtn = document.getElementById('clearFeedbackBtn');

  const n = feedbackLogs.length;
  countEl.textContent = String(n);
  clearBtn.hidden = n === 0;

  if (n === 0) {
    avgEl.textContent = '—';
    maskedEl.textContent = '—';
    list.innerHTML = `<li class="empty-note">Belum ada feedback di browser ini. Coba isi form di samping saat tes ke teman atau dosen.</li>`;
    return;
  }

  const avg = feedbackLogs.reduce((acc, r) => acc + Number(r.score), 0) / n;
  const maskedYes = feedbackLogs.filter((r) => r.masked === 'Ya').length;
  avgEl.textContent = `${avg.toFixed(1)}/5`;
  maskedEl.textContent = `${Math.round((maskedYes / n) * 100)}%`;

  list.innerHTML = feedbackLogs
    .slice()
    .reverse()
    .map(
      (r) => `
      <li class="feedback-item">
        <div class="feedback-item-top">
          <span>${escapeHTML(r.respondent)}</span>
          <span>Skor ${r.score}/5</span>
        </div>
        <div class="feedback-item-meta">${escapeHTML(r.variant)} • Aroma tersamar: ${escapeHTML(r.masked)} • Harga: ${escapeHTML(r.priceFair)}</div>
        ${r.notes ? `<div>${escapeHTML(r.notes)}</div>` : ''}
      </li>
    `
    )
    .join('');
}

function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[m]));
}

function exportFeedbackCSV() {
  if (feedbackLogs.length === 0) {
    showToast('Belum ada data feedback untuk diekspor');
    return;
  }
  const header = ['Waktu', 'Responden', 'Varian', 'Skor', 'Aroma Tempe Tersamarkan', 'Kelayakan Harga', 'Catatan'];
  const rows = feedbackLogs.map((r) =>
    [r.time, r.respondent, r.variant, r.score, r.masked, r.priceFair, r.notes || '']
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(',')
  );
  const csv = [header.join(','), ...rows].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'rekap-blind-taste-proscoop.csv';
  a.click();
  URL.revokeObjectURL(url);
  showToast('CSV rekap uji rasa berhasil diunduh');
}

// ==========================================================================
// Loyalty Card Stamps
// ==========================================================================
const STAMP_LOGO_SVG = `
  <svg class="stamp-logo" viewBox="0 0 36 36" fill="none" aria-label="Stempel Proscoop">
    <circle cx="18" cy="13.5" r="8.8" fill="#FAF6EE" stroke="#3F2312" stroke-width="1.9"/>
    <path d="M12.2 12.8c.4-3.1 2.9-5.4 6.1-5.4 1.3 0 2.5.4 3.5 1.1" stroke="#D99B16" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M8.2 17.6h19.6l-2.4 10.6a3.3 3.3 0 0 1-3.2 2.6h-8.4a3.3 3.3 0 0 1-3.2-2.6L8.2 17.6Z" fill="#3F2312" stroke="#3F2312" stroke-width="1.5" stroke-linejoin="round"/>
    <rect x="6.5" y="15.2" width="23" height="3.2" rx="1.6" fill="#FAF6EE" stroke="#3F2312" stroke-width="1.7"/>
    <circle cx="18" cy="24" r="2.2" fill="#FDC641"/>
  </svg>
`;

function renderStamps() {
  const row = document.getElementById('stampsRow');
  const label = document.getElementById('stampCountLabel');
  const claimBtn = document.getElementById('claimRewardBtn');

  label.textContent = `${stamps} / 5 stempel`;
  claimBtn.disabled = stamps < 5;

  row.innerHTML = Array.from({ length: 5 }, (_, i) => {
    const filled = i < stamps;
    return `<div class="stamp-slot ${filled ? 'is-filled' : ''}" title="${filled ? 'Stempel Proscoop terkumpul' : 'Slot stempel ' + (i + 1)}">${filled ? STAMP_LOGO_SVG : i + 1}</div>`;
  }).join('');
}

// ==========================================================================
// Flavor Idea Voting
// ==========================================================================
function renderIdeas() {
  const list = document.getElementById('ideaVoteList');
  list.innerHTML = flavorIdeas
    .map(
      (idea) => `
      <li class="idea-row">
        <div>
          <strong>${escapeHTML(idea.name)}</strong>
          <small>Basis: ${escapeHTML(idea.base)}</small>
        </div>
        <button type="button" class="vote-btn ${idea.voted ? 'is-voted' : ''}" data-vote="${idea.id}">
          ${idea.voted ? 'Divote ✓' : 'Vote'} (${idea.votes})
        </button>
      </li>
    `
    )
    .join('');
}

// ==========================================================================
// Bootstrapping Events
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
  renderQtySlots();
  renderCartDrawer();
  renderWaitlist();
  renderFeedbackLogs();
  renderStamps();
  renderIdeas();
  setupFilters();
  setupPersonas();

  // Delegated click handlers for qty buttons, product detail, votes, modal close
  document.addEventListener('click', (e) => {
    const addBtn = e.target.closest('[data-add]');
    if (addBtn) return updateQty(addBtn.dataset.add, 1);

    const incBtn = e.target.closest('[data-inc]');
    if (incBtn) return updateQty(incBtn.dataset.inc, 1);

    const decBtn = e.target.closest('[data-dec]');
    if (decBtn) return updateQty(decBtn.dataset.dec, -1);

    const modalAdd = e.target.closest('[data-modal-add]');
    if (modalAdd) {
      updateQty(modalAdd.dataset.modalAdd, 1);
      document.getElementById('detailModal').hidden = true;
      return;
    }

    const detailBtn = e.target.closest('[data-product-detail]');
    if (detailBtn) return openProductDetail(detailBtn.dataset.productDetail);

    const closeModal = e.target.closest('[data-close-modal]');
    if (closeModal) {
      document.getElementById(closeModal.dataset.closeModal).hidden = true;
      return;
    }

    const switchLink = e.target.closest('[data-switch-tab]');
    if (switchLink) {
      switchHubTab(switchLink.dataset.switchTab);
    }

    const voteBtn = e.target.closest('[data-vote]');
    if (voteBtn) {
      const id = voteBtn.dataset.vote;
      flavorIdeas = flavorIdeas.map((item) => {
        if (item.id !== id) return item;
        const voted = !item.voted;
        return { ...item, voted, votes: Math.max(0, item.votes + (voted ? 1 : -1)) };
      });
      saveJSON('proscoop_ideas', flavorIdeas);
      renderIdeas();
    }
  });

  // Hub tabs
  document.querySelectorAll('.hub-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchHubTab(btn.dataset.tab));
  });

  // Rating picker
  document.querySelectorAll('.rate-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.rate-btn').forEach((b) => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
      document.getElementById('scoreInput').value = btn.dataset.score;
    });
  });

  // Feedback submit
  document.getElementById('feedbackForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const respondent = String(fd.get('respondent') || '').trim();
    if (!respondent) {
      showToast('Isi nama atau inisial responden terlebih dahulu');
      return;
    }
    const entry = {
      time: new Date().toLocaleString('id-ID'),
      respondent,
      variant: String(fd.get('variant')),
      score: Number(fd.get('score') || 4),
      masked: String(fd.get('masked') || 'Ya'),
      priceFair: String(fd.get('priceFair') || 'Wajar'),
      notes: String(fd.get('notes') || '').trim()
    };
    feedbackLogs.push(entry);
    saveJSON('proscoop_feedback', feedbackLogs);
    renderFeedbackLogs();
    e.target.reset();
    document.getElementById('scoreInput').value = '4';
    document.querySelectorAll('.rate-btn').forEach((b) => b.classList.toggle('is-selected', b.dataset.score === '4'));
    document.getElementById('feedbackStatus').textContent = 'Feedback tersimpan!';
    showToast('Terima kasih! Feedback uji rasa tercatat');
    setTimeout(() => {
      document.getElementById('feedbackStatus').textContent = '';
    }, 3000);
  });

  document.getElementById('exportCsvBtn').addEventListener('click', exportFeedbackCSV);
  document.getElementById('clearFeedbackBtn').addEventListener('click', () => {
    feedbackLogs = [];
    saveJSON('proscoop_feedback', feedbackLogs);
    renderFeedbackLogs();
    showToast('Data simulasi uji rasa direset');
  });

  // Loyalty controls
  document.getElementById('addStampBtn').addEventListener('click', () => {
    if (stamps >= 5) {
      showToast('Stempel sudah penuh! Silakan klaim 1 cup gratis');
      return;
    }
    stamps += 1;
    saveJSON('proscoop_stamps', stamps);
    renderStamps();
    showToast(`Stempel bertambah (${stamps}/5)`);
  });

  document.getElementById('resetStampBtn').addEventListener('click', () => {
    stamps = 0;
    saveJSON('proscoop_stamps', stamps);
    renderStamps();
  });

  document.getElementById('claimRewardBtn').addEventListener('click', () => {
    const msg = 'Halo Tim Proscoop! Kartu loyalitas saya sudah 5/5 stempel. Saya ingin klaim 1 cup gratis (Tempe Choco-Banana / Susu Kedelai Matcha).';
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });

  // New flavor idea
  document.getElementById('ideaForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const ideaName = String(fd.get('ideaName') || '').trim();
    const ideaBase = String(fd.get('ideaBase') || 'Tempe');
    if (!ideaName) return;
    flavorIdeas.unshift({
      id: 'idea-' + Date.now(),
      name: ideaName,
      base: ideaBase,
      votes: 1,
      voted: true
    });
    saveJSON('proscoop_ideas', flavorIdeas);
    renderIdeas();
    e.target.reset();
    showToast('Usulan varian baru ditambahkan!');
  });

  // Waitlist toggle
  document.getElementById('joinWaitlistBtn').addEventListener('click', () => {
    waitlistJoined = !waitlistJoined;
    saveJSON('proscoop_waitlist_chicken', waitlistJoined);
    renderWaitlist();
    showToast(waitlistJoined ? 'Minat varian Dada Ayam (Fase 2) dicatat' : 'Tanda minat dibatalkan');
  });

  // Cup Sticker Label Modal
  const labelModal = document.getElementById('labelModal');
  document.getElementById('openLabelBtn').addEventListener('click', () => {
    labelModal.hidden = false;
  });

  document.querySelectorAll('[data-label-variant]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-label-variant]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const d = LABELS[btn.dataset.labelVariant];
      document.getElementById('stickerVariantName').textContent = d.name;
      document.getElementById('stickerProteinText').textContent = d.protein;
      document.getElementById('stickerIng').innerHTML = d.ing;
    });
  });

  document.getElementById('printLabelBtn').addEventListener('click', () => window.print());

  // Cart drawer open/close
  const cartDrawer = document.getElementById('cartDrawer');
  const openCart = () => {
    renderCartDrawer();
    cartDrawer.hidden = false;
  };
  document.getElementById('openCartBtn').addEventListener('click', openCart);
  document.getElementById('mobileCartBtn').addEventListener('click', openCart);
  document.getElementById('closeCartBtn').addEventListener('click', () => {
    cartDrawer.hidden = true;
  });

  // Close backdrops on outside click or Escape
  [cartDrawer, document.getElementById('detailModal'), labelModal].forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.hidden = true;
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      cartDrawer.hidden = true;
      document.getElementById('detailModal').hidden = true;
      labelModal.hidden = true;
    }
  });

  // Live update WA preview
  ['custName', 'deliveryMethod', 'batchSlot', 'custNotes'].forEach((id) => {
    document.getElementById(id).addEventListener('input', () => {
      document.getElementById('waPreviewText').textContent = buildWaMessage();
    });
  });

  // Send WA & Copy WA
  document.getElementById('sendWaBtn').addEventListener('click', () => {
    const nameInput = document.getElementById('custName');
    if (!nameInput.value.trim()) {
      nameInput.focus();
      showToast('Isi nama pemesan dulu sebelum kirim ke WhatsApp');
      return;
    }
    const msg = buildWaMessage();
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    showToast('Membuka WhatsApp dengan format order otomatis');
  });

  document.getElementById('copyWaBtn').addEventListener('click', async () => {
    const msg = buildWaMessage();
    try {
      await navigator.clipboard.writeText(msg);
      showToast('Format pesan pre-order disalin!');
    } catch {
      showToast('Gagal menyalin otomatis — buka pratinjau pesan untuk salin manual');
    }
  });
});
