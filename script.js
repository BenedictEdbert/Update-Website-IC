// ─── HERO NETWORK CONSTELLATION ANIMATION ───
const heroCanvas = document.getElementById('hero-canvas');
if (heroCanvas) {
  const hCtx = heroCanvas.getContext('2d');
  let hW, hH;
  let mouse = { x: -1000, y: -1000, radius: 150 };

  window.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  window.addEventListener('mouseleave', () => { mouse.x = -1000; mouse.y = -1000; });

  let particles = [];

  function initMatrix() {
    hW = heroCanvas.width = window.innerWidth;
    hH = heroCanvas.height = window.innerHeight;

    // Perubahan: Mengurangi particle untuk Mobile
    const density = window.innerWidth < 480 ? 22000 : 10000;
    const particleCount = Math.floor((hW * hH) / density);
    particles = [];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * hW,
        y: Math.random() * hH,
        vx: (Math.random() - 0.5) * 1.2,
        vy: (Math.random() - 0.5) * 1.2,
        radius: Math.random() * 2 + 1.5
      });
    }
  }

  initMatrix();

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(initMatrix, 200);
  });

  // Perubahan: Membuat video lebih ringan
  const featuredVideo = document.getElementById('featured-video');
  const mobileMQ = window.matchMedia('(max-width: 480px)');

  function animateHero() {
    if (document.hidden || (mobileMQ.matches && featuredVideo && !featuredVideo.paused)) {
      requestAnimationFrame(animateHero);
      return;
    }

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    hCtx.clearRect(0, 0, hW, hH);
    hCtx.lineWidth = 1;

    for (let i = 0; i < particles.length; i++) {
      let p = particles[i];

      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > hW) p.vx *= -1;
      if (p.y < 0 || p.y > hH) p.vy *= -1;

      hCtx.beginPath();
      hCtx.arc(p.x, p.y, p.radius * 1.5, 0, Math.PI * 2);
      hCtx.fillStyle = isDark ? 'rgba(59, 130, 246, 0.8)' : 'rgba(59, 130, 246, 0.6)'; // Blue 500
      hCtx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        let p2 = particles[j];
        let dx = p.x - p2.x;
        let dy = p.y - p2.y;
        let dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 130) {
          hCtx.beginPath();
          hCtx.moveTo(p.x, p.y);
          hCtx.lineTo(p2.x, p2.y);
          let opacity = 1 - (dist / 130);
          hCtx.lineWidth = 1.5;
          hCtx.strokeStyle = isDark ? `rgba(59, 130, 246, ${opacity * 0.5})` : `rgba(59, 130, 246, ${opacity * 0.35})`;
          hCtx.stroke();
        }
      }

      let mdx = mouse.x - p.x;
      let mdy = mouse.y - p.y;
      let mDist = Math.sqrt(mdx * mdx + mdy * mdy);
      if (mDist < mouse.radius) {
        hCtx.beginPath();
        hCtx.moveTo(p.x, p.y);
        hCtx.lineTo(mouse.x, mouse.y);
        let mOpacity = 1 - (mDist / mouse.radius);
        hCtx.lineWidth = 2;
        hCtx.strokeStyle = isDark ? `rgba(244, 63, 94, ${mOpacity * 0.8})` : `rgba(244, 63, 94, ${mOpacity * 0.6})`; // Rose 500
        hCtx.stroke();
      }
    }

    requestAnimationFrame(animateHero);
  }

  animateHero();
}

// ─── SCROLL REVEAL ───
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// ─── HAMBURGER MENU ───
(function () {
  const btn = document.getElementById('hamburger');
  const menu = document.getElementById('mobileMenu');
  // Perubahan: Membuat agar halaman utama di background tidak bisa di scroll ketika dalam mobile menu
  function toggleMenu(force) {
    const open = force !== undefined ? force : !btn.classList.contains('open');
    btn.classList.toggle('open', open);
    menu.classList.toggle('open', open);
    document.documentElement.classList.toggle('menu-open', open);
  }
  btn.addEventListener('click', () => toggleMenu());
  document.querySelectorAll('.mobile-nav-link').forEach(a => {
    a.addEventListener('click', () => toggleMenu(false));
  });
})();

// ─── DIVISI CAROUSEL (INFINITE LOOP) ───
// Perubahan: dijadikan fungsi supaya bisa dipakai untuk tiap periode (25/26 dan 26/27)
const divisiCarousels = {};

