/* =====================================================================
   taman.js — menyusun taman Jawa di halaman pembuka.

   Semua gambar taman ada di folder asset/taman/ (format .webp).
   MAU PAKAI DESAIN SENDIRI? Timpa file di sana dengan nama yang sama
   (PNG transparan juga boleh, tinggal ganti akhiran di ASET di bawah).

   Posisi memakai satuan "u" (lihat --u di style.css):
     x = jarak dari tengah layar (minus = kiri, plus = kanan)
     y = jarak dari bawah layar
     t = tinggi gambar
   ===================================================================== */

(function () {
  "use strict";

  /* ---------- DAFTAR GAMBAR ---------- */
  const F = "asset/taman/";
  const ASET = {
    gapura:     F + "gapura.webp",      // setengah kiri (kanan dibalik otomatis)
    penjor:     F + "penjor.webp",
    gunungan:   F + "gunungan.webp",
    pohon:      [F + "pohon-1.webp", F + "pohon-2.webp", F + "pohon-3.webp"],
    semak:      [F + "semak-1.webp", F + "semak-2.webp", F + "semak-3.webp"],
    bungaDepan: [F + "bunga-depan-1.webp", F + "bunga-depan-2.webp"],
    bukit:      F + "bukit.webp",
    rumput:     F + "rumput.webp",
    jalan:      F + "jalan.webp",
    paduraksa:  F + "paduraksa.webp",   // gapura beratap untuk penutup
    pintu:      F + "pintu.webp"        // daun pintu kiri (kanan dibalik otomatis)
  };

  const $ = (id) => document.getElementById(id);
  // HP: hiasan dikurangi supaya memori iPhone tidak habis
  const HP = window.matchMedia("(max-width: 760px), (pointer: coarse)").matches;

  /* menaruh gambar di lapisan dengan posisi satuan u */
  function taruh(lapisan, src, x, y, t, opsi) {
    opsi = opsi || {};
    const d = document.createElement("div");
    d.className = "g-item" + (opsi.kelas ? " " + opsi.kelas : "");
    d.style.left = "calc(50% + " + x + " * var(--u))";
    d.style.bottom = "calc(" + y + " * var(--u))";
    d.style.height = "calc(" + t + " * var(--u))";
    if (opsi.cermin) d.style.setProperty("--cermin", "-1");
    if (opsi.tunda !== undefined) d.style.setProperty("--tunda", opsi.tunda + "s");
    const img = document.createElement("img");
    img.src = src;
    img.alt = "";
    img.decoding = "async";
    img.draggable = false;
    d.appendChild(img);
    lapisan.appendChild(d);
    return d;
  }


  /* ---------- KUPU-KUPU (sayap bergradasi + urat) ---------- */
  function kupu(w) {
    const urat = '<path d="M20 15 L6 6 M20 15 L4 12 M20 15 L9 17 M20 18 L10 26 M20 18 L15 28" stroke="' + w.tepi + '" stroke-width=".6" fill="none" opacity=".8"/>';
    const titik = '<circle cx="5" cy="7" r=".8" fill="#fff"/><circle cx="3.6" cy="10" r=".7" fill="#fff"/><circle cx="11" cy="28" r=".7" fill="#fff"/>';
    const sayap = function (kelas, cermin) {
      return '<g class="sayap ' + kelas + '"' + (cermin ? ' transform="translate(40 0) scale(-1 1)"' : "") + '>' +
        '<path d="M20 15 C12 -1 0 2 2 12 C3 17 12 18 20 15Z" fill="url(#ka' + w.id + ')" stroke="' + w.tepi + '" stroke-width="1.6"/>' +
        '<path d="M20 17 C11 19 5 28 11 30 C16 31 19 24 20 17Z" fill="url(#kb' + w.id + ')" stroke="' + w.tepi + '" stroke-width="1.4"/>' +
        urat + titik + '</g>';
    };
    return '<svg class="kupu" viewBox="0 0 40 32">' +
      '<defs><radialGradient id="ka' + w.id + '" cx="90%" cy="80%" r="100%"><stop offset="0" stop-color="' + w.terang + '"/><stop offset="1" stop-color="' + w.utama + '"/></radialGradient>' +
      '<radialGradient id="kb' + w.id + '" cx="90%" cy="10%" r="100%"><stop offset="0" stop-color="' + w.terang + '"/><stop offset="1" stop-color="' + w.utama + '"/></radialGradient></defs>' +
      sayap("sayap-kiri", false) + sayap("sayap-kanan", true) +
      '<ellipse cx="20" cy="17" rx="1.2" ry="7" fill="#2A1E14"/>' +
      '<path d="M20 10 q-3 -5 -5 -6 M20 10 q3 -5 5 -6" stroke="#2A1E14" stroke-width=".7" fill="none"/>' +
      '</svg>';
  }

  function burung() {
    return '<svg class="burung" viewBox="0 0 40 16"><path d="M0 7 Q8 1 16 6 Q19 8 20 9 Q21 8 24 6 Q32 1 40 7 Q31 4 24 8 Q21 10 20 11 Q19 10 16 8 Q9 4 0 7Z" fill="#4A3A2C"/></svg>';
  }


  /* =================================================================
     1. TAMAN DI COVER (gapura candi bentar)
     ================================================================= */
  function susunCover() {
    // bukit jauh berkabut
    const bukit = document.createElement("img");
    bukit.className = "bukit";
    bukit.src = ASET.bukit;
    bukit.alt = "";
    $("lapis-bukit").appendChild(bukit);

    // pohon di belakang gapura (makin ke pinggir untuk layar lebar)
    const lp = $("lapis-pohon");
    [[-27, 0], [27, 1], [-50, 2], [50, 0], [-74, 1], [74, 2]].slice(0, HP ? 4 : 6).forEach(function (p, i) {
      taruh(lp, ASET.pohon[p[1]], p[0], 11, 60 - Math.abs(p[0]) * 0.06, { kelas: "goyang-pohon", tunda: -i * 0.9, cermin: i % 2 });
    });

    // cahaya di balik celah gapura (tujuan kamera)
    $("lapis-cahaya").innerHTML = '<div class="cahaya"></div>';

    // tanah, jalan setapak, gapura
    const lg = $("lapis-gapura");
    lg.innerHTML = '<img class="rumput" src="' + ASET.rumput + '" alt=""><img class="jalan" src="' + ASET.jalan + '" alt="">';
    taruh(lg, ASET.gapura, -13.3, 12, 48, { kelas: "gapura" });
    taruh(lg, ASET.gapura, 13.3, 12, 48, { kelas: "gapura", cermin: true });

    // sinar matahari dari celah gapura
    $("lapis-sinar").innerHTML = '<div class="sinar"></div><div class="kabut"></div>';

    // gunungan wayang
    const lw = $("lapis-gunungan");
    taruh(lw, ASET.gunungan, -13.5, 5.5, 27, { kelas: "goyang-gunungan" });
    taruh(lw, ASET.gunungan, 13.5, 5.5, 27, { kelas: "goyang-gunungan", tunda: -1.6 });

    // penjor (ujungnya melengkung ke arah gapura)
    const lj = $("lapis-penjor");
    taruh(lj, ASET.penjor, -21, 4, 76, { kelas: "goyang-penjor", cermin: true });
    taruh(lj, ASET.penjor, 21, 4, 76, { kelas: "goyang-penjor", tunda: -2.1 });
    taruh(lj, ASET.penjor, -44, 4, 70, { kelas: "goyang-penjor layar-lebar", cermin: true, tunda: -1 });
    taruh(lj, ASET.penjor, 44, 4, 70, { kelas: "goyang-penjor layar-lebar", tunda: -3 });

    // semak bunga berjejer
    const ls = $("lapis-semak");
    for (let i = -5; i <= 5; i++) {
      if (i === 0 || (HP && Math.abs(i) > 3)) continue;
      taruh(ls, ASET.semak[(i + 5) % 3], i * 15 + (i > 0 ? -2 : 2), -1.5, 14 + (Math.abs(i) % 2) * 3, { kelas: "goyang-semak", tunda: i * 0.7, cermin: i < 0 });
    }

    // bunga besar paling depan (sengaja agak blur, seperti foto lensa kamera)
    const ld = $("lapis-bunga-depan");
    taruh(ld, ASET.bungaDepan[0], -23, -5, 25, { kelas: "goyang-semak" });
    taruh(ld, ASET.bungaDepan[1], 23, -5, 25, { kelas: "goyang-semak", cermin: true, tunda: -1.3 });
    taruh(ld, ASET.bungaDepan[1], -60, -5, 24, { kelas: "goyang-semak layar-lebar" });
    taruh(ld, ASET.bungaDepan[0], 60, -5, 24, { kelas: "goyang-semak layar-lebar", cermin: true });

    // kupu-kupu
    const lk = $("lapis-kupu");
    [
      { id: 1, utama: "#D9761E", terang: "#F6B04A", tepi: "#1E140C" },   // raja (monarch)
      { id: 2, utama: "#EFE3B8", terang: "#FFFBEA", tepi: "#3A2E1E" },   // putih kekuningan
      { id: 3, utama: "#3E78B8", terang: "#9CC8EE", tepi: "#14202E" },   // biru
      { id: 4, utama: "#D9761E", terang: "#F6B04A", tepi: "#1E140C" },
      { id: 5, utama: "#E9C24A", terang: "#FFF0A8", tepi: "#2A1E0C" }    // kuning
    ].slice(0, HP ? 3 : 5).forEach(function (w) {
      const k = document.createElement("div");
      k.className = "kupu-wadah";
      k.innerHTML = kupu(w);
      lk.appendChild(k);
    });

    // burung
    const lb = $("lapis-burung");
    for (let i = 0; i < (HP ? 2 : 5); i++) {
      const b = document.createElement("div");
      b.className = "burung-wadah";
      b.innerHTML = burung();
      lb.appendChild(b);
    }

    // debu cahaya melayang (bokeh)
    const ldb = $("lapis-debu");
    for (let i = 0; i < (HP ? 8 : 22); i++) {
      const s = document.createElement("span");
      s.className = "debu";
      ldb.appendChild(s);
    }

    // kelopak bunga berjatuhan
    for (let i = 0; i < (HP ? 4 : 10); i++) {
      const k = document.createElement("span");
      k.className = "kelopak";
      ldb.appendChild(k);
    }
  }

  /* =================================================================
     2. TAMAN DI PENUTUP (gapura paduraksa + pintu kayu yang menutup)
     Ukuran pintu dihitung dari gambar paduraksa (400 × 560):
     lubang pintu x 136–264, tinggi 300 dari bawah.
     ================================================================= */
  function susunPenutup() {
    const TINGGI = 54;                  // tinggi gapura (u)
    const s = TINGGI / 560;             // 1 satuan gambar = s u
    const DASAR = 10;                   // jarak gapura dari bawah (u)

    const lp = $("tutup-pohon");
    [[-26, 0], [26, 1], [-50, 2], [50, 0], [-74, 1], [74, 2]].slice(0, HP ? 4 : 6).forEach(function (p, i) {
      taruh(lp, ASET.pohon[p[1]], p[0], 9, 60, { kelas: "goyang-pohon", tunda: -i * 0.8, cermin: i % 2 === 0 });
    });

    $("tutup-cahaya").innerHTML = '<div class="cahaya cahaya--pintu"></div>';

    const lg = $("tutup-gapura");
    lg.innerHTML = '<img class="rumput" src="' + ASET.rumput + '" alt=""><img class="jalan" src="' + ASET.jalan + '" alt="">';

    // pintu (di belakang gambar gapura supaya tepinya tertutup kusen)
    const pintu = document.createElement("div");
    pintu.className = "pintu-wadah";
    pintu.style.left = "calc(50% - " + (64 * s) + " * var(--u))";
    pintu.style.width = "calc(" + (128 * s) + " * var(--u))";
    pintu.style.height = "calc(" + (300 * s) + " * var(--u))";
    pintu.style.bottom = "calc(" + DASAR + " * var(--u))";
    pintu.innerHTML =
      '<div class="daun-pintu daun-pintu--kiri"  style="background-image:url(' + ASET.pintu + ')"></div>' +
      '<div class="daun-pintu daun-pintu--kanan"><div style="background-image:url(' + ASET.pintu + ')"></div></div>';
    lg.appendChild(pintu);
    taruh(lg, ASET.paduraksa, 0, DASAR, TINGGI, { kelas: "paduraksa" });

    $("tutup-sinar").innerHTML = '<div class="kabut"></div>';

    const lj = $("tutup-penjor");
    taruh(lj, ASET.penjor, -26, 3, 78, { kelas: "goyang-penjor", cermin: true });
    taruh(lj, ASET.penjor, 26, 3, 78, { kelas: "goyang-penjor", tunda: -2 });
    taruh(lj, ASET.gunungan, -16, 4, 22, { kelas: "goyang-gunungan" });
    taruh(lj, ASET.gunungan, 16, 4, 22, { kelas: "goyang-gunungan", tunda: -1.4 });
    taruh(lj, ASET.penjor, -46, 3, 72, { kelas: "goyang-penjor layar-lebar", cermin: true, tunda: -1 });
    taruh(lj, ASET.penjor, 46, 3, 72, { kelas: "goyang-penjor layar-lebar", tunda: -3 });

    const ls = $("tutup-semak");
    for (let i = -5; i <= 5; i++) {
      if (i === 0 || (HP && Math.abs(i) > 3)) continue;
      taruh(ls, ASET.semak[(i + 6) % 3], i * 15 + (i > 0 ? -1 : 1), -1.5, 15 + (Math.abs(i) % 2) * 3, { kelas: "goyang-semak", tunda: i * 0.6, cermin: i > 0 });
    }

    const ld = $("tutup-bunga-depan");
    taruh(ld, ASET.bungaDepan[1], -24, -5, 25, { kelas: "goyang-semak" });
    taruh(ld, ASET.bungaDepan[0], 24, -5, 25, { kelas: "goyang-semak", cermin: true, tunda: -1 });
    taruh(ld, ASET.bungaDepan[0], -60, -5, 24, { kelas: "goyang-semak layar-lebar" });
    taruh(ld, ASET.bungaDepan[1], 60, -5, 24, { kelas: "goyang-semak layar-lebar", cermin: true });

    const ldb = $("tutup-debu");
    for (let i = 0; i < (HP ? 6 : 14); i++) {
      const d = document.createElement("span");
      d.className = "debu";
      ldb.appendChild(d);
    }
  }


  /* =================================================================
     3. LATAR TAMAN SEPANJANG HALAMAN
     Jalan setapak lurus ke dalam taman. Di kiri-kanannya berjajar
     penjor, gunungan, semak bunga, dan pohon pada kedalaman berbeda.
     Saat halaman di-scroll, kamera berjalan maju di jalan ini.
     ================================================================= */
  function susunLatar() {
    const dunia = $("latar-dunia");

    function lapis(z, kelas) {
      const l = document.createElement("div");
      l.className = "g-layer" + (kelas ? " " + kelas : "");
      l.dataset.z = String(z);
      dunia.appendChild(l);
      return l;
    }

    // bukit & pohon jauh di ujung jalan
    const lb = lapis(-2600);
    const bukit = document.createElement("img");
    bukit.className = "bukit bukit--latar";
    bukit.src = ASET.bukit;
    bukit.alt = "";
    lb.appendChild(bukit);

    const lpj = lapis(-2300, "latar-jauh");
    for (let i = -6; i <= 6; i++) {
      taruh(lpj, ASET.pohon[(i + 9) % 3], i * 30, 0, 150, { cermin: i % 2 === 0 });
    }

    // lantai rumput & jalan batu.
    // Laptop: bidang datar 3D di "dunia" terpisah.
    // HP: cukup gambar 2D diam (bidang 3D raksasa membuat iPhone kehabisan memori).
    if (HP) {
      const l2 = document.createElement("div");
      l2.className = "lantai-2d";
      l2.innerHTML = '<div class="lantai-2d-jalan"></div>';
      $("taman-latar").insertBefore(l2, dunia);
    } else {
      const duniaLantai = document.createElement("div");
      duniaLantai.className = "garden-world";
      duniaLantai.id = "latar-lantai";
      $("taman-latar").insertBefore(duniaLantai, dunia);
      const lLantai = document.createElement("div");
      lLantai.className = "g-layer g-lantai";
      lLantai.dataset.z = "0";
      lLantai.innerHTML = '<div class="lantai"><div class="lantai-jalan"></div></div>';
      duniaLantai.appendChild(lLantai);
    }

    // deretan hiasan di kiri-kanan jalan, makin jauh makin dalam
    for (let k = 0; k < (HP ? 5 : 9); k++) {
      const z = 150 - k * (HP ? 450 : 260);
      const l = lapis(z);
      const genap = k % 2 === 0;
      taruh(l, ASET.penjor, -30, 0, 80, { kelas: "goyang-penjor", cermin: true, tunda: -k * 0.7 });
      taruh(l, ASET.penjor, 30, 0, 80, { kelas: "goyang-penjor", tunda: -k * 0.9 });
      taruh(l, ASET.semak[k % 3], -20, -1, 16, { kelas: "goyang-semak", tunda: -k * 0.4 });
      taruh(l, ASET.semak[(k + 1) % 3], 20, -1, 16, { kelas: "goyang-semak", cermin: true, tunda: -k * 0.5 });
      if (genap && !HP) {
        taruh(l, ASET.gunungan, -40, 0, 26, { kelas: "goyang-gunungan", tunda: -k });
        taruh(l, ASET.gunungan, 40, 0, 26, { kelas: "goyang-gunungan", tunda: -k * 1.3 });
      }
      taruh(l, ASET.pohon[k % 3], genap ? -60 : 60, 0, 88, { kelas: "goyang-pohon", cermin: genap, tunda: -k });
      if (k % 3 === 1) taruh(l, ASET.pohon[(k + 1) % 3], genap ? 84 : -84, 0, 84, { kelas: "goyang-pohon layar-lebar", cermin: !genap, tunda: -k * 1.2 });
    }

    // debu cahaya & kupu-kupu yang ikut menemani
    const ldb = document.createElement("div");
    ldb.className = "latar-debu";
    $("taman-latar").appendChild(ldb);
    for (let i = 0; i < (HP ? 6 : 16); i++) {
      const d = document.createElement("span");
      d.className = "debu";
      ldb.appendChild(d);
    }
  }

  susunCover();
  susunPenutup();
  susunLatar();


  /* =================================================================
     GERAK KUPU-KUPU, BURUNG, DEBU, KELOPAK (pakai GSAP)
     ================================================================= */
  function hidupkan() {
    const kurangiGerak = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (kurangiGerak || typeof gsap === "undefined") return;

    const rnd = gsap.utils.random;

    // kupu-kupu: terbang berkelok di antara bunga
    document.querySelectorAll(".kupu-wadah").forEach(function (k, i) {
      gsap.set(k, { x: rnd(0.1, 0.9) * window.innerWidth, y: window.innerHeight * rnd(0.55, 0.85), scale: rnd(0.8, 1.15) });
      (function terbang() {
        const W = window.innerWidth, H = window.innerHeight;
        const tujuanX = rnd(0.05, 0.95) * W;
        const tujuanY = H * rnd(0.45, 0.88);
        const dx = tujuanX - gsap.getProperty(k, "x");
        gsap.to(k, {
          x: tujuanX, y: tujuanY,
          rotation: gsap.utils.clamp(-35, 35, dx * 0.15),
          duration: rnd(2.5, 5), ease: "sine.inOut", delay: rnd(0, 1.2),
          onComplete: terbang
        });
      })();
      gsap.to(k.firstElementChild, { y: -10, duration: 0.45 + i * 0.05, yoyo: true, repeat: -1, ease: "sine.inOut" });
    });

    // burung melintas
    document.querySelectorAll(".burung-wadah").forEach(function (b, i) {
      (function lintas() {
        const W = window.innerWidth, H = window.innerHeight;
        const kanan = Math.random() > 0.5;
        const y0 = H * rnd(0.08, 0.32);
        gsap.fromTo(b,
          { x: kanan ? -60 : W + 60, y: y0, scaleX: kanan ? 1 : -1, scaleY: 1 },
          { x: kanan ? W + 60 : -60, y: y0 + rnd(-60, 30), duration: rnd(10, 16), ease: "none", delay: i * 2.4 + rnd(0, 3), onComplete: lintas });
      })();
    });

    // debu cahaya: melayang pelan & berkedip
    document.querySelectorAll(".debu").forEach(function (d) {
      const W = window.innerWidth, H = window.innerHeight;
      gsap.set(d, { x: rnd(0, W), y: rnd(H * 0.25, H), scale: rnd(0.4, 1.6), opacity: 0 });
      (function layang() {
        gsap.to(d, {
          x: "+=" + rnd(-80, 80), y: "-=" + rnd(30, 120),
          opacity: rnd(0.15, 0.7), duration: rnd(4, 8), ease: "sine.inOut",
          onComplete: function () {
            if (gsap.getProperty(d, "y") < H * 0.1) gsap.set(d, { y: H, x: rnd(0, W) });
            layang();
          }
        });
      })();
    });

    // kelopak berjatuhan
    document.querySelectorAll(".kelopak").forEach(function (p, i) {
      (function jatuh() {
        const W = window.innerWidth, H = window.innerHeight;
        const x0 = rnd(0, W);
        gsap.fromTo(p,
          { x: x0, y: -30, rotation: rnd(0, 360), opacity: 0.9 },
          { x: x0 + rnd(-120, 120), y: H + 30, rotation: "+=" + rnd(180, 540), duration: rnd(8, 13), ease: "none", delay: i * 1.1, onComplete: jatuh });
      })();
    });
  }

  window.TAMAN = { hidupkan: hidupkan };
})();
