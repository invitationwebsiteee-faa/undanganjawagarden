/* =====================================================================
   script.js — logika & animasi undangan. TIDAK PERLU DIEDIT.
   Semua data (nama, tanggal, foto, musik) ada di js/config.js

   Isi file ini:
     1. Isi halaman dari config
     2. Nama tamu dari link
     4. Efek parallax 3D (mouse / kemiringan HP)
     5. Panggung taman 3D (cover, latar halaman, penutup)
     6. Buka undangan → masuk gapura, latar ikut berjalan, penutup pintu menutup
     7. Animasi saat scroll (zoom-in, parallax, save the date)
     8. Hitung mundur & simpan ke kalender
     9. Galeri lightbox, kado digital, musik
    10. Ucapan & kehadiran
   ===================================================================== */

(function () {
  "use strict";

  const C = UNDANGAN;
  const HP = window.matchMedia("(max-width: 760px), (pointer: coarse)").matches;
  if (HP) document.documentElement.classList.add("hp");

  /* Selalu mulai dari cover. Tanpa ini, browser mengembalikan posisi
     scroll lama saat halaman di-refresh, sehingga undangan langsung
     tampil di tengah/penutup dalam keadaan ter-zoom dan terkunci. */
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);
  [50, 300, 800, 1500].forEach(function (t) {
    setTimeout(function () { if (document.body.classList.contains("locked")) window.scrollTo(0, 0); }, t);
  });
  window.addEventListener("load", function () { if (document.body.classList.contains("locked")) window.scrollTo(0, 0); });
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) window.location.reload();   // kembali lewat tombol Back
  });
  window.addEventListener("beforeunload", function () { window.scrollTo(0, 0); });

  const HARI  = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli",
                 "Agustus", "September", "Oktober", "November", "Desember"];

  const el = (id) => document.getElementById(id);
  // efek blur dimatikan di HP (blur pada banyak elemen sekaligus membuat iPhone berat)
  const kabur = (n) => (HP ? "none" : "blur(" + n + "px)");
  const kurangiGerak = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* membuat elemen dengan teks biasa (aman dari kode HTML yang disisipkan orang) */
  function buat(tag, kelas, teks) {
    const e = document.createElement(tag);
    if (kelas) e.className = kelas;
    if (teks !== undefined) e.textContent = teks;
    return e;
  }

  function pecahTanggal(iso) { return new Date(iso + "T00:00:00Z"); }
  function tanggalPanjang(iso) {
    const d = pecahTanggal(iso);
    return HARI[d.getUTCDay()] + ", " + d.getUTCDate() + " " + BULAN[d.getUTCMonth()] + " " + d.getUTCFullYear();
  }
  function tanggalTitik(iso) {
    const d = pecahTanggal(iso);
    return String(d.getUTCDate()).padStart(2, "0") + " . " +
           String(d.getUTCMonth() + 1).padStart(2, "0") + " . " +
           String(d.getUTCFullYear()).slice(-2);
  }


  /* =================================================================
     1. ISI HALAMAN DARI CONFIG
     ================================================================= */
  function isiHalaman() {
    document.title = C.judulHalaman;
    const m1 = C.mempelai[0], m2 = C.mempelai[1];

    // cover & hero
    el("cover-nama-1").textContent = m1.namaPanggilan;
    el("cover-nama-2").textContent = m2.namaPanggilan;
    el("cover-tanggal").textContent = tanggalTitik(C.tanggal);
    el("hero-foto").src  = C.foto.cover;

    const heroNama = el("hero-nama");
    heroNama.appendChild(document.createTextNode(m1.namaPanggilan + " "));
    heroNama.appendChild(buat("em", "", "&"));
    heroNama.appendChild(document.createTextNode(" " + m2.namaPanggilan));
    el("hero-tanggal").textContent = tanggalTitik(C.tanggal);

    // ayat
    el("ayat-arab").textContent     = C.ayat.arab;
    el("ayat-terjemah").textContent = C.ayat.terjemah;
    el("ayat-sumber").textContent   = C.ayat.sumber;

    // mempelai
    const wadah = el("mempelai-daftar");
    C.mempelai.forEach(function (m, i) {
      if (i > 0) wadah.appendChild(buat("p", "zoom couple-amp", "&"));

      const blok = buat("div", "person");

      if (m.foto) {
        const frame = buat("div", "zoom person-frame");
        const tilt  = buat("div", "person-tilt");
        tilt.setAttribute("data-tilt", "mempelai");
        tilt.setAttribute("data-rot", "6");

        const foto = buat("div", "person-photo");
        foto.setAttribute("data-depth", "-30");
        const img = buat("img");
        img.src = m.foto;
        img.alt = m.namaLengkap;
        img.loading = "lazy";
        foto.appendChild(img);

        // bingkai emas berbentuk gunungan
        const garis = buat("div", "person-outline");
        garis.setAttribute("data-depth", "60");
        garis.innerHTML = '<svg viewBox="0 0 200 280" preserveAspectRatio="none"><path d="M100 2 C124 42 186 112 194 202 C198 242 182 268 158 278 L42 278 C18 268 2 242 6 202 C14 112 76 42 100 2Z"/><path d="M100 16 C120 52 174 116 182 200 C185 234 172 256 152 264 L48 264 C28 256 15 234 18 200 C26 116 80 52 100 16Z"/></svg>';

        tilt.appendChild(foto);
        tilt.appendChild(garis);
        frame.appendChild(tilt);
        blok.appendChild(frame);
      }

      blok.appendChild(buat("h3", "zoom person-name", m.namaLengkap));
      const info = buat("p", "zoom person-info");
      info.appendChild(document.createTextNode(m.keterangan));
      info.appendChild(document.createElement("br"));
      info.appendChild(document.createTextNode(m.orangTua));
      blok.appendChild(info);

      if (m.instagram) {
        const ig = buat("a", "zoom person-ig", "@" + m.instagram);
        ig.href = "https://instagram.com/" + encodeURIComponent(m.instagram);
        ig.target = "_blank";
        ig.rel = "noopener";
        blok.appendChild(ig);
      }
      wadah.appendChild(blok);
    });

    // save the date
    el("std-big").textContent  = tanggalTitik(C.tanggal);
    el("std-long").textContent = tanggalPanjang(C.tanggal);

    // acara
    const wadahAcara = el("acara-daftar");
    C.acara.forEach(function (a) {
      const kartu = buat("div", "zoom event-card");
      kartu.appendChild(buat("h3", "event-title", a.judul));
      kartu.appendChild(buat("p", "event-date", tanggalPanjang(a.tanggal || C.tanggal)));
      kartu.appendChild(buat("p", "event-time", a.jam));
      kartu.appendChild(buat("div", "event-divider"));
      kartu.appendChild(buat("p", "event-place", a.tempat));
      if (a.alamat) kartu.appendChild(buat("p", "event-address", a.alamat));

      if (a.peta) {
        const tautan = buat("a", "btn btn-ghost", "Lihat Lokasi");
        tautan.href = a.peta;
        tautan.target = "_blank";
        tautan.rel = "noopener";
        kartu.appendChild(tautan);
      }
      wadahAcara.appendChild(kartu);
    });

    // galeri — tiap kartu punya kedalaman 3D berbeda
    const kedalaman = [70, -40, 110, -20, 50, -60, 90];
    const wadahGaleri = el("galeri");
    (C.foto.galeri || []).forEach(function (src, i) {
      const item = buat("button", "zoom gallery-item");
      item.type = "button";
      item.setAttribute("aria-label", "Lihat foto " + (i + 1));
      item.dataset.src = src;

      const kartu = buat("div", "gallery-card");
      kartu.setAttribute("data-depth", String(kedalaman[i % kedalaman.length]));
      const img = buat("img");
      img.src = src;
      img.alt = "";
      img.loading = "lazy";
      kartu.appendChild(img);
      item.appendChild(kartu);
      wadahGaleri.appendChild(item);
    });

    // kado
    const rekening = (C.kado && C.kado.rekening) || [];
    if (rekening.length === 0) {
      el("kado-section").hidden = true;
    } else {
      el("kado-teks").textContent = C.kado.teks || "";
      const wadahKado = el("kado-daftar");
      rekening.forEach(function (r) {
        const kartu = buat("div", "zoom gift-card");
        kartu.appendChild(buat("p", "gift-bank", r.bank));
        kartu.appendChild(buat("p", "gift-number", r.nomor));
        kartu.appendChild(buat("p", "gift-name", "a.n. " + r.atasNama));
        const salin = buat("button", "btn btn-ghost", "Salin Nomor");
        salin.type = "button";
        salin.addEventListener("click", function () { salinTeks(r.nomor, salin); });
        kartu.appendChild(salin);
        wadahKado.appendChild(kartu);
      });
    }

    // penutup
    el("penutup-teks").textContent = C.penutup;
    el("penutup-nama").textContent = C.mempelai.map(function (m) { return m.namaPanggilan; }).join(" & ");
  }


  /* =================================================================
     2. NAMA TAMU DARI LINK (…/index.html?to=Nama)
     ================================================================= */
  function isiNamaTamu() {
    const dariLink = new URLSearchParams(window.location.search).get("to");
    el("guest-name").textContent = dariLink || C.tamuDefault;
  }

  isiHalaman();
  isiNamaTamu();
  gsap.registerPlugin(ScrollTrigger);
  // di HP, bar alamat Safari yang naik-turun tidak membuat animasi melompat
  ScrollTrigger.config({ ignoreMobileResize: true });


  /* =================================================================
     4. EFEK PARALLAX 3D
     Setiap elemen [data-tilt] adalah "panggung". Di dalamnya, elemen
     [data-depth] bergeser sesuai kedalamannya:
       angka positif = lebih dekat ke mata (bergerak lebih jauh)
       angka negatif = lebih jauh di belakang (bergerak berlawanan)
     Input: posisi mouse (laptop) atau kemiringan HP (gyroscope).
     Kalau tidak ada input, panggung bergoyang pelan sendiri.
     ================================================================= */
  const efek = {
    x: 0, y: 0,          // posisi sekarang (dihaluskan)
    tx: 0, ty: 0,        // posisi tujuan dari input
    terakhir: -9999,     // waktu input terakhir
    kuat: (C.efek3D && !kurangiGerak) ? (C.kekuatan || 1) : 0,
    cover: 1             // kedalaman cover, jadi 0 saat zoom masuk
  };

  const panggung = Array.from(document.querySelectorAll("[data-tilt]")).map(function (p) {
    return {
      el: p,
      rot: Number(p.dataset.rot) || 0,
      z: p.dataset.z === "on",
      terlihat: true,
      lapisan: Array.from(p.querySelectorAll("[data-depth]")).map(function (l) {
        return { el: l, d: Number(l.dataset.depth) || 0 };
      })
    };
  });

  // hanya hitung panggung yang sedang terlihat di layar (hemat baterai HP)
  if ("IntersectionObserver" in window) {
    const pengamat = new IntersectionObserver(function (entri) {
      entri.forEach(function (e) {
        const p = panggung.find(function (x) { return x.el === e.target; });
        if (p) p.terlihat = e.isIntersecting;
      });
    });
    panggung.forEach(function (p) { pengamat.observe(p.el); });
  }

  const batas = (v) => Math.max(-1, Math.min(1, v));

  window.addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch") return;
    efek.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    efek.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    efek.terakhir = performance.now();
  });

  function pasangGyro() {
    window.addEventListener("deviceorientation", function (e) {
      if (e.gamma === null) return;
      efek.tx = batas(e.gamma / 22);
      efek.ty = batas((e.beta - 45) / 22);
      efek.terakhir = performance.now();
    });
  }

  // iPhone wajib minta izin dulu, dan hanya boleh setelah tamu menekan tombol
  // iPhone TIDAK dimintai izin sensor gerak (supaya tidak muncul notifikasi izin).
  // Di iPhone, taman tetap bergoyang halus sendiri.
  function mintaIzinGyro() {
    if (typeof DeviceOrientationEvent !== "undefined" &&
        typeof DeviceOrientationEvent.requestPermission === "function") return;
    pasangGyro();
  }
  if (typeof DeviceOrientationEvent !== "undefined" &&
      typeof DeviceOrientationEvent.requestPermission !== "function") {
    pasangGyro();   // Android: langsung jalan
  }

  gsap.ticker.add(function () {
    if (!efek.kuat) return;

    let gx = efek.tx, gy = efek.ty;
    if (performance.now() - efek.terakhir > 2500) {
      const t = performance.now() / 1000;
      gx = Math.sin(t * 0.7) * 0.45;
      gy = Math.cos(t * 0.55) * 0.3;
    }
    efek.x += (gx - efek.x) * 0.06;
    efek.y += (gy - efek.y) * 0.06;

    panggung.forEach(function (p) {
      if (!p.terlihat) return;
      const k = efek.kuat * (p.z ? efek.cover : 1);

      if (p.rot) {
        const rx = (-efek.y * p.rot * k).toFixed(2);
        const ry = ( efek.x * p.rot * k).toFixed(2);
        p.el.style.transform = (p.z ? "" : "perspective(1200px) ") +
          "rotateX(" + rx + "deg) rotateY(" + ry + "deg)";
      }

      p.lapisan.forEach(function (l) {
        const geser = l.d * 0.09 * k;
        const z = p.z ? l.d * efek.cover : 0;
        l.el.style.transform = "translate3d(" + (efek.x * geser).toFixed(2) + "px," +
          (efek.y * geser).toFixed(2) + "px," + z.toFixed(1) + "px)";
      });
    });
  });


  /* =================================================================
     5. PANGGUNG TAMAN 3D
     Ada tiga panggung: cover, latar sepanjang halaman, dan penutup.
     Setiap panggung punya kamera sendiri (T):
       T bertambah = kamera maju,  T berkurang = kamera mundur.
     "jaga" = ukuran awal tiap lapisan dijaga tetap (cover & penutup),
     latar tidak dijaga supaya benda yang jauh tampak kecil (perspektif asli).
     ================================================================= */
  const P = 1000;                               // sama dengan perspective di CSS
  const daftarPanggung = [];

  /* panggung yang tidak terlihat "ditidurkan" (display:none) supaya memori HP lega */
  function aturAktif(p, aktif) {
    p.aktif = aktif;
    p.dunia.classList.toggle("tidur", !aktif);
    p.duniaLain.forEach(function (w) { w.classList.toggle("tidur", !aktif); });
  }

  function buatPanggung(wadah, dunia, opsi) {
    const p = {
      wadah: wadah,
      dunia: dunia,
      T: opsi.T || 0,
      tujuan: null,                              // kalau diisi, T mendekat pelan-pelan
      jaga: opsi.jaga !== false,
      miring: opsi.miring === undefined ? 1 : opsi.miring,
      aktif: true,
      duniaLain: opsi.duniaLain || [],
      lapis: Array.from(dunia.querySelectorAll(":scope > .g-layer")).concat(
        (opsi.duniaLain || []).reduce(function (a, w) { return a.concat(Array.from(w.querySelectorAll(":scope > .g-layer"))); }, [])
      ).map(function (l) {
        return { el: l, d: Number(l.dataset.z) || 0 };
      })
    };
    // HP tidak memakai 3D sungguhan: urutan depan-belakang diatur z-index
    if (HP) p.lapis.forEach(function (l) { l.el.style.zIndex = String(Math.round(l.d + 4000)); });
    if (opsi.amati !== false && "IntersectionObserver" in window) {
      new IntersectionObserver(function (e) { aturAktif(p, e[0].isIntersecting); }).observe(wadah);
    }
    daftarPanggung.push(p);
    return p;
  }

  gsap.ticker.add(function () {
    const k = efek.kuat;
    daftarPanggung.forEach(function (p) {
      if (!p.aktif) return;
      if (p.tujuan !== null) p.T += (p.tujuan - p.T) * 0.07;

      if (HP) {
        /* HP: proyeksi perspektif dihitung sendiri lalu dipakai sebagai
           scale 2D biasa. Hasilnya sama seperti 3D, tapi jauh lebih ringan. */
        const gx = efek.x * 14 * k * p.miring, gy = efek.y * 8 * k * p.miring;
        p.lapis.forEach(function (l) {
          const sisa = P - (l.d + p.T);
          const nyata = (p.jaga ? (P - l.d) : P) / Math.max(sisa, 1);   // besar tampak
          // lapisan yang sudah terlalu dekat (terlalu besar) atau terlalu jauh disembunyikan
          let op = Math.min(1, (4 - nyata) / 1.5, (nyata - 0.04) / 0.04);
          if (sisa <= 8) op = 0;
          if (op <= 0.01) { if (l.el.style.visibility !== "hidden") l.el.style.visibility = "hidden"; return; }
          l.el.style.visibility = "";
          const geser = p.jaga ? l.d * 0.06 * k : 0;
          const f = nyata;
          l.el.style.transform = "translate(" + (efek.x * geser + gx * (f - 1) * 0.3).toFixed(1) + "px," +
            (efek.y * geser + gy * (f - 1) * 0.3).toFixed(1) + "px) scale(" + f.toFixed(4) + ")";
          l.el.style.opacity = op.toFixed(3);
        });
        return;
      }

      p.dunia.style.transform = "rotateX(" + (-efek.y * 3 * k * p.miring).toFixed(2) + "deg) rotateY(" + (efek.x * 4 * k * p.miring).toFixed(2) + "deg)";
      p.duniaLain.forEach(function (w) { w.style.transform = p.dunia.style.transform; });

      p.lapis.forEach(function (l) {
        const z = l.d + p.T;
        const sisa = P - z;                     // jarak lapisan ke mata
        if (sisa <= 8) { l.el.style.visibility = "hidden"; return; }
        l.el.style.visibility = "";
        const skala = p.jaga ? (P - l.d) / P : 1;
        const geser = p.jaga ? l.d * 0.06 * k : 0;
        l.el.style.transform = "translate3d(" + (efek.x * geser).toFixed(2) + "px," + (efek.y * geser).toFixed(2) +
          "px," + z.toFixed(1) + "px) scale(" + skala.toFixed(4) + ")";
        l.el.style.opacity = Math.min(1, Math.max(0, (sisa - 30) / 160)).toFixed(3);
      });
    });
  });

  const kilau = el("garden-flash");
  const cover = buatPanggung(el("cover"), el("garden-world"), { T: -320 });
  const latar = buatPanggung(el("taman-latar"), el("latar-dunia"), { jaga: false, miring: 0.6, amati: false, duniaLain: [el("latar-lantai")].filter(Boolean) });
  const penutup = buatPanggung(el("penutup"), el("tutup-dunia"), { T: 950 });
  aturAktif(latar, false);

  // animasi pembuka: kamera maju pelan, taman "tumbuh"
  window.TAMAN.hidupkan();
  gsap.timeline({ defaults: { ease: "expo.out" } })
    .to(cover, { T: 0, duration: 3.2, ease: "power3.out" }, 0)
    .from("#lapis-gapura .g-item img",    { yPercent: 25, opacity: 0, duration: 1.8 }, 0.2)
    .from("#lapis-gunungan .g-item img",  { yPercent: 40, opacity: 0, duration: 1.6 }, 0.5)
    .from("#lapis-penjor .g-item",        { opacity: 0, duration: 1.6, stagger: 0.1 }, 0.4)
    .from("#lapis-semak .g-item img, #lapis-bunga-depan .g-item img", { scale: 0.4, yPercent: 30, opacity: 0, duration: 1.4, stagger: 0.04 }, 0.6)
    .from(".cover-text > *", { y: 24, opacity: 0, duration: 1.2, stagger: 0.12 }, 0.9)
    .from(".cover-card", { y: 30, opacity: 0, duration: 1.2 }, 1.3);


  /* =================================================================
     6. BUKA UNDANGAN — berjalan masuk menembus gapura
     ================================================================= */
  const tombolBuka = document.querySelector(".btn-open");
  let sudahDibuka = false;
  let pinTaman = null;

  function siapkanMasukGapura() {
    pinTaman = gsap.timeline({
      scrollTrigger: { trigger: "#cover", start: "top top", end: "+=230%", pin: true, scrub: 1 }
    })
      .to(".cover-text", { opacity: 0, y: -40, duration: 0.12 }, 0)
      .to(".cover-card", { opacity: 0, y: 40, duration: 0.1 }, 0)
      .fromTo(cover, { T: 0 }, { T: 1170, ease: "power2.in", duration: 1 }, 0)
      .to(kilau, { opacity: 1, ease: "none", duration: 0.14 }, 0.86);
  }

  /* latar taman: kamera berjalan sesuai posisi scroll (dari hero sampai penutup) */
  function siapkanLatar() {
    const wadahLatar = el("taman-latar");
    ScrollTrigger.create({
      trigger: "#hero",
      start: "top top",
      endTrigger: "#penutup",
      end: "top top",
      onUpdate: function (st) { latar.tujuan = st.progress * 1900; },
      onToggle: function (st) {
        aturAktif(latar, st.isActive);
        wadahLatar.classList.toggle("aktif", st.isActive);
      }
    });
  }

  /* penutup: kamera mundur keluar dari pintu gapura, lalu pintu menutup */
  function siapkanPenutup() {
    gsap.set(".daun-pintu--kiri",  { rotationY: 80 });
    gsap.set(".daun-pintu--kanan", { rotationY: -80 });
    gsap.set(".penutup-teks > *",  { opacity: 0, y: 24 });

    gsap.timeline({
      scrollTrigger: { trigger: "#penutup", start: "top top", end: "+=260%", pin: true, scrub: 1 }
    })
      .fromTo(penutup, { T: 950 }, { T: -120, ease: "power2.out", duration: 1 }, 0)
      .to(".daun-pintu--kiri",  { rotationY: 0, ease: "power2.inOut", duration: 0.45 }, 0.45)
      .to(".daun-pintu--kanan", { rotationY: 0, ease: "power2.inOut", duration: 0.45 }, 0.45)
      .to(".cahaya--pintu",     { opacity: 0, duration: 0.3 }, 0.65)
      .to(".penutup-teks > *",  { opacity: 1, y: 0, stagger: 0.06, duration: 0.2 }, 0.8);
  }

  // gulir otomatis: berjalan masuk gapura, lalu turun ke hero
  let sedangBerjalan = null;
  function jalanMasuk() {
    if (sedangBerjalan) sedangBerjalan.kill();
    const akhir = pinTaman.scrollTrigger.end;
    const gulir = { y: window.scrollY };
    const geser = function () { window.scrollTo(0, gulir.y); ScrollTrigger.update(); };
    sedangBerjalan = gsap.timeline({ onComplete: munculkanHero })
      .to(gulir, { y: akhir, duration: 4.2 * Math.max(0.3, 1 - window.scrollY / akhir), ease: "power1.inOut", onUpdate: geser })
      .to(gulir, { y: akhir + window.innerHeight, duration: 1, ease: "power2.inOut", onUpdate: geser });
  }

  // kalau tamu menyentuh / scroll sendiri, gulir otomatis berhenti
  ["wheel", "touchstart"].forEach(function (ev) {
    window.addEventListener(ev, function () {
      if (sedangBerjalan && sedangBerjalan.progress() > 0.05) { sedangBerjalan.kill(); sedangBerjalan = null; }
    }, { passive: true });
  });

  tombolBuka.addEventListener("click", function () {
    // sudah pernah dibuka (tamu scroll balik ke atas): cukup jalan masuk lagi
    if (sudahDibuka) { jalanMasuk(); return; }
    sudahDibuka = true;

    mintaIzinGyro();
    if (adaMusik) { putarMusik(); tombolMusik.classList.add("show"); }

    document.body.classList.remove("locked");
    window.scrollTo(0, 0);
    gsap.killTweensOf(cover);
    cover.T = 0;

    if (kurangiGerak) {
      animasiScroll();
      ScrollTrigger.refresh();
      el("hero").scrollIntoView();
      return;
    }

    siapkanMasukGapura();
    animasiScroll();
    siapkanLatar();
    siapkanPenutup();
    ScrollTrigger.refresh();
    jalanMasuk();
  });

  function munculkanHero() {
    gsap.from(".hero-text > *", {
      y: 40, opacity: 0, filter: kabur(6),
      duration: 1.4, ease: "expo.out", stagger: 0.12
    });
  }


  /* =================================================================
     7. ANIMASI SAAT SCROLL
     ================================================================= */
  function animasiScroll() {
    if (kurangiGerak) {
      gsap.set("#std-portal", { opacity: 0 });
      return;
    }

    // a1. setiap panel muncul pelan: fade + blur + sedikit naik
    gsap.utils.toArray("main > .section").forEach(function (panel) {
      gsap.fromTo(panel,
        { opacity: 0, y: 70, scale: 0.96, filter: kabur(12) },
        {
          opacity: 1, y: 0, scale: 1, filter: kabur(0),
          duration: 1.2, ease: "power3.out",
          scrollTrigger: { trigger: panel, start: "top 92%", toggleActions: "play none none reverse" }
        });
    });

    // a2. isi panel (tulisan, foto, kartu, form) muncul satu per satu
    const isiPanel = gsap.utils.toArray(
      ".section > .eyebrow, .section > .section-title, .section > .section-desc, .section > .rule, " +
      ".quote-arabic, .quote-text, .quote-source, " +
      ".person-frame, .person-name, .person-info, .person-ig, .couple-amp, " +
      ".event-card, .event-card > *, .gift-card, .gift-card > *, " +
      ".rsvp-form > *, .rsvp-list, .rsvp-catatan"
    );
    gsap.set(isiPanel, { opacity: 0, y: 26, filter: kabur(8) });
    ScrollTrigger.batch(isiPanel, {
      start: "top 92%",
      onEnter: function (kumpulan) {
        gsap.to(kumpulan, { opacity: 1, y: 0, filter: kabur(0), duration: 1, ease: "power2.out", stagger: 0.09, overwrite: true });
      },
      onLeaveBack: function (kumpulan) {
        gsap.to(kumpulan, { opacity: 0, y: 26, filter: kabur(8), duration: 0.4, overwrite: true });
      }
    });

    // a3. foto galeri: fade + blur saja (geraknya sudah diatur parallax)
    const fotoGaleri = gsap.utils.toArray(".gallery-card");
    gsap.set(fotoGaleri, { opacity: 0, filter: kabur(10) });
    ScrollTrigger.batch(fotoGaleri, {
      start: "top 95%",
      onEnter: function (k) { gsap.to(k, { opacity: 1, filter: kabur(0), duration: 1.1, stagger: 0.12, overwrite: true }); },
      onLeaveBack: function (k) { gsap.to(k, { opacity: 0, filter: kabur(10), duration: 0.4, overwrite: true }); }
    });

    // b. hero: foto pelan-pelan zoom & turun saat discroll
    gsap.to(".hero-media", {
      scale: 1.3, yPercent: 14, ease: "none",
      scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true }
    });
    gsap.to(".hero-text", {
      opacity: 0, ease: "none",
      scrollTrigger: { trigger: "#hero", start: "20% top", end: "70% top", scrub: true }
    });

    // c. foto mempelai: zoom-in di dalam bingkai
    gsap.utils.toArray(".person-photo img").forEach(function (img) {
      gsap.fromTo(img, { scale: 1 }, {
        scale: 1.25, ease: "none",
        scrollTrigger: { trigger: img, start: "top bottom", end: "bottom top", scrub: true }
      });
    });

    // d. galeri: tiap foto bergerak dengan kecepatan berbeda
    const kecepatan = [1, -0.6, 0.8, -1, 0.5, -0.8, 1];
    gsap.utils.toArray(".gallery-item").forEach(function (item, i) {
      const v = kecepatan[i % kecepatan.length] * 30;
      gsap.fromTo(item, { y: v }, {
        y: -v, ease: "none",
        scrollTrigger: { trigger: "#galeri", start: "top bottom", end: "bottom top", scrub: true }
      });
      const img = item.querySelector("img");
      gsap.fromTo(img, { yPercent: -6 }, {
        yPercent: 6, ease: "none",
        scrollTrigger: { trigger: item, start: "top bottom", end: "bottom top", scrub: true }
      });
    });

    // e. save the date: zoom menembus lengkung, hitung mundur muncul di baliknya
    gsap.set("#std-reveal", { opacity: 0, scale: 0.6 });
    gsap.timeline({
      scrollTrigger: { trigger: "#std", start: "top top", end: "+=170%", pin: true, scrub: 0.8 }
    })
      .to("#std-portal", { scale: HP ? 7 : 16, ease: "power2.in", duration: 1 })
      .to("#std-portal", { opacity: 0, duration: 0.2 }, 0.75)
      .to("#std-reveal", { opacity: 1, scale: 1, ease: "power2.out", duration: 0.45 }, 0.7)
      .from("#std-reveal > *, .countdown > div", { opacity: 0, y: 20, filter: kabur(6), stagger: 0.03, duration: 0.2 }, 0.75);
  }


  /* =================================================================
     8. HITUNG MUNDUR & SIMPAN KE KALENDER
     ================================================================= */
  const jamMulai = C.jamMulai || "09:00";
  const waktuAcara = new Date(C.tanggal + "T" + jamMulai + ":00");
  const angka = {};
  document.querySelectorAll("[data-cd]").forEach(function (s) { angka[s.dataset.cd] = s; });

  function hitungMundur() {
    let sisa = Math.max(0, waktuAcara - new Date()) / 1000;
    const hari  = Math.floor(sisa / 86400); sisa -= hari * 86400;
    const jam   = Math.floor(sisa / 3600);  sisa -= jam * 3600;
    const menit = Math.floor(sisa / 60);
    const detik = Math.floor(sisa - menit * 60);
    angka.hari.textContent  = hari;
    angka.jam.textContent   = String(jam).padStart(2, "0");
    angka.menit.textContent = String(menit).padStart(2, "0");
    angka.detik.textContent = String(detik).padStart(2, "0");
  }
  hitungMundur();
  setInterval(hitungMundur, 1000);

  (function linkKalender() {
    const pad = (n) => String(n).padStart(2, "0");
    const fmt = (d) => d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + "T" +
                       pad(d.getHours()) + pad(d.getMinutes()) + "00";
    const selesai = new Date(waktuAcara.getTime() + 4 * 3600 * 1000);
    const acara1 = C.acara[0] || {};
    const p = new URLSearchParams({
      action: "TEMPLATE",
      text: C.judulHalaman,
      dates: fmt(waktuAcara) + "/" + fmt(selesai),
      location: [acara1.tempat, acara1.alamat].filter(Boolean).join(", ")
    });
    el("btn-kalender").href = "https://calendar.google.com/calendar/render?" + p.toString();
  })();


  /* =================================================================
     9. GALERI LIGHTBOX, KADO, MUSIK
     ================================================================= */
  const lightbox = el("lightbox");
  const lightboxImg = el("lightbox-img");

  el("galeri").addEventListener("click", function (e) {
    const item = e.target.closest(".gallery-item");
    if (!item) return;
    lightboxImg.src = item.dataset.src;
    lightbox.hidden = false;
    gsap.fromTo(lightboxImg, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: "expo.out" });
  });
  function tutupLightbox() { lightbox.hidden = true; }
  lightbox.addEventListener("click", function (e) {
    if (e.target !== lightboxImg) tutupLightbox();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") tutupLightbox();
  });

  function salinTeks(teks, tombol) {
    const beres = function () {
      const asli = tombol.textContent;
      tombol.textContent = "Tersalin ✓";
      setTimeout(function () { tombol.textContent = asli; }, 1800);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(teks).then(beres).catch(function () {});
    } else {
      const t = document.createElement("textarea");
      t.value = teks;
      document.body.appendChild(t);
      t.select();
      try { document.execCommand("copy"); beres(); } catch (err) {}
      t.remove();
    }
  }

  const musik = el("musik");
  const tombolMusik = document.querySelector(".btn-music");
  const adaMusik = Boolean(C.musik);
  if (adaMusik) { musik.src = C.musik; musik.volume = 0.5; }

  function putarMusik() {
    musik.play().then(function () {
      tombolMusik.classList.add("playing");
    }).catch(function () {});
  }
  function jedaMusik() {
    musik.pause();
    tombolMusik.classList.remove("playing");
  }
  tombolMusik.addEventListener("click", function () {
    if (musik.paused) { putarMusik(); } else { jedaMusik(); }
  });


  /* =================================================================
     10. UCAPAN & KEHADIRAN
     ================================================================= */
  const urlAPI   = (C.rsvp && C.rsvp.urlAPI) || "";
  const modeDemo = !urlAPI;

  const daftar      = el("rsvp-list");
  const tombolKirim = document.querySelector(".btn-rsvp");
  const status      = el("rsvp-status");
  const ucapanDemo  = (C.ucapanContoh || []).slice();

  function infoDaftar(teks) {
    daftar.textContent = "";
    daftar.appendChild(buat("p", "rsvp-info", teks));
  }

  function tampilkanUcapan(data) {
    if (!data || data.length === 0) { infoDaftar("Belum ada ucapan."); return; }
    daftar.textContent = "";
    data.forEach(function (d) {
      const item = buat("div", "rsvp-item");
      item.appendChild(buat("p", "rsvp-nama",  String(d.nama  || "")));
      item.appendChild(buat("p", "rsvp-hadir", String(d.hadir || "")));
      item.appendChild(buat("p", "rsvp-pesan", String(d.pesan || "")));
      daftar.appendChild(item);
    });
  }

  function muatUcapan() {
    if (modeDemo) { tampilkanUcapan(ucapanDemo); return; }
    fetch(urlAPI)
      .then(function (res) { return res.json(); })
      .then(function (data) { tampilkanUcapan(data.reverse()); })
      .catch(function () { infoDaftar("Gagal memuat ucapan."); });
  }

  if (modeDemo) el("rsvp-catatan").hidden = false;
  muatUcapan();

  tombolKirim.addEventListener("click", function () {
    const nama  = el("rsvp-nama").value.trim();
    const hadir = el("rsvp-hadir").value;
    const pesan = el("rsvp-pesan").value.trim();

    if (!nama || !hadir || !pesan) {
      status.textContent = "Nama, kehadiran, dan ucapan wajib diisi ya.";
      return;
    }
    status.textContent = "";

    function bersihkanForm() {
      el("rsvp-nama").value = "";
      el("rsvp-hadir").value = "";
      el("rsvp-pesan").value = "";
    }

    if (modeDemo) {
      ucapanDemo.unshift({ nama: nama, hadir: hadir, pesan: pesan });
      bersihkanForm();
      muatUcapan();
      status.textContent = "Terima kasih! (mode demo)";
      return;
    }

    tombolKirim.disabled = true;
    tombolKirim.textContent = "Mengirim...";

    fetch(urlAPI, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ nama: nama, hadir: hadir, pesan: pesan })
    })
      .then(function () {
        bersihkanForm();
        status.textContent = "Terima kasih atas ucapan dan doanya.";
        muatUcapan();
      })
      .catch(function () { status.textContent = "Gagal mengirim, coba lagi ya."; })
      .finally(function () {
        tombolKirim.disabled = false;
        tombolKirim.textContent = "Kirim Ucapan";
      });
  });

})();