function initDivisiCarousel(period, trackId, dotsId, prevId, nextId) {
  const track = document.getElementById(trackId);
  const dotsContainer = document.getElementById(dotsId);
  const prevBtn = document.getElementById(prevId);
  const nextBtn = document.getElementById(nextId);
  if (!track || !dotsContainer || !prevBtn || !nextBtn) return;

  const origCards = Array.from(track.querySelectorAll('.divisi-card'));
  const total = origCards.length;

  // Clone cards before and after for seamless loop
  origCards.forEach(c => track.appendChild(c.cloneNode(true)));
  [...origCards].reverse().forEach(c => track.insertBefore(c.cloneNode(true), track.firstChild));

  const allCards = Array.from(track.querySelectorAll('.divisi-card'));
  // Actual cards are at indices [total .. total*2-1]
  let current = total; // start at real index 0 (offset by one clone set)
  let isTransitioning = false;

  // Build dots for real cards only
  for (let i = 0; i < total; i++) {
    const dot = document.createElement('div');
    dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
    dot.addEventListener('click', () => { if (!isTransitioning) goTo(total + i); });
    dotsContainer.appendChild(dot);
  }

  function getCardInfo() {
    const cardW = allCards[0].offsetWidth;
    const style = window.getComputedStyle(track);
    const gap = parseFloat(style.gap) || 24;
    return { width: cardW, step: cardW + gap };
  }

  function updateDots() {
    const realIdx = ((current % total) + total) % total;
    dotsContainer.querySelectorAll('.carousel-dot').forEach((d, i) => {
      d.classList.toggle('active', i === realIdx);
    });
  }

  function setActive() {
    const realIdx = ((current % total) + total) % total;
    allCards.forEach((c, i) => {
      c.classList.toggle('active', (i % total) === realIdx);
    });
    updateDots();
  }

  function getOffset() {
    const info = getCardInfo();
    const targetCenter = track.parentElement.offsetWidth / 2;
    const cardCenterRelative = (current * info.step) + (info.width / 2);
    return targetCenter - cardCenterRelative;
  }

  function goTo(index, animate = true) {
    current = index;
    if (animate) {
      isTransitioning = true;
      track.style.transition = 'transform 0.3s cubic-bezier(0.4,0,0.2,1)'; // Perubahan: lebih cepat (sebelumnya 0.45s)
    } else {
      track.style.transition = 'none';
    }
    track.style.transform = `translateX(${getOffset()}px)`;
    setActive();
  }

  // After transition ends, silently jump if at clone zone
  track.addEventListener('transitionend', (e) => {
    // Perubahan: abaikan transisi milik card di dalam track, hanya hitung transisi track itu sendiri
    if (e.target !== track) return;
    isTransitioning = false;
    if (current < total) {
      goTo(current + total, false);
    } else if (current >= total * 2) {
      goTo(current - total, false);
    }
  });

  prevBtn.addEventListener('click', () => { if (!isTransitioning) goTo(current - 1); });
  nextBtn.addEventListener('click', () => { if (!isTransitioning) goTo(current + 1); });

  document.addEventListener('keydown', e => {
    const rect = track.getBoundingClientRect();
    const inView = (rect.top < window.innerHeight && rect.bottom > 0);
    if (inView) {
      if (e.key === 'ArrowLeft' && !isTransitioning) goTo(current - 1);
      if (e.key === 'ArrowRight' && !isTransitioning) goTo(current + 1);
    }
  });

  allCards.forEach((c, i) => {
    c.addEventListener('click', () => {
      if (!isTransitioning) {
        if (c.classList.contains('active')) {
          // Already active — open detail page (sesuai periode carousel ini)
          const realIdx = ((current % total) + total) % total;
          openDivisiPage(realIdx, period);
        } else {
          goTo(i);
        }
      }
    });
  });

  let touchStartX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40 && !isTransitioning) goTo(current + (diff > 0 ? 1 : -1));
  });

  window.addEventListener('resize', () => goTo(current, false));

  // Init — no animation on first render
  goTo(current, false);

  divisiCarousels[period] = {
    goToReal(realIdx) {
      if (realIdx < 0 || realIdx >= total) return;
      isTransitioning = false;      // jangan sampai terkunci kalau animasi sedang berjalan
      goTo(total + realIdx, false); // pindah langsung tanpa animasi
    }
  };
}

initDivisiCarousel('2025-2026', 'divisiTrack', 'carouselDots', 'prevBtn', 'nextBtn');
initDivisiCarousel('2026-2027', 'divisiTrack2627', 'carouselDots2627', 'prevBtn2627', 'nextBtn2627');

// Perubahan: Ketika link divisi di footer di klik, langsung ke divisi tersebut (pada periode yang sedang dipilih)
window.goToDivisi = function (realIdx) {
  const activeOpt = document.querySelector('.period-option.active');
  const period = activeOpt ? activeOpt.dataset.period : '2026-2027';
  if (period === '2026-2027') {
    // 26/27 tanpa Konsumsi: Konsum -> tidak ada, Dana & Perkap geser ke index 5
    if (realIdx === 5) return;
    if (realIdx === 6) realIdx = 5;
  }
  if (window.setDivisiPeriod) window.setDivisiPeriod(period);
  if (divisiCarousels[period]) divisiCarousels[period].goToReal(realIdx);
};

document.querySelectorAll('[data-divisi]').forEach(link => {
  link.addEventListener('click', () => {
    window.goToDivisi(Number(link.dataset.divisi));
  });
});

// ─── DIVISI PERIOD SWITCHER (DROPDOWN) ───
(function () {
  const dropdown = document.getElementById('periodDropdown');
  if (!dropdown) return;
  const btn = document.getElementById('periodDropdownBtn');
  const menu = document.getElementById('periodDropdownMenu');
  const valueEl = document.getElementById('periodDropdownValue');
  const options = Array.from(menu.querySelectorAll('.period-option'));
  const panels = document.querySelectorAll('.period-panel');

  function openMenu() {
    menu.hidden = false;
    dropdown.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
  }
  function closeMenu() {
    menu.hidden = true;
    dropdown.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
  }

  window.setDivisiPeriod = function (period) {
    options.forEach(o => {
      const on = o.dataset.period === period;
      o.classList.toggle('active', on);
      o.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on) valueEl.textContent = o.textContent;
    });
    panels.forEach(p => { p.hidden = p.id !== 'period-' + period; });
    // Carousel butuh dihitung ulang posisinya setelah panel tampil kembali
    window.dispatchEvent(new Event('resize'));
  };

  btn.addEventListener('click', () => (menu.hidden ? openMenu() : closeMenu()));

  options.forEach(o => {
    o.addEventListener('click', () => {
      window.setDivisiPeriod(o.dataset.period);
      closeMenu();
      btn.focus();
    });
  });

  document.addEventListener('click', e => { if (!dropdown.contains(e.target)) closeMenu(); });

  dropdown.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeMenu(); btn.focus(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (menu.hidden) openMenu();
      const idx = options.indexOf(document.activeElement);
      const next = e.key === 'ArrowDown' ? idx + 1 : idx - 1;
      options[(next + options.length) % options.length].focus();
    }
    if ((e.key === 'Enter' || e.key === ' ') && options.includes(document.activeElement)) {
      e.preventDefault();
      document.activeElement.click();
    }
  });
})();

// ─── DIVISI PAGE SYSTEM ───
const divisiData = {
  0: {
    emoji: '⚙️',
    image: 'images/divisi/25-26/ketuawakil.jpg',
    name: 'BPI',
    full: 'Badan Pengurus Inti',
    badge: 'Pengawasan & Evaluasi',
    desc: 'Badan Pengurus Inti (BPI) bertugas memastikan seluruh tata kelola organisasi berjalan dengan transparan, akuntabel, dan sesuai dengan nilai serta regulasi yang telah ditetapkan. BPI menjadi garda terdepan dalam menjaga integritas dan profesionalisme Informatics Community.',
    tasks: ['Mengawasi jalannya kegiatan organisasi', 'Melakukan evaluasi program kerja secara berkala', 'Memastikan kepatuhan terhadap AD/ART organisasi', 'Memberikan rekomendasi perbaikan tata kelola', 'Menjaga transparansi laporan keuangan', 'Mediasi konflik internal organisasi'],
    members: [
      { name: 'Ketua', role: 'Ketua', image: 'images/members/25-26/Ketua.png' },
      { name: 'Wakil Ketua', role: 'Wakil Ketua', image: 'images/members/25-26/Wakil.png' },
      { name: 'Sekretaris 1', role: 'Sekretaris 1', image: 'images/members/25-26/Sekretaris 1.png' },
      { name: 'Sekretaris 2', role: 'Sekretaris 2', image: 'images/members/25-26/Sekretaris 2.png' },
      { name: 'Bendahara 1', role: 'Bendahara 1', image: 'images/members/25-26/Bendahara 1.png' },
      { name: 'Bendahara 2', role: 'Bendahara 2', image: 'images/members/25-26/Bendahara 2.png' }
    ]
  },
  1: {
    emoji: '🎯',
    image: 'images/divisi/25-26/acara.jpg',
    name: 'ACARA',
    full: 'Divisi Acara',
    badge: 'Event & Program',
    desc: 'Divisi Acara bertanggung jawab merancang, mengelola, dan menjalankan seluruh rangkaian kegiatan dan event organisasi agar berjalan terstruktur, tepat waktu, dan berkesan bagi semua peserta. Dari seminar hingga kompetisi, Divisi Acara menjadi motor penggerak program-program unggulan IC.',
    tasks: ['Perencanaan dan konsep acara', 'Koordinasi teknis pelaksanaan event', 'Manajemen timeline kegiatan', 'Briefing dan koordinasi antar divisi', 'Evaluasi pasca kegiatan', 'Pengembangan format acara baru'],
    members: [
      { name: 'Koordinator Acara', role: 'Koordinator', image: 'images/members/25-26/Div. Acara.png' },
      { name: 'Anggota Acara 1', role: 'Staff Acara', image: 'images/members/25-26/Div. Acara (3).png' },
      { name: 'Anggota Acara 2', role: 'Staff Acara', image: 'images/members/25-26/Div. Acara (5).png' },
      { name: 'Anggota Acara 3', role: 'Staff Acara', image: 'images/members/25-26/Div. Acara (7).png' }
    ]
  },
  2: {
    emoji: '📡',
    image: 'images/divisi/25-26/humas.jpg',
    name: 'HUMAS',
    full: 'Hubungan Masyarakat',
    badge: 'Relasi & Komunikasi',
    desc: 'Divisi Hubungan Masyarakat (HUMAS) bertugas membangun dan menjaga relasi yang kuat dengan pihak eksternal, mitra strategis, institusi pendidikan, serta komunitas lain di luar organisasi. HUMAS menjadi wajah IC dalam menjalin kolaborasi dan kemitraan yang berdampak positif.',
    tasks: ['Menjalin kerjasama dengan mitra eksternal', 'Koordinasi dengan kampus dan institusi', 'Membangun jaringan antar komunitas', 'Outreach dan rekrutmen anggota baru', 'Representasi IC di forum eksternal', 'Pengelolaan MoU dan kerjasama'],
    members: [
      { name: 'Koordinator Humas', role: 'Koordinator', image: 'images/members/25-26/Div. Humas.png' },
      { name: 'Anggota Humas', role: 'Staff Humas', image: 'images/members/25-26/Div. Humas (3).png' }
    ]
  },
  3: {
    emoji: '💡',
    image: 'images/divisi/25-26/keilmuan.jpg',
    name: 'KEILMUAN',
    full: 'Divisi Keilmuan',
    badge: 'Edukasi & Riset',
    desc: 'Divisi Keilmuan mendorong pengembangan ilmu pengetahuan dan kompetensi teknis anggota melalui diskusi ilmiah, pelatihan terstruktur, dan program akademik berkualitas. Divisi ini menjadi pusat pertumbuhan intelektual dan riset di lingkungan Informatics Community.',
    tasks: ['Menyelenggarakan workshop teknis', 'Program mentoring akademik', 'Diskusi ilmiah rutin (sharing session)', 'Kompetisi dan olimpiade internal', 'Pengembangan kurikulum pelatihan', 'Riset dan kajian teknologi terkini'],
    members: [
      { name: 'Koordinator Keilmuan', role: 'Koordinator', image: 'images/members/25-26/Div. Keilmuan.png' },
      { name: 'Anggota Keilmuan 1', role: 'Staff Keilmuan', image: 'images/members/25-26/Div. Keilmuan (3).png' },
      { name: 'Anggota Keilmuan 2', role: 'Staff Keilmuan', image: 'images/members/25-26/Div. Keilmuan (5).png' }
    ]
  },
  4: {
    emoji: '📸',
    image: 'images/divisi/25-26/publidok.jpg',
    name: 'PUBLIDOK',
    full: 'Publikasi & Dokumentasi',
    badge: 'Konten & Media',
    desc: 'Divisi Publikasi dan Dokumentasi (PUBLIDOK) mengelola seluruh konten digital, publikasi media sosial, serta mendokumentasikan setiap kegiatan organisasi secara profesional and kreatif. PUBLIDOK memastikan jejak dan identitas IC tersebar luas di dunia digital.',
    tasks: ['Desain konten media sosial', 'Fotografi dan videografi kegiatan', 'Pengelolaan akun sosial media IC', 'Produksi konten kreatif & reels', 'Pembuatan poster dan materi promosi', 'Arsip dokumentasi digital organisasi'],
    members: [
      { name: 'Koordinator Publidok', role: 'Koordinator', image: 'images/members/25-26/Div. Publidok.png' },
      { name: 'Anggota Publidok 1', role: 'Staff Publidok', image: 'images/members/25-26/Div. Publidok (3).png' },
      { name: 'Anggota Publidok 2', role: 'Staff Publidok', image: 'images/members/25-26/Div. Publidok (5).png' },
      { name: 'Anggota Publidok 3', role: 'Staff Publidok', image: 'images/members/25-26/Div. Publidok (7).png' }
    ]
  },
  5: {
    emoji: '🍽️',
    image: 'images/divisi/25-26/konsumsi.jpg',
    name: 'KONSUM',
    full: 'Divisi Konsumsi',
    badge: 'Logistik & Layanan',
    desc: 'Divisi Konsumsi memastikan kebutuhan konsumsi setiap kegiatan organisasi terpenuhi dengan baik, terencana, dan efisien. Divisi ini bekerja keras di balik layar untuk mendukung kelancaran setiap acara dengan memperhatikan kualitas, kuantitas, dan ketepatan waktu penyajian.',
    tasks: ['Perencanaan kebutuhan konsumsi acara', 'Survey dan pemilihan vendor konsumsi', 'Pengelolaan anggaran konsumsi', 'Koordinasi distribusi konsumsi', 'Quality control penyajian makanan', 'Evaluasi kepuasan peserta acara'],
    members: [
      { name: 'Koordinator Konsumsi', role: 'Koordinator', image: 'images/members/25-26/Div. Konsum (1).png' },
      { name: 'Anggota Konsumsi', role: 'Staff Konsumsi', image: 'images/members/25-26/Div. Konsum (2).png' }
    ]
  },
  6: {
    emoji: '💰',
    image: 'images/divisi/25-26/perkap.jpg',
    name: 'DANA & PERKAP',
    full: 'Dana & Perlengkapan',
    badge: 'Dana & Logistik',
    desc: 'Divisi Dana & Perlengkapan bertugas memastikan semua kebutuhan perlengkapan kegiatan tersedia tepat waktu dan sesuai anggaran. Divisi ini menjadi tulang punggung operasional IC.',
    tasks: ['Penggalangan dana', 'Inventaris dan pengadaan perlengkapan', 'Manajemen aset & logistik organisasi', 'Pemeliharaan dan penyiapan sarana kegiatan', 'Koordinasi kebutuhan teknis & perlengkapan acara', 'Pengecekan dan pemeliharaan alat operasional'],
    members: [
      { name: 'Koordinator Perlengkapan', role: 'Koordinator', image: 'images/members/25-26/Div. Perlengkapan.png' },
      { name: 'Anggota Perlengkapan 1', role: 'Staff Perlengkapan', image: 'images/members/25-26/Div. Perlengkapan (3).png' },
      { name: 'Anggota Perlengkapan 2', role: 'Staff Perlengkapan', image: 'images/members/25-26/Div. Perlengkapan (5).png' }
    ]
  }
};

const divisiPhotos2627 = {
  0: 'images/divisi/26-27/bpi.jpeg',
  1: 'images/divisi/26-27/acara.jpeg',
  2: 'images/divisi/26-27/humas.jpeg',
  3: 'images/divisi/26-27/keilmuan.jpeg',
  4: 'images/divisi/26-27/publidok.jpeg',
  6: 'images/divisi/26-27/perkap.jpeg'   // data 25/26 index 6 -> index 5 di 26/27
};

// Perubahan 30 November 2026: Ditambah foto - foto member periode 26/27
const memberPhotos2627 = {
  0: ['images/members/26-27/Ketua.jpg', 'images/members/26-27/Wakil.jpg', 'images/members/26-27/Sekretaris 1.jpg', 'images/members/26-27/Sekretaris 2.jpg', 'images/members/26-27/Bendahara.jpg'],
  1: ['images/members/26-27/Div. Acara (7).jpg', 'images/members/26-27/Div. Acara.jpg', 'images/members/26-27/Div. Acara (2).jpg', 'images/members/26-27/Div. Acara (3).jpg', 'images/members/26-27/Div. Acara (4).jpg', 'images/members/26-27/Div. Acara (5).jpg', 'images/members/26-27/Div. Acara (6).jpg'], 
  2: ['images/members/26-27/Div. Humas (2).jpg', 'images/members/26-27/Div. Humas.jpg', 'images/members/26-27/Div. Humas (3).jpg'],
  3: ['images/members/26-27/Div. Keilmuan.jpg', 'images/members/26-27/Div. Keilmuan (2).jpg', 'images/members/26-27/Div. Keilmuan (3).jpg', 'images/members/26-27/Div. Keilmuan (4).jpg'],
  4: ['images/members/26-27/Div. Publidok (5).jpg', 'images/members/26-27/Div. Publidok.jpg', 'images/members/26-27/Div. Publidok (2).jpg', 'images/members/26-27/Div. Publidok (3).jpg', 'images/members/26-27/Div. Publidok (4).jpg'],
  5: ['images/members/26-27/Div. Perkap.jpg', 'images/members/26-27/Div. Perkap (2).jpg', 'images/members/26-27/Div. Perkap (3).jpg', 'images/members/26-27/Div. Perkap (4).jpg', 'images/members/26-27/Div. Perkap (5).jpg']
};

const divisiData2627 = {};
[0, 1, 2, 3, 4, 6].forEach((srcIdx, newIdx) => {
  const d = JSON.parse(JSON.stringify(divisiData[srcIdx]));
  d.image = divisiPhotos2627[srcIdx];
  // Periode 26/27 hanya punya 1 Bendahara: hapus Bendahara 2, dan Bendahara 1 jadi "Bendahara"
  d.members = d.members
    .filter(m => m.name !== 'Bendahara 2')
    .map(m => m.name === 'Bendahara 1' ? { ...m, name: 'Bendahara', role: 'Bendahara' } : m);
  // Jumlah anggota mengikuti jumlah foto di memberPhotos2627: jika foto lebih banyak dari anggota,
  // tambahkan anggota baru (meniru role & pola nama anggota terakhir, mis. "Anggota Acara 3" -> "Anggota Acara 4").
  const photos2627 = memberPhotos2627[newIdx] || [];
  while (d.members.length < photos2627.length) {
    const last = d.members[d.members.length - 1];
    // Jika nama anggota terakhir belum bernomor (mis. "Anggota Humas"), beri nomor 1 agar seragam
    if (!/\d+$/.test(last.name)) last.name = `${last.name} 1`;
    const n = d.members.length;
    const name = /\d+$/.test(last.name)
      ? last.name.replace(/\d+$/, String(parseInt(last.name.match(/\d+$/)[0], 10) + 1))
      : `${last.name} ${n}`;
    d.members.push({ name, role: last.role });
  }
  d.members = d.members.map((m, i) => ({
    name: m.name,
    role: m.role,
    image: (memberPhotos2627[newIdx] && memberPhotos2627[newIdx][i]) || m.image
  }));
  divisiData2627[newIdx] = d;
});

const divisiDataByPeriod = {
  '2025-2026': divisiData,
  '2026-2027': divisiData2627
};

function getMemberInitials(name) {
  return name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

function buildMemberPhoto(member) {
  if (member.image) {
    return `<img src="${member.image}" alt="${member.name}" loading="lazy">`;
  }
  return `<div class="member-photo-placeholder">${getMemberInitials(member.name)}</div>`;
}

function buildMemberCarouselHTML(members) {
  const cards = members.map((member, i) => `
    <div class="member-card" data-index="${i}">
      <div class="member-photo">${buildMemberPhoto(member)}</div>
      <div class="member-info">
        <div class="member-name">${member.name}</div>
        <div class="member-role">${member.role}</div>
      </div>
    </div>
  `).join('');

  return `
    <div class="member-carousel-wrapper">
      <div class="member-carousel-track-outer">
        <div class="member-carousel-track">${cards}</div>
      </div>
      <div class="member-carousel-controls">
        <button type="button" class="member-carousel-btn member-prev" aria-label="Anggota sebelumnya">&#8592;</button>
        <div class="member-carousel-dots"></div>
        <button type="button" class="member-carousel-btn member-next" aria-label="Anggota berikutnya">&#8594;</button>
      </div>
    </div>
  `;
}

function initMemberCarousel(wrapper, startIndex = 0) {
  const track = wrapper.querySelector('.member-carousel-track');
  const dotsContainer = wrapper.querySelector('.member-carousel-dots');
  const prevBtn = wrapper.querySelector('.member-prev');
  const nextBtn = wrapper.querySelector('.member-next');
  const controls = wrapper.querySelector('.member-carousel-controls');
  const origCards = Array.from(track.querySelectorAll('.member-card'));
  const total = origCards.length;

  if (total === 0) {
    wrapper.style.display = 'none';
    return;
  }

  if (total === 1) {
    origCards[0].classList.add('active');
    controls.style.display = 'none';
    track.style.justifyContent = 'center';
    return;
  }

  origCards.forEach(c => track.appendChild(c.cloneNode(true)));
  [...origCards].reverse().forEach(c => track.insertBefore(c.cloneNode(true), track.firstChild));

  const allCards = Array.from(track.querySelectorAll('.member-card'));
  let current = total + (startIndex % total);
  let isTransitioning = false;

  for (let i = 0; i < total; i++) {
    const dot = document.createElement('div');
    dot.className = 'member-carousel-dot' + (i === startIndex ? ' active' : '');
    dot.addEventListener('click', () => { if (!isTransitioning) goTo(total + i); });
    dotsContainer.appendChild(dot);
  }

  function getCardInfo() {
    const cardW = allCards[0].offsetWidth;
    const gap = parseFloat(getComputedStyle(track).gap) || 20;
    return { width: cardW, step: cardW + gap };
  }

  function updateDots() {
    const realIdx = ((current % total) + total) % total;
    dotsContainer.querySelectorAll('.member-carousel-dot').forEach((d, i) => {
      d.classList.toggle('active', i === realIdx);
    });
  }

  function setActive() {
    const realIdx = ((current % total) + total) % total;
    allCards.forEach((c, i) => {
      c.classList.toggle('active', (i % total) === realIdx);
    });
    updateDots();
  }

  function getOffset() {
    const info = getCardInfo();
    const targetCenter = track.parentElement.offsetWidth / 2;
    const cardCenterRelative = (current * info.step) + (info.width / 2);
    return targetCenter - cardCenterRelative;
  }

  function goTo(index, animate = true) {
    current = index;
    track.style.transition = animate
      ? 'transform 0.4s cubic-bezier(0.4,0,0.2,1)'
      : 'none';
    track.style.transform = `translateX(${getOffset()}px)`;
    setActive();
    if (animate) isTransitioning = true;
  }

  track.addEventListener('transitionend', (e) => {
    // Perubahan: abaikan transisi milik card di dalam track, hanya hitung transisi track itu sendiri
    if (e.target !== track) return;
    isTransitioning = false;
    if (current < total) {
      goTo(current + total, false);
    } else if (current >= total * 2) {
      goTo(current - total, false);
    }
  });

  prevBtn.addEventListener('click', () => { if (!isTransitioning) goTo(current - 1); });
  nextBtn.addEventListener('click', () => { if (!isTransitioning) goTo(current + 1); });

  let touchStartX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40 && !isTransitioning) goTo(current + (diff > 0 ? 1 : -1));
  });

  const resizeHandler = () => goTo(current, false);
  window.addEventListener('resize', resizeHandler);
  wrapper._memberResizeHandler = resizeHandler;

  goTo(current, false);
}

(function () {
  const overlay = document.getElementById('divisiOverlay');
  const pageContent = document.getElementById('divisiPageContent');

  window.openDivisiPage = function (index, period = '2025-2026') {
    const d = (divisiDataByPeriod[period] || divisiData)[index];
    if (!d) return;
    const existingCarousel = pageContent.querySelector('.member-carousel-wrapper');
    if (existingCarousel && existingCarousel._memberResizeHandler) {
      window.removeEventListener('resize', existingCarousel._memberResizeHandler);
    }
    const tasksHTML = d.tasks.map(t => `<div class="divisi-task-item">${t}</div>`).join('');
    const membersHTML = d.members && d.members.length
      ? `
        <div class="divisi-page-section-title">Anggota Divisi</div>
        ${buildMemberCarouselHTML(d.members)}
      `
      : '';
    const headerIcon = d.image
      ? `<div class="divisi-page-photo"><img src="${d.image}" alt="${d.full}"></div>`
      : `<div class="divisi-page-icon">${d.emoji}</div>`;
    pageContent.innerHTML = `
      <button class="divisi-page-back" onclick="closeDivisiPage()">
        ← Kembali ke Divisi
      </button>
      <div class="divisi-page-header">
        ${headerIcon}
        <div>
          <div class="divisi-page-title">${d.name}</div>
          <div class="divisi-page-subtitle">${d.full}</div>
          <span class="divisi-page-badge">${d.badge}</span>
        </div>
      </div>
      <div class="divisi-page-divider"></div>
      <div class="divisi-page-section-title">Tentang Divisi</div>
      <p class="divisi-page-desc">${d.desc}</p>
      <div class="divisi-page-section-title">Program & Tanggung Jawab</div>
      <div class="divisi-page-tasks">${tasksHTML}</div>
      ${membersHTML}
    `;
    clearTimeout(closeTimer);
    overlay.classList.remove('closing');
    overlay.classList.add('open');
    // Perubahan: Membuat agar halaman utama di background tidak bisa discroll ketika di divisi overlay
    document.documentElement.classList.add('divisi-open');
    overlay.scrollTop = 0;
    const memberCarousel = pageContent.querySelector('.member-carousel-wrapper');
    if (memberCarousel) initMemberCarousel(memberCarousel, 0);
  };

  // Perubahan: Animasi tutup dipercepat dan memakai class .closing (lihat styles.css)
  let closeTimer;
  window.closeDivisiPage = function () {
    if (overlay.classList.contains('closing')) return; // abaikan klik ganda
    const memberCarousel = pageContent.querySelector('.member-carousel-wrapper');
    if (memberCarousel && memberCarousel._memberResizeHandler) {
      window.removeEventListener('resize', memberCarousel._memberResizeHandler);
    }
    overlay.classList.add('closing');
    closeTimer = setTimeout(() => {
      overlay.classList.remove('open', 'closing');
      // Perubahan: Membuat agar halaman utama di background tidak bisa discroll ketika di divisi overlay
      document.documentElement.classList.remove('divisi-open');
    }, 180);
  };

  // Close on ESC
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) closeDivisiPage();
  });
})();

// ─── EVENTS VIDEO CHANGER ───
window.toggleMute = function () {
  const videoObj = document.getElementById('featured-video');
  const muteIcon = document.getElementById('mute-icon');
  if (!videoObj) return;

  if (videoObj.muted) {
    videoObj.muted = false;
    if (muteIcon) muteIcon.textContent = '🔊';
  } else {
    videoObj.muted = true;
    if (muteIcon) muteIcon.textContent = '🔇';
  }
};

// Perubahan: Membuat agar video hanya main ketika kelihatan, agar lebih ringan
(function () {
  const video = document.getElementById('featured-video');
  if (!video || !('IntersectionObserver' in window)) return;

  const io = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) video.play().catch(() => { });
    else video.pause();
  }, { threshold: 0.25 });

  io.observe(video);
})();

window.changeFeaturedEvent = function (videoSrc, year, status, statusClass, title, desc) {
  const videoObj = document.getElementById('featured-video');
  const yearObj = document.getElementById('featured-year');
  const statusObj = document.getElementById('featured-status');
  const titleObj = document.getElementById('featured-title');
  const descObj = document.getElementById('featured-desc');
  const featuredBody = document.getElementById('featured-container');

  if (!videoObj || !featuredBody) return;

  // Fade out effect
  featuredBody.style.opacity = '0';

  // Perubahan: Membuat video lebih ringan
  setTimeout(() => {
    videoObj.removeAttribute('poster');
    videoObj.src = videoSrc;
    videoObj.load();
    yearObj.textContent = year;
    statusObj.textContent = status;
    statusObj.className = 'event-status ' + statusClass;
    titleObj.textContent = title;
    descObj.textContent = desc;
    videoObj.play().catch(() => { });

    // Unmute automatically on user interaction
    videoObj.muted = false;
    const muteIcon = document.getElementById('mute-icon');
    if (muteIcon) muteIcon.textContent = '🔊';

    // Fade in
    featuredBody.style.opacity = '1';
  }, 300);
};

// Perubahan: Menambahkan script berpindah antara panel events & activities
// ─── EVENTS / ACTIVITIES TABS ───
(function () {
  const tabs = document.querySelectorAll('.events-tab');
  const panels = document.querySelectorAll('.events-panel');
  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;

      tabs.forEach(t => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });

      panels.forEach(p => { p.hidden = p.id !== 'panel-' + target; });

      // Jangan biarkan video tetap berjalan di belakang tab lain
      const video = document.getElementById('featured-video');
      if (video) {
        if (target === 'events') video.play().catch(() => { });
        else video.pause();
      }
    });
  });
})();

// Perubahan: Kode Activities digabung langsung ke script.js
// ─── ACTIVITIES (video, mute, klik card) ───
// Semua ID di panel Activities memakai awalan "act-" supaya tidak bentrok dengan ID di panel Events.
// Tombol mute / unmute video Activities
window.toggleActivityMute = function () {
  const video = document.getElementById('act-featured-video');
  const icon = document.getElementById('act-mute-icon');
  if (!video) return;
  video.muted = !video.muted;
  if (icon) icon.textContent = video.muted ? '🔇' : '🔊';
};

// Klik card kecil di kanan -> tampil di card besar di kiri
window.changeFeaturedActivity = function (videoSrc, year, status, statusClass, title, desc) {
  const video = document.getElementById('act-featured-video');
  const yearObj = document.getElementById('act-featured-year');
  const statusObj = document.getElementById('act-featured-status');
  const titleObj = document.getElementById('act-featured-title');
  const descObj = document.getElementById('act-featured-desc');
  const box = document.getElementById('act-featured-container');
  if (!video || !box) return;

  box.style.opacity = '0';

  setTimeout(() => {
    video.removeAttribute('poster');
    video.src = videoSrc;
    video.load();
    yearObj.textContent = year;
    statusObj.textContent = status;
    statusObj.className = 'event-status ' + statusClass;
    titleObj.textContent = title;
    descObj.textContent = desc;
    video.play().catch(() => { });

    // Klik adalah interaksi user, jadi suara boleh langsung nyala (sama seperti Events)
    video.muted = false;
    const icon = document.getElementById('act-mute-icon');
    if (icon) icon.textContent = '🔊';

    box.style.opacity = '1';
  }, 300);
};

// Perubahan: Menjadikan video & detail dari card teratas di Events dan Activities sebagai default secara otomatis
function setDefaultFeaturedFromTopCard({ panelId, fnName, videoId, yearId, statusId, titleId, descId }) {
  const panel = document.getElementById(panelId);
  if (!panel) return;

  const firstCard = panel.querySelector('.events-sidebar .event-card');
  const video = document.getElementById(videoId);
  if (!firstCard || !video) return;

  const thumbImg = firstCard.querySelector('.event-thumb img');
  if (thumbImg && thumbImg.getAttribute('src')) {
    video.setAttribute('poster', thumbImg.getAttribute('src'));
  }

  let capturedArgs = null;
  if (typeof window[fnName] === 'function') {
    const originalFn = window[fnName];
    window[fnName] = function (...args) {
      capturedArgs = args;
    };
    try {
      firstCard.click();
    } finally {
      window[fnName] = originalFn;
    }
  }

  if (!capturedArgs) return;
  const [videoSrc, year, statusText, statusClass, title, desc] = capturedArgs;

  if (video.getAttribute('src') !== videoSrc) {
    video.setAttribute('src', videoSrc);
    video.load();
  }

  const yearEl = document.getElementById(yearId);
  const statusEl = document.getElementById(statusId);
  const titleEl = document.getElementById(titleId);
  const descEl = document.getElementById(descId);

  if (yearEl) yearEl.textContent = year;
  if (statusEl) {
    statusEl.textContent = statusText;
    statusEl.className = `event-status ${statusClass}`;
  }
  if (titleEl) titleEl.textContent = title;
  if (descEl) descEl.textContent = desc;
}

setDefaultFeaturedFromTopCard({
  panelId: 'panel-events',
  fnName: 'changeFeaturedEvent',
  videoId: 'featured-video',
  yearId: 'featured-year',
  statusId: 'featured-status',
  titleId: 'featured-title',
  descId: 'featured-desc'
});

setDefaultFeaturedFromTopCard({
  panelId: 'panel-activities',
  fnName: 'changeFeaturedActivity',
  videoId: 'act-featured-video',
  yearId: 'act-featured-year',
  statusId: 'act-featured-status',
  titleId: 'act-featured-title',
  descId: 'act-featured-desc'
});

// Video hanya main saat panel Activities terlihat (hemat performa)
(function () {
  const video = document.getElementById('act-featured-video');
  const panel = document.getElementById('panel-activities');
  if (!video) return;

  let inView = false;
  const panelVisible = () => !panel || !panel.hidden;

  // Perubahan: Video baru mulai setelah animasi pindah tab selesai (agar tidak lag)
  let playTimer;
  function sync() {
    clearTimeout(playTimer);
    if (inView && panelVisible()) {
      playTimer = setTimeout(() => video.play().catch(() => { }), 450);
    } else {
      video.pause();
    }
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    }, { threshold: 0.25 }).observe(video);
  } else {
    inView = true;
  }

  // Pause saat pindah tab ke Events, main lagi saat kembali ke Activities
  if (panel && 'MutationObserver' in window) {
    new MutationObserver(sync).observe(panel, { attributes: true, attributeFilter: ['hidden'] });
  }
})();

// ─── IC TERMINAL BOOTLOADER ───
(function () {
  const loader = document.getElementById('ic-loader');
  const terminal = document.getElementById('loader-terminal');
  const cursor = document.getElementById('loader-cursor');
  if (!loader) return;

  // Perubahan: Skip intro jika sudah pernah main
  let seen = false;
  try { seen = sessionStorage.getItem('ic-intro-seen') === '1'; } catch (e) { }
  if (seen) {
    loader.remove();
    document.body.classList.add('loaded');
    return;
  }

  const lines = [
    "Memulai sistem Informatics Community...",
    "Membangun koneksi dan kekeluargaan...",
    "Menyatukan [BPI, ACARA, HUMAS, KEILMUAN, PUBLIDOK, KONSUM, PERKAP]...",
    "Status: SIAP BERKOLABORASI.",
    "Selamat datang di rumah kita."
  ];

  let lineIdx = 0;
  let charIdx = 0;
  let currentLineEl = null;

  function typeLine() {
    if (lineIdx >= lines.length) {
      // Sequence finished
      setTimeout(() => {
        loader.classList.add('hide');
        document.body.classList.add('loaded');
        try { sessionStorage.setItem('ic-intro-seen', '1'); } catch (e) { }
        setTimeout(() => loader.remove(), 1000);
      }, 200);
      return;
    }

    if (charIdx === 0) {
      currentLineEl = document.createElement('div');
      currentLineEl.className = 'loader-line';
      currentLineEl.innerHTML = '<span style="color:#79d799; font-weight:bold;">$</span> ';
      terminal.insertBefore(currentLineEl, cursor);
    }

    currentLineEl.innerHTML += lines[lineIdx][charIdx];
    charIdx++;

    if (charIdx < lines[lineIdx].length) {
      // Typing speed variation
      let speed = Math.random() * 8 + 3;
      setTimeout(typeLine, speed);
    } else {
      lineIdx++;
      charIdx = 0;
      setTimeout(typeLine, 80); // Pause before next line
    }
  }

  // Delay start slightly to ensure render
  setTimeout(typeLine, 50);
})();

// Theme Switcher Logic
// Perubahan: Membuat perubahan theme pada Mobile lebih instant
(function () {
  const themeToggle = document.getElementById('theme-toggle');
  if (!themeToggle) return;

  const root = document.documentElement;
  const isMobile = window.matchMedia('(max-width: 480px), (hover: none)');

  const savedTheme = localStorage.getItem('ic-theme');
  if (savedTheme) root.setAttribute('data-theme', savedTheme);

  themeToggle.addEventListener('click', () => {
    const newTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';

    if (isMobile.matches) {
      // mobile: switch instantly, no per-element color animation
      root.classList.add('theme-switching');
      root.setAttribute('data-theme', newTheme);
      void root.offsetWidth; // force style recalc
      requestAnimationFrame(() =>
        requestAnimationFrame(() => root.classList.remove('theme-switching'))
      );
    } else {
      // desktop: unchanged behavior
      root.setAttribute('data-theme', newTheme);
    }

    localStorage.setItem('ic-theme', newTheme);
  });
})();

// ─── PELAJARI LEBIH LANJUT SMOOTH SCROLL & TRANSITION ───
(function () {
  const learnMoreBtn = document.getElementById('learnMoreBtn');
  if (!learnMoreBtn) return;

  learnMoreBtn.addEventListener('click', function (e) {
    e.preventDefault();
    const targetSection = document.getElementById('about');
    if (targetSection) {
      targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

      // Trigger section highlight transition
      targetSection.classList.remove('scroll-highlight');
      void targetSection.offsetWidth; // trigger reflow
      targetSection.classList.add('scroll-highlight');

      setTimeout(() => {
        targetSection.classList.remove('scroll-highlight');
      }, 1200);
    }
  });
})();

// --- INTERACTIVE HERO TITLE ---
(function () {
  const titleLines = document.querySelectorAll('.interactive-title .title-line');
  titleLines.forEach(line => {
    const text = line.textContent.trim();
    line.innerHTML = '';
    for (let i = 0; i < text.length; i++) {
      let span = document.createElement('span');
      span.textContent = text[i] === ' ' ? '\u00A0' : text[i];
      span.className = 'hover-char';
      line.appendChild(span);
    }
  });

  // Parallax effect on mouse move
  const heroContent = document.querySelector('.hero-content');
  if (heroContent) {
    document.addEventListener('mousemove', (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 20;
      const y = (e.clientY / window.innerHeight - 0.5) * 20;
      heroContent.style.transform = `translate(${-x}px, ${-y}px)`;
      heroContent.style.transition = 'transform 0.1s ease-out';
    });
  }
})();