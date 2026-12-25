(() => {
  // === Configuration ===
  // Jika nanti sudah punya Cloudflare Worker + R2 untuk upload foto agar bisa di-scan dari HP lain,
  // isi URL endpoint upload di sini (contoh: "https://ruangkasa-api.workers.dev/upload").
  const CLOUDFLARE_UPLOAD_ENDPOINT = "/api/photo";

  const GRID_PRESETS = {
    2: [
      { id: "v2", name: "Strip 1×2", cols: 1, rows: 2 },
      { id: "h2", name: "Side 2×1", cols: 2, rows: 1 },
    ],
    3: [
      { id: "v3", name: "Strip 1×3", cols: 1, rows: 3 },
      { id: "h3", name: "Row 3×1", cols: 3, rows: 1 },
    ],
    4: [
      { id: "g2x2", name: "Grid 2×2", cols: 2, rows: 2 },
      { id: "v4", name: "Strip 1×4", cols: 1, rows: 4 },
    ],
    6: [
      { id: "g2x3", name: "Grid 2×3", cols: 2, rows: 3 },
      { id: "g3x2", name: "Grid 3×2", cols: 3, rows: 2 },
    ],
  };

  const TEMPLATES = [
    {
      id: "pure-white",
      name: "Pure White",
      bg: "#ffffff",
      text: "#0f172a",
      swatch: "linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%)",
      border: "#e2e8f0",
    },
    {
      id: "nebula-mist",
      name: "Nebula Mist",
      bg: "linear-gradient(145deg, #f5f3ff 0%, #ecfeff 55%, #fdf2f8 100%)",
      canvasGrad: ["#f5f3ff", "#ecfeff", "#fdf2f8"],
      text: "#1e1b4b",
      swatch: "linear-gradient(135deg, #ddd6fe 0%, #a5f3fc 55%, #fbcfe8 100%)",
      border: "#ddd6fe",
    },
    {
      id: "aurora-night",
      name: "Aurora Night",
      bg: "linear-gradient(145deg, #0f172a 0%, #1e1b4b 60%, #164e63 100%)",
      canvasGrad: ["#0f172a", "#1e1b4b", "#164e63"],
      text: "#f8fafc",
      swatch: "linear-gradient(135deg, #0f172a 0%, #4f46e5 55%, #06b6d4 100%)",
      border: "#312e81",
    },
    {
      id: "soft-lavender",
      name: "Soft Lavender",
      bg: "linear-gradient(145deg, #faf5ff 0%, #ede9fe 100%)",
      canvasGrad: ["#faf5ff", "#ede9fe", "#e0e7ff"],
      text: "#3b0764",
      swatch: "linear-gradient(135deg, #f3e8ff 0%, #c4b5fd 100%)",
      border: "#d8b4fe",
    },
    {
      id: "sunset",
      name: "Sunset",
      bg: "linear-gradient(145deg, #fff1f2 0%, #ffedd5 55%, #fef3c7 100%)",
      canvasGrad: ["#fff1f2", "#ffedd5", "#fef3c7"],
      text: "#7c2d12",
      swatch: "linear-gradient(135deg, #fb7185 0%, #fb923c 55%, #facc15 100%)",
      border: "#fdba74",
    },
    {
      id: "sunrise",
      name: "Sunrise",
      bg: "linear-gradient(145deg, #fef9c3 0%, #fce7f3 55%, #e0f2fe 100%)",
      canvasGrad: ["#fef9c3", "#fce7f3", "#e0f2fe"],
      text: "#831843",
      swatch: "linear-gradient(135deg, #fde047 0%, #f9a8d4 55%, #7dd3fc 100%)",
      border: "#fbcfe8",
    },
    {
      id: "burgundy",
      name: "Burgundy",
      bg: "linear-gradient(145deg, #4c0519 0%, #881337 60%, #9f1239 100%)",
      canvasGrad: ["#4c0519", "#881337", "#9f1239"],
      text: "#fff1f2",
      swatch: "linear-gradient(135deg, #4c0519 0%, #881337 55%, #be123c 100%)",
      border: "#9f1239",
    },
    {
      id: "teal",
      name: "Teal",
      bg: "linear-gradient(145deg, #f0fdfa 0%, #ccfbf1 55%, #cffafe 100%)",
      canvasGrad: ["#f0fdfa", "#ccfbf1", "#cffafe"],
      text: "#134e4a",
      swatch: "linear-gradient(135deg, #2dd4bf 0%, #0d9488 60%, #0891b2 100%)",
      border: "#5eead4",
    },
    {
      id: "rose-gold",
      name: "Rose Gold",
      bg: "linear-gradient(145deg, #fff5f5 0%, #ffe4e6 55%, #fde8d7 100%)",
      canvasGrad: ["#fff5f5", "#ffe4e6", "#fde8d7"],
      text: "#6b2137",
      swatch: "linear-gradient(135deg, #fda4af 0%, #e5a99c 55%, #f3d1b0 100%)",
      border: "#fecdd3",
    },
    {
      id: "emerald-night",
      name: "Emerald Night",
      bg: "linear-gradient(145deg, #022c22 0%, #064e3b 60%, #0f766e 100%)",
      canvasGrad: ["#022c22", "#064e3b", "#0f766e"],
      text: "#ecfdf5",
      swatch: "linear-gradient(135deg, #022c22 0%, #059669 60%, #14b8a6 100%)",
      border: "#047857",
    },
  ];

  // === Sticker Catalog (Emoji & Free Inline SVG) ===
  const EMOJI_STICKERS = [
    "✨", "💖", "🔥", "😎", "🥳", "🥰", "🤩", "✌️",
    "🌈", "⭐", "🌙", "🪐", "🎀", "👑", "🦋", "🌸",
    "💫", "🎉", "📸", "💌", "🫶", "☁️", "🍓", "🎵",
  ];

  const SVG_STICKERS = [
    {
      id: "svg-sparkle",
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M50 5 L60 40 L95 50 L60 60 L50 95 L40 60 L5 50 L40 40 Z" fill="#a855f7" stroke="#ffffff" stroke-width="4" stroke-linejoin="round"/></svg>`,
    },
    {
      id: "svg-planet",
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><ellipse cx="50" cy="54" rx="44" ry="14" transform="rotate(-18 50 54)" fill="none" stroke="#06b6d4" stroke-width="6"/><circle cx="50" cy="50" r="26" fill="url(#p)"/><defs><linearGradient id="p" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#7c3aed"/><stop offset="100%" stop-color="#ec4899"/></linearGradient></defs></svg>`,
    },
    {
      id: "svg-heart",
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M50 86 C15 62 8 36 25 22 C36 13 47 20 50 28 C53 20 64 13 75 22 C92 36 85 62 50 86 Z" fill="#ec4899" stroke="#ffffff" stroke-width="5"/></svg>`,
    },
    {
      id: "svg-crown",
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M12 72 L18 28 L40 48 L50 20 L60 48 L82 28 L88 72 Z" fill="#facc15" stroke="#ffffff" stroke-width="4" stroke-linejoin="round"/><rect x="14" y="72" width="72" height="10" rx="5" fill="#eab308"/></svg>`,
    },
    {
      id: "svg-glasses",
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect x="8" y="34" width="36" height="28" rx="10" fill="#0f172a" stroke="#38bdf8" stroke-width="4"/><rect x="56" y="34" width="36" height="28" rx="10" fill="#0f172a" stroke="#38bdf8" stroke-width="4"/><path d="M44 46 H56" stroke="#38bdf8" stroke-width="5"/></svg>`,
    },
    {
      id: "svg-star",
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><polygon points="50,8 62,36 92,38 69,58 76,88 50,72 24,88 31,58 8,38 38,36" fill="#38bdf8" stroke="#ffffff" stroke-width="4" stroke-linejoin="round"/></svg>`,
    },
    {
      id: "svg-ribbon",
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M50 50 C30 22 6 24 14 50 C20 68 38 62 50 50 Z" fill="#f472b6" stroke="#fff" stroke-width="3"/><path d="M50 50 C70 22 94 24 86 50 C80 68 62 62 50 50 Z" fill="#f472b6" stroke="#fff" stroke-width="3"/><circle cx="50" cy="50" r="10" fill="#db2777" stroke="#fff" stroke-width="3"/></svg>`,
    },
    {
      id: "svg-badge-wow",
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 70"><rect x="4" y="8" width="112" height="54" rx="27" fill="#4f46e5" stroke="#fff" stroke-width="4"/><text x="60" y="45" font-family="Arial,sans-serif" font-weight="900" font-size="28" fill="#ffffff" text-anchor="middle">WOW!</text></svg>`,
    },
  ];

  // === Admin Settings (persisted in localStorage) ===
  const ADMIN_STORAGE_KEY = "ruangkasa_admin_settings";
  const DEFAULT_ADMIN_SETTINGS = {
    lockEnabled: false,
    lockCount: 4,
    lockTemplateId: "pure-white",
    wmEnabled: false,
    wmText: "",
    wmStart: "",
    wmEnd: "",
    overlaysByGrid: {}, // { [gridId]: [{ id, type, content, color?, xPct, yPct, size }] }
  };

  function loadAdminSettings() {
    try {
      const raw = localStorage.getItem(ADMIN_STORAGE_KEY);
      return raw ? { ...DEFAULT_ADMIN_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_ADMIN_SETTINGS };
    } catch {
      return { ...DEFAULT_ADMIN_SETTINGS };
    }
  }

  async function saveAdminSettings(settings) {
    let localOk = true;
    try {
      localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(settings));
    } catch (err) {
      localOk = false;
    }

    let cloudOk = false;
    let cloudErr = "";
    try {
      const res = await fetch("/api/admin-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      cloudOk = res.ok;
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        cloudErr = errData.error || `HTTP ${res.status}`;
      }
    } catch (err) {
      cloudOk = false;
      cloudErr = err?.message || "Network error";
    }

    if (!localOk && !cloudOk) {
      alert(`Gagal menyimpan! Browser penuh & server error: ${cloudErr}`);
      return false;
    }
    if (!cloudOk) {
      alert(`Tersimpan di browser ini saja, gagal simpan ke server Cloudflare: ${cloudErr}`);
    }
    return true;
  }

  async function syncAdminSettingsFromCloud() {
    try {
      const res = await fetch("/api/admin-settings", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.ok && data.settings) {
        state.admin = { ...DEFAULT_ADMIN_SETTINGS, ...data.settings };
        try {
          localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(state.admin));
        } catch {}
      }
    } catch {
      // Offline or local file:// mode; use localStorage
    }
  }

  function isWatermarkScheduleActive() {
    const s = state.admin;
    if (!s.wmEnabled) return false;
    const now = Date.now();
    if (s.wmStart && now < new Date(s.wmStart).getTime()) return false;
    if (s.wmEnd && now > new Date(s.wmEnd).getTime()) return false;
    return true;
  }

  function getActiveWatermarkText() {
    if (!isWatermarkScheduleActive() || !state.admin.wmText.trim()) return "RuangKasa Booth";
    return state.admin.wmText.trim();
  }

  // === State ===
  const state = {
    photoCount: 4,
    grid: GRID_PRESETS[4][0],
    template: TEMPLATES[0],
    photos: [], // Array of dataURL or null
    stickers: [], // { id, type: 'emoji'|'svg', content, xPct, yPct, size }
    selectedStickerId: null,
    mirror: true,
    facingMode: "user",
    videoDevices: [],
    selectedDeviceId: "",
    stream: null,
    isCountingDown: false,
    activeModalIndex: null,
    finalDataUrl: null,
    admin: loadAdminSettings(),
  };

  // === DOM Helpers ===
  const $ = (id) => document.getElementById(id);
  const stepIndicator = $("step-indicator");

  const STEP_LABELS = {
    "screen-start": "Siap Memotret",
    "screen-count": "Langkah 1 / 4 — Banyak Foto",
    "screen-template": "Langkah 2 / 4 — Template & Grid",
    "screen-camera": "Langkah 3 / 4 — Sesi Foto",
    "screen-preview": "Langkah 4 / 4 — Preview & Atur",
    "screen-result": "Selesai!",
  };

  function showScreen(screenId) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    $(screenId).classList.add("active");
    stepIndicator.textContent = STEP_LABELS[screenId] || "RuangKasa Booth";

    if (screenId === "screen-camera") {
      startCamera();
      renderCameraThumbs();
      updateCameraProgress();
    } else {
      stopCamera();
    }

    if (screenId === "screen-template") {
      renderTemplateOptions();
    }

    if (screenId === "screen-preview") {
      renderPreviewGrid();
    }
  }

  // === Navigation Bindings ===
  $("btn-home-logo").addEventListener("click", () => showScreen("screen-start"));
  $("btn-start").addEventListener("click", () => {
    if (state.admin.lockEnabled) {
      state.photoCount = Number(state.admin.lockCount) || 4;
      state.grid = GRID_PRESETS[state.photoCount][0];
      state.template = TEMPLATES.find((t) => t.id === state.admin.lockTemplateId) || TEMPLATES[0];
      state.photos = new Array(state.photoCount).fill(null);
      state.stickers = [];
      state.selectedStickerId = null;
      showScreen("screen-camera");
      return;
    }
    showScreen("screen-count");
  });
  $("btn-to-template").addEventListener("click", () => showScreen("screen-template"));

  document.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => showScreen(btn.dataset.nav));
  });

  // === Step 1: Photo Count ===
  document.querySelectorAll(".count-card").forEach((card) => {
    card.addEventListener("click", () => {
      document.querySelectorAll(".count-card").forEach((c) => c.classList.remove("selected"));
      card.classList.add("selected");
      state.photoCount = Number(card.dataset.count);
      state.grid = GRID_PRESETS[state.photoCount][0];
      state.photos = new Array(state.photoCount).fill(null);
    });
  });

  // === Step 2: Template & Grid ===
  function renderTemplateOptions() {
    $("template-subtitle").textContent = `Menampilkan pilihan layout untuk ${state.photoCount} foto.`;

    const gridWrap = $("grid-options");
    gridWrap.innerHTML = "";
    const grids = GRID_PRESETS[state.photoCount] || GRID_PRESETS[4];
    grids.forEach((g) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-card" + (state.grid.id === g.id ? " selected" : "");

      const icon = document.createElement("div");
      icon.className = "mini-grid-icon";
      icon.style.gridTemplateColumns = `repeat(${g.cols}, 1fr)`;
      icon.style.gridTemplateRows = `repeat(${g.rows}, 1fr)`;
      for (let i = 0; i < state.photoCount; i++) {
        const cell = document.createElement("div");
        cell.className = "mini-cell";
        icon.appendChild(cell);
      }

      const label = document.createElement("span");
      label.className = "count-label";
      label.textContent = g.name;

      btn.appendChild(icon);
      btn.appendChild(label);
      btn.addEventListener("click", () => {
        state.grid = g;
        renderTemplateOptions();
      });
      gridWrap.appendChild(btn);
    });

    const themeWrap = $("theme-options");
    themeWrap.innerHTML = "";
    TEMPLATES.forEach((t) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-card" + (state.template.id === t.id ? " selected" : "");

      const swatch = document.createElement("div");
      swatch.className = "theme-swatch";
      swatch.style.background = t.swatch;

      const label = document.createElement("span");
      label.className = "count-label";
      label.textContent = t.name;

      btn.appendChild(swatch);
      btn.appendChild(label);
      btn.addEventListener("click", () => {
        state.template = t;
        renderTemplateOptions();
      });
      themeWrap.appendChild(btn);
    });
  }

  $("btn-to-camera").addEventListener("click", () => {
    if (state.photos.length !== state.photoCount) {
      state.photos = new Array(state.photoCount).fill(null);
    }
    showScreen("screen-camera");
  });

  // === Step 3: Camera Capture (Multi-Lens & Switcher) ===
  async function refreshCameraDevices() {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      state.videoDevices = devices.filter((d) => d.kind === "videoinput");
      const select = $("camera-device-select");
      select.innerHTML = "";

      if (state.videoDevices.length > 1) {
        state.videoDevices.forEach((dev, i) => {
          const opt = document.createElement("option");
          opt.value = dev.deviceId;
          opt.textContent = dev.label || `Kamera ${i + 1}`;
          select.appendChild(opt);
        });
        if (state.selectedDeviceId) select.value = state.selectedDeviceId;
        select.classList.remove("hidden");
      } else {
        select.classList.add("hidden");
      }
    } catch {
      // ignore enumeration errors
    }
  }

  async function startCamera(forceRestart = false) {
    const video = $("camera-video");
    const placeholder = $("camera-placeholder");

    if (state.stream && !forceRestart) {
      placeholder.classList.add("hidden");
      return;
    }
    if (forceRestart) stopCamera();

    const videoConstraint = state.selectedDeviceId
      ? { deviceId: { exact: state.selectedDeviceId }, width: { ideal: 1280 }, height: { ideal: 960 } }
      : { facingMode: state.facingMode, width: { ideal: 1280 }, height: { ideal: 960 } };

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: videoConstraint,
        audio: false,
      });
      state.stream = stream;
      video.srcObject = stream;
      const activeTrack = stream.getVideoTracks()[0];
      const settings = activeTrack?.getSettings?.() || {};
      if (settings.deviceId) state.selectedDeviceId = settings.deviceId;
      placeholder.classList.add("hidden");
      await refreshCameraDevices();
    } catch (err) {
      placeholder.classList.remove("hidden");
      $("camera-error-msg").textContent =
        "Kamera belum dapat diakses. Pastikan izin kamera aktif atau gunakan tombol Ambil Foto Simulasi / Upload.";
    }
  }

  function stopCamera() {
    if (state.stream) {
      state.stream.getTracks().forEach((t) => t.stop());
      state.stream = null;
    }
  }

  function getNextEmptySlot() {
    return state.photos.findIndex((p) => p === null);
  }

  function updateCameraProgress() {
    const filled = state.photos.filter(Boolean).length;
    const nextIdx = getNextEmptySlot();
    if (nextIdx === -1) {
      $("camera-progress").textContent = `Semua ${state.photoCount} foto terisi!`;
      $("btn-camera-skip-preview").classList.remove("hidden");
    } else {
      $("camera-progress").textContent = `Foto ${nextIdx + 1} dari ${state.photoCount} (${filled} tersimpan)`;
      $("btn-camera-skip-preview").classList.toggle("hidden", filled === 0);
    }
  }

  function renderCameraThumbs() {
    const wrap = $("camera-thumbs");
    wrap.innerHTML = "";
    const nextIdx = getNextEmptySlot();
    state.photos.forEach((p, idx) => {
      const slot = document.createElement("div");
      slot.className = "thumb-slot" + (p ? " filled" : "") + (idx === nextIdx ? " active-slot" : "");
      if (p) {
        const img = document.createElement("img");
        img.src = p;
        img.alt = `Foto ${idx + 1}`;
        slot.appendChild(img);
      } else {
        slot.textContent = `#${idx + 1}`;
      }
      wrap.appendChild(slot);
    });
  }

  function triggerFlash() {
    const flash = $("flash-overlay");
    flash.classList.add("flash");
    setTimeout(() => flash.classList.remove("flash"), 80);
  }

  function captureFromVideo() {
    const video = $("camera-video");
    const canvas = $("capture-canvas");
    const w = video.videoWidth || 960;
    const h = video.videoHeight || 720;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (state.mirror) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, w, h);
    return canvas.toDataURL("image/jpeg", 0.92);
  }

  function generateSimulatedPhoto(index) {
    const canvas = $("capture-canvas");
    canvas.width = 960;
    canvas.height = 720;
    const ctx = canvas.getContext("2d");
    const palettes = [
      ["#7c3aed", "#06b6d4"],
      ["#ec4899", "#6366f1"],
      ["#0ea5e9", "#a855f7"],
      ["#8b5cf6", "#f472b6"],
      ["#14b8a6", "#6366f1"],
      ["#4f46e5", "#ec4899"],
    ];
    const [c1, c2] = palettes[index % palettes.length];
    const grad = ctx.createLinearGradient(0, 0, 960, 720);
    grad.addColorStop(0, c1);
    grad.addColorStop(1, c2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 960, 720);

    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.beginPath();
    ctx.arc(480, 310, 140, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 68px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`Foto #${index + 1}`, 480, 330);
    ctx.font = "600 28px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("RuangKasa Booth (Demo)", 480, 410);
    return canvas.toDataURL("image/jpeg", 0.92);
  }

  function saveCapturedPhoto(dataUrl) {
    const idx = getNextEmptySlot();
    if (idx === -1) return;
    state.photos[idx] = dataUrl;
    triggerFlash();
    renderCameraThumbs();
    updateCameraProgress();

    if (getNextEmptySlot() === -1) {
      setTimeout(() => showScreen("screen-preview"), 450);
    }
  }

  async function runCountdownAndCapture() {
    if (state.isCountingDown) return;
    if (getNextEmptySlot() === -1) {
      showScreen("screen-preview");
      return;
    }
    state.isCountingDown = true;
    const overlay = $("countdown-overlay");
    overlay.classList.remove("hidden");

    for (let n = 3; n >= 1; n--) {
      overlay.textContent = n;
      await new Promise((r) => setTimeout(r, 750));
    }
    overlay.classList.add("hidden");

    const dataUrl = state.stream
      ? captureFromVideo()
      : generateSimulatedPhoto(getNextEmptySlot());
    saveCapturedPhoto(dataUrl);
    state.isCountingDown = false;
  }

  $("btn-capture").addEventListener("click", runCountdownAndCapture);
  $("btn-simulate-photo").addEventListener("click", () => {
    const idx = getNextEmptySlot();
    if (idx !== -1) saveCapturedPhoto(generateSimulatedPhoto(idx));
  });
  $("btn-retry-camera").addEventListener("click", () => startCamera(true));
  $("btn-switch-camera").addEventListener("click", () => {
    if (state.videoDevices.length > 1) {
      const idx = state.videoDevices.findIndex((d) => d.deviceId === state.selectedDeviceId);
      const next = state.videoDevices[(idx + 1) % state.videoDevices.length];
      state.selectedDeviceId = next.deviceId;
      const isBack = /back|rear|environment|wide|tele/i.test(next.label || "");
      state.mirror = !isBack;
      $("camera-video").classList.toggle("mirrored", state.mirror);
      $("btn-toggle-mirror").textContent = `Mirror: ${state.mirror ? "ON" : "OFF"}`;
      $("btn-toggle-mirror").classList.toggle("active", state.mirror);
    } else {
      state.selectedDeviceId = "";
      state.facingMode = state.facingMode === "user" ? "environment" : "user";
      state.mirror = state.facingMode === "user";
      $("camera-video").classList.toggle("mirrored", state.mirror);
      $("btn-toggle-mirror").textContent = `Mirror: ${state.mirror ? "ON" : "OFF"}`;
      $("btn-toggle-mirror").classList.toggle("active", state.mirror);
    }
    startCamera(true);
  });

  $("camera-device-select").addEventListener("change", (e) => {
    state.selectedDeviceId = e.target.value;
    const label = e.target.options[e.target.selectedIndex]?.textContent || "";
    const isBack = /back|rear|environment|wide|tele/i.test(label);
    state.mirror = !isBack;
    $("camera-video").classList.toggle("mirrored", state.mirror);
    $("btn-toggle-mirror").textContent = `Mirror: ${state.mirror ? "ON" : "OFF"}`;
    $("btn-toggle-mirror").classList.toggle("active", state.mirror);
    startCamera(true);
  });
  $("btn-toggle-mirror").addEventListener("click", (e) => {
    state.mirror = !state.mirror;
    $("camera-video").classList.toggle("mirrored", state.mirror);
    e.currentTarget.textContent = `Mirror: ${state.mirror ? "ON" : "OFF"}`;
    e.currentTarget.classList.toggle("active", state.mirror);
  });

  $("btn-upload-fallback").addEventListener("click", () => $("file-upload-input").click());
  $("file-upload-input").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      saveCapturedPhoto(reader.result);
      e.target.value = "";
    };
    reader.readAsDataURL(file);
  });

  $("btn-camera-back").addEventListener("click", () => showScreen("screen-template"));
  $("btn-camera-skip-preview").addEventListener("click", () => showScreen("screen-preview"));

  // === Step 4: Preview & Edit (Long-Press Drag & Tap-to-Delete) ===
  function renderPreviewGrid() {
    const frame = $("preview-frame");
    const gridEl = $("preview-grid");
    frame.style.background = state.template.bg;
    frame.style.color = state.template.text;

    const today = new Date().toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    $("preview-date").textContent = today;
    $("preview-watermark-text").textContent = getActiveWatermarkText();

    gridEl.style.gridTemplateColumns = `repeat(${state.grid.cols}, 1fr)`;
    gridEl.innerHTML = "";

    state.photos.forEach((photo, idx) => {
      const slot = document.createElement("div");
      slot.className = "grid-slot" + (photo ? " has-photo" : " empty-slot-label");
      slot.dataset.index = idx;

      if (photo) {
        const img = document.createElement("img");
        img.src = photo;
        img.alt = `Foto ${idx + 1}`;
        slot.appendChild(img);

        const badge = document.createElement("span");
        badge.className = "slot-index";
        badge.textContent = idx + 1;
        slot.appendChild(badge);
      } else {
        slot.innerHTML = `<span>+ Kosong</span><small>Slot #${idx + 1}</small>`;
      }

      attachSlotInteractions(slot, idx);
      gridEl.appendChild(slot);
    });

    renderAdminReadonlyOverlays();
    renderPlacedStickers();
    updateMissingStatus();
  }

  function renderOverlayElement(ov) {
    const el = document.createElement("div");
    el.className = "placed-sticker";
    el.style.left = `${ov.xPct}%`;
    el.style.top = `${ov.yPct}%`;

    if (ov.type === "text") {
      el.classList.add("placed-text-sticker");
      el.style.fontSize = `${Math.round(ov.size * 0.42)}px`;
      el.style.color = ov.color || "#0f172a";
      el.textContent = ov.content;
    } else if (ov.type === "emoji") {
      el.style.width = `${ov.size}px`;
      el.style.height = `${ov.size}px`;
      el.style.fontSize = `${Math.round(ov.size * 0.78)}px`;
      el.textContent = ov.content;
    } else if (ov.type === "png") {
      el.classList.add("placed-png-sticker");
      el.style.width = `${ov.size}px`;
      el.style.height = `${ov.size}px`;
      const img = document.createElement("img");
      img.src = ov.content;
      img.alt = "Event Watermark";
      el.appendChild(img);
    } else {
      el.style.width = `${ov.size}px`;
      el.style.height = `${ov.size}px`;
      el.innerHTML = ov.content;
    }
    return el;
  }

  function getOverlaysForGrid(gridId) {
    const map = state.admin.overlaysByGrid || {};
    return Array.isArray(map[gridId]) ? map[gridId] : [];
  }

  function renderAdminReadonlyOverlays() {
    const layer = $("admin-readonly-overlay-layer");
    if (!layer) return;
    layer.innerHTML = "";
    if (!isWatermarkScheduleActive()) return;
    getOverlaysForGrid(state.grid.id).forEach((ov) => {
      const el = renderOverlayElement(ov);
      el.style.pointerEvents = "none";
      layer.appendChild(el);
    });
  }

  // === Sticker Palette & Drag/Resize ===
  function initStickerPalette() {
    const emojiWrap = $("sticker-palette-emoji");
    const svgWrap = $("sticker-palette-svg");
    emojiWrap.innerHTML = "";
    svgWrap.innerHTML = "";

    EMOJI_STICKERS.forEach((em) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "palette-item";
      btn.textContent = em;
      btn.addEventListener("click", () => addSticker("emoji", em));
      emojiWrap.appendChild(btn);
    });

    SVG_STICKERS.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "palette-item";
      btn.innerHTML = item.svg;
      btn.addEventListener("click", () => addSticker("svg", item.svg));
      svgWrap.appendChild(btn);
    });

    document.querySelectorAll(".sticker-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".sticker-tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        const target = tab.dataset.tab;
        emojiWrap.classList.toggle("active", target === "emoji");
        svgWrap.classList.toggle("active", target === "svg");
      });
    });
  }

  function addSticker(type, content) {
    const id = `stk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    state.stickers.push({
      id,
      type,
      content,
      xPct: 50 + (Math.random() * 14 - 7),
      yPct: 45 + (Math.random() * 14 - 7),
      size: 68,
    });
    state.selectedStickerId = id;
    renderPlacedStickers();
  }

  function renderPlacedStickers() {
    const layer = $("sticker-layer");
    layer.innerHTML = "";

    state.stickers.forEach((st) => {
      const el = document.createElement("div");
      el.className = "placed-sticker" + (st.id === state.selectedStickerId ? " selected" : "");
      el.style.left = `${st.xPct}%`;
      el.style.top = `${st.yPct}%`;
      el.style.width = `${st.size}px`;
      el.style.height = `${st.size}px`;

      if (st.type === "emoji") {
        el.style.fontSize = `${Math.round(st.size * 0.78)}px`;
        el.textContent = st.content;
      } else {
        el.innerHTML = st.content;
      }

      let dragging = false;
      el.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        state.selectedStickerId = st.id;
        dragging = true;
        el.setPointerCapture(e.pointerId);
        document.querySelectorAll(".placed-sticker").forEach((n) => n.classList.remove("selected"));
        el.classList.add("selected");
        $("sticker-controls").classList.remove("hidden");
      });

      el.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const rect = layer.getBoundingClientRect();
        const xPct = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
        const yPct = Math.max(5, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100));
        st.xPct = xPct;
        st.yPct = yPct;
        el.style.left = `${xPct}%`;
        el.style.top = `${yPct}%`;
      });

      el.addEventListener("pointerup", () => {
        dragging = false;
      });
      el.addEventListener("pointercancel", () => {
        dragging = false;
      });

      layer.appendChild(el);
    });

    $("sticker-controls").classList.toggle("hidden", !state.selectedStickerId);
  }

  $("btn-sticker-smaller").addEventListener("click", () => {
    const st = state.stickers.find((s) => s.id === state.selectedStickerId);
    if (st) {
      st.size = Math.max(36, st.size - 12);
      renderPlacedStickers();
    }
  });

  $("btn-sticker-bigger").addEventListener("click", () => {
    const st = state.stickers.find((s) => s.id === state.selectedStickerId);
    if (st) {
      st.size = Math.min(160, st.size + 12);
      renderPlacedStickers();
    }
  });

  $("btn-sticker-delete").addEventListener("click", () => {
    state.stickers = state.stickers.filter((s) => s.id !== state.selectedStickerId);
    state.selectedStickerId = null;
    renderPlacedStickers();
  });

  function updateMissingStatus() {
    const missing = state.photos.filter((p) => p === null).length;
    $("missing-count").textContent = missing;
    $("missing-alert").classList.toggle("hidden", missing === 0);
    $("btn-retake-missing").classList.toggle("hidden", missing === 0);
    $("btn-finish-save").disabled = missing > 0;
  }

  // Long-press (320ms) to drag & swap; short tap to open delete/back modal (or jump to camera if empty)
  function attachSlotInteractions(slot, idx) {
    let pressTimer = null;
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let ghostEl = null;
    let currentOverSlot = null;

    const cleanupDrag = () => {
      clearTimeout(pressTimer);
      pressTimer = null;
      slot.classList.remove("dragging-source");
      if (ghostEl) {
        ghostEl.remove();
        ghostEl = null;
      }
      if (currentOverSlot) {
        currentOverSlot.classList.remove("drag-over");
        currentOverSlot = null;
      }
    };

    slot.addEventListener("pointerdown", (e) => {
      if (e.button && e.button !== 0) return;
      startX = e.clientX;
      startY = e.clientY;
      isDragging = false;

      if (!state.photos[idx]) return;

      slot.setPointerCapture(e.pointerId);
      pressTimer = setTimeout(() => {
        isDragging = true;
        slot.classList.add("dragging-source");
        if (navigator.vibrate) navigator.vibrate(25);

        const rect = slot.getBoundingClientRect();
        ghostEl = document.createElement("div");
        ghostEl.className = "drag-ghost";
        ghostEl.style.width = `${rect.width}px`;
        ghostEl.style.height = `${rect.height}px`;
        ghostEl.style.left = `${e.clientX}px`;
        ghostEl.style.top = `${e.clientY}px`;
        const gImg = document.createElement("img");
        gImg.src = state.photos[idx];
        ghostEl.appendChild(gImg);
        document.body.appendChild(ghostEl);
      }, 320);
    });

    slot.addEventListener("pointermove", (e) => {
      if (!isDragging) {
        if (Math.hypot(e.clientX - startX, e.clientY - startY) > 12) {
          clearTimeout(pressTimer);
        }
        return;
      }

      if (ghostEl) {
        ghostEl.style.left = `${e.clientX}px`;
        ghostEl.style.top = `${e.clientY}px`;
      }

      const elBelow = document.elementFromPoint(e.clientX, e.clientY);
      const targetSlot = elBelow?.closest(".grid-slot");

      if (currentOverSlot && currentOverSlot !== targetSlot) {
        currentOverSlot.classList.remove("drag-over");
        currentOverSlot = null;
      }
      if (targetSlot && targetSlot !== slot) {
        targetSlot.classList.add("drag-over");
        currentOverSlot = targetSlot;
      }
    });

    slot.addEventListener("pointerup", () => {
      if (isDragging) {
        if (currentOverSlot) {
          const targetIdx = Number(currentOverSlot.dataset.index);
          const temp = state.photos[idx];
          state.photos[idx] = state.photos[targetIdx];
          state.photos[targetIdx] = temp;
          cleanupDrag();
          renderPreviewGrid();
        } else {
          cleanupDrag();
        }
        isDragging = false;
        return;
      }

      cleanupDrag();
      // Short tap behavior:
      if (state.photos[idx]) {
        openPhotoModal(idx);
      } else {
        showScreen("screen-camera");
      }
    });

    slot.addEventListener("pointercancel", () => {
      cleanupDrag();
      isDragging = false;
    });
  }

  // === Modal (Hapus / Kembali) ===
  function openPhotoModal(idx) {
    state.activeModalIndex = idx;
    $("modal-photo-preview").src = state.photos[idx];
    $("photo-modal").classList.remove("hidden");
  }

  function closePhotoModal() {
    state.activeModalIndex = null;
    $("photo-modal").classList.add("hidden");
  }

  $("btn-modal-close").addEventListener("click", closePhotoModal);
  $("photo-modal").addEventListener("click", (e) => {
    if (e.target === $("photo-modal")) closePhotoModal();
  });

  $("btn-modal-delete").addEventListener("click", () => {
    if (state.activeModalIndex !== null) {
      state.photos[state.activeModalIndex] = null;
      closePhotoModal();
      renderPreviewGrid();
    }
  });

  $("btn-retake-missing").addEventListener("click", () => showScreen("screen-camera"));
  $("btn-preview-back").addEventListener("click", () => showScreen("screen-template"));

  // === Step 5: Composite Image, Save & QR Code ===
  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  async function renderComposite() {
    const canvas = $("composite-canvas");
    const cols = state.grid.cols;
    const rows = state.grid.rows;
    const pad = 48;
    const gap = 28;
    const cellW = 560;
    const cellH = 420;
    const footerH = 132;

    const totalW = pad * 2 + cols * cellW + (cols - 1) * gap;
    const totalH = pad * 2 + rows * cellH + (rows - 1) * gap + footerH;
    canvas.width = totalW;
    canvas.height = totalH;

    const ctx = canvas.getContext("2d");

    // Background
    if (state.template.canvasGrad) {
      const [c1, c2, c3] = state.template.canvasGrad;
      const g = ctx.createLinearGradient(0, 0, totalW, totalH);
      g.addColorStop(0, c1);
      g.addColorStop(0.55, c2);
      g.addColorStop(1, c3);
      ctx.fillStyle = g;
    } else {
      ctx.fillStyle = state.template.bg;
    }
    ctx.fillRect(0, 0, totalW, totalH);

    // Draw photos (cover crop)
    for (let i = 0; i < state.photoCount; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = pad + col * (cellW + gap);
      const y = pad + row * (cellH + gap);

      const img = await loadImage(state.photos[i]);
      ctx.save();
      drawRoundedRect(ctx, x, y, cellW, cellH, 24);
      ctx.clip();

      const scale = Math.max(cellW / img.width, cellH / img.height);
      const sw = cellW / scale;
      const sh = cellH / scale;
      const sx = (img.width - sw) / 2;
      const sy = (img.height - sh) / 2;
      ctx.drawImage(img, sx, sy, sw, sh, x, y, cellW, cellH);
      ctx.restore();
    }

    // Draw placed stickers (emoji & SVG) and active admin event overlays scaled to composite canvas
    const frameRect = $("preview-frame").getBoundingClientRect();
    const scaleFactor = frameRect.width ? totalW / frameRect.width : 2.2;
    const allOverlays = [
      ...(isWatermarkScheduleActive() ? getOverlaysForGrid(state.grid.id) : []),
      ...state.stickers,
    ];

    for (const st of allOverlays) {
      const cx = (st.xPct / 100) * totalW;
      const cy = (st.yPct / 100) * totalH;
      const drawSize = st.size * scaleFactor;
      if (st.type === "text") {
        ctx.save();
        ctx.fillStyle = st.color || "#0f172a";
        ctx.font = `800 ${Math.round(drawSize * 0.42)}px 'Plus Jakarta Sans', sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(st.content, cx, cy);
        ctx.restore();
      } else if (st.type === "emoji") {
        ctx.save();
        ctx.font = `${Math.round(drawSize * 0.78)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(st.content, cx, cy);
        ctx.restore();
      } else if (st.type === "png") {
        try {
          const pngImg = await loadImage(st.content);
          const aspect = pngImg.width / pngImg.height || 1;
          const dw = aspect >= 1 ? drawSize : drawSize * aspect;
          const dh = aspect >= 1 ? drawSize / aspect : drawSize;
          ctx.drawImage(pngImg, cx - dw / 2, cy - dh / 2, dw, dh);
        } catch {
          // ignore invalid png
        }
      } else {
        try {
          const svgUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(st.content)}`;
          const svgImg = await loadImage(svgUrl);
          ctx.drawImage(svgImg, cx - drawSize / 2, cy - drawSize / 2, drawSize, drawSize);
        } catch {
          // ignore if SVG fails to rasterize
        }
      }
    }

    // Brand / Event watermark footer
    const today = new Date().toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
    ctx.fillStyle = state.template.text;
    ctx.globalAlpha = 0.88;
    ctx.font = "800 32px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(getActiveWatermarkText(), pad, totalH - 74);
    ctx.globalAlpha = 0.72;
    ctx.font = "600 22px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(today, totalW - pad, totalH - 30);
    ctx.globalAlpha = 1;

    return canvas.toDataURL("image/png");
  }

  function downloadImage(dataUrl) {
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `RuangKasa-Booth-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function renderQRCode(urlText) {
    const container = $("qrcode");
    container.innerHTML = "";
    if (typeof QRCode !== "undefined") {
      new QRCode(container, {
        text: urlText,
        width: 180,
        height: 180,
        colorDark: "#0f172a",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.M,
      });
    } else {
      container.innerHTML = `<div style="font-size:12px;color:#475569;padding:12px;">QR library offline.<br/>Gunakan tombol Unduh di bawah.</div>`;
    }
  }

  $("btn-finish-save").addEventListener("click", async () => {
    const dataUrl = await renderComposite();
    state.finalDataUrl = dataUrl;
    $("final-photo-img").src = dataUrl;
    downloadImage(dataUrl);

    let qrTarget = window.location.href;
    let qrMessage =
      "Foto sudah tersimpan di perangkat ini. Scan QR untuk membuka link unduhan.";

    if (CLOUDFLARE_UPLOAD_ENDPOINT) {
      try {
        const res = await fetch(CLOUDFLARE_UPLOAD_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image: dataUrl }),
        });
        const data = await res.json();
        if (res.ok && data.url) {
          qrTarget = data.url;
          qrMessage = "Scan kode QR ini menggunakan kamera HP untuk langsung mengunduh fotomu!";
        } else {
          qrMessage = `Foto tersimpan di perangkat. Server QR belum siap (${data.error || res.status}).`;
        }
      } catch {
        qrMessage = "Gagal mengunggah ke server QR. Foto tetap tersimpan di perangkat ini.";
      }
    }

    $("qr-status-text").textContent = qrMessage;
    renderQRCode(qrTarget);
    showScreen("screen-result");
  });

  $("btn-download-again").addEventListener("click", () => {
    if (state.finalDataUrl) downloadImage(state.finalDataUrl);
  });

  $("btn-new-session").addEventListener("click", () => {
    state.photos = new Array(state.photoCount).fill(null);
    state.stickers = [];
    state.selectedStickerId = null;
    state.finalDataUrl = null;
    showScreen("screen-start");
  });

  // === Admin Login & Dashboard ===
  function populateAdminForm() {
    $("admin-lock-enabled").checked = !!state.admin.lockEnabled;
    $("admin-lock-count").value = String(state.admin.lockCount || 4);
    $("admin-lock-template").value = state.admin.lockTemplateId || "pure-white";
    $("admin-wm-enabled").checked = !!state.admin.wmEnabled;
    $("admin-wm-text").value = state.admin.wmText || "";
    $("admin-wm-start").value = state.admin.wmStart || "";
    $("admin-wm-end").value = state.admin.wmEnd || "";
  }

  $("btn-admin-open").addEventListener("click", () => {
    $("admin-login-error").classList.add("hidden");
    $("admin-login-modal").classList.remove("hidden");
  });

  $("btn-admin-login-cancel").addEventListener("click", () => {
    $("admin-login-modal").classList.add("hidden");
  });

  $("admin-login-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const u = $("admin-username").value.trim();
    const p = $("admin-password").value;
    if (u === "superadmin" && p === "admin") {
      $("admin-login-modal").classList.add("hidden");
      $("admin-login-form").reset();
      populateAdminForm();
      $("admin-dashboard-modal").classList.remove("hidden");
    } else {
      $("admin-login-error").classList.remove("hidden");
    }
  });

  $("btn-admin-logout").addEventListener("click", () => {
    $("admin-dashboard-modal").classList.add("hidden");
  });

  $("btn-admin-save").addEventListener("click", async () => {
    state.admin = {
      ...state.admin,
      lockEnabled: $("admin-lock-enabled").checked,
      lockCount: Number($("admin-lock-count").value) || 4,
      lockTemplateId: $("admin-lock-template").value || "pure-white",
      wmEnabled: $("admin-wm-enabled").checked,
      wmText: $("admin-wm-text").value.trim(),
      wmStart: $("admin-wm-start").value,
      wmEnd: $("admin-wm-end").value,
    };
    if (await saveAdminSettings(state.admin)) {
      $("admin-dashboard-modal").classList.add("hidden");
      alert("Pengaturan admin berhasil disimpan!");
    }
  });

  $("btn-admin-reset").addEventListener("click", () => {
    state.admin = { ...DEFAULT_ADMIN_SETTINGS, overlaysByGrid: {} };
    saveAdminSettings(state.admin);
    populateAdminForm();
  });

  // === Admin Visual Template Designer (Per-Grid & Strip) ===
  let adminDraftOverlaysByGrid = {};
  let designerCount = 4;
  let designerGridId = "g2x2";
  let selectedAdminOvId = null;

  function getDraftOverlays() {
    if (!Array.isArray(adminDraftOverlaysByGrid[designerGridId])) {
      adminDraftOverlaysByGrid[designerGridId] = [];
    }
    return adminDraftOverlaysByGrid[designerGridId];
  }

  function populateDesignerGridOptions(count) {
    const select = $("designer-grid-select");
    const grids = GRID_PRESETS[count] || GRID_PRESETS[4];
    select.innerHTML = "";
    grids.forEach((g) => {
      const opt = document.createElement("option");
      opt.value = g.id;
      opt.textContent = g.name;
      select.appendChild(opt);
    });
    designerGridId = grids[0].id;
    select.value = designerGridId;
  }

  function renderDesignerPreviewCanvas() {
    const tplId = $("admin-lock-template").value || "pure-white";
    const tpl = TEMPLATES.find((t) => t.id === tplId) || TEMPLATES[0];
    const grids = GRID_PRESETS[designerCount] || GRID_PRESETS[4];
    const grid = grids.find((g) => g.id === designerGridId) || grids[0];

    const frame = $("admin-preview-frame");
    const gridEl = $("admin-preview-grid");
    frame.style.background = tpl.bg;
    frame.style.color = tpl.text;
    $("admin-preview-watermark-text").textContent =
      $("admin-wm-text").value.trim() || "RuangKasa Booth";

    gridEl.style.gridTemplateColumns = `repeat(${grid.cols}, 1fr)`;
    gridEl.innerHTML = "";
    for (let i = 0; i < designerCount; i++) {
      const slot = document.createElement("div");
      slot.className = "grid-slot empty-slot-label";
      slot.innerHTML = `<span>Slot #${i + 1}</span>`;
      gridEl.appendChild(slot);
    }

    selectedAdminOvId = null;
    renderAdminDesignerOverlays();
  }

  function initAdminDesignerPalettes() {
    const emojiWrap = $("admin-palette-emoji");
    const svgWrap = $("admin-palette-svg");
    emojiWrap.innerHTML = "";
    svgWrap.innerHTML = "";

    EMOJI_STICKERS.forEach((em) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "palette-item";
      btn.textContent = em;
      btn.addEventListener("click", () => addAdminOverlay("emoji", em));
      emojiWrap.appendChild(btn);
    });

    SVG_STICKERS.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "palette-item";
      btn.innerHTML = item.svg;
      btn.addEventListener("click", () => addAdminOverlay("svg", item.svg));
      svgWrap.appendChild(btn);
    });

    document.querySelectorAll("[data-admin-tab]").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll("[data-admin-tab]").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        const target = tab.dataset.adminTab;
        ["text", "emoji", "svg", "png"].forEach((name) => {
          $(`admin-tab-${name}`).classList.toggle("active", name === target);
        });
      });
    });

    $("designer-count-select").addEventListener("change", (e) => {
      designerCount = Number(e.target.value) || 4;
      populateDesignerGridOptions(designerCount);
      renderDesignerPreviewCanvas();
    });

    $("designer-grid-select").addEventListener("change", (e) => {
      designerGridId = e.target.value;
      renderDesignerPreviewCanvas();
    });
  }

  function openTemplateDesigner() {
    adminDraftOverlaysByGrid = JSON.parse(JSON.stringify(state.admin.overlaysByGrid || {}));
    designerCount = Number($("admin-lock-count").value) || 4;
    $("designer-count-select").value = String(designerCount);
    populateDesignerGridOptions(designerCount);
    renderDesignerPreviewCanvas();
    $("admin-designer-modal").classList.remove("hidden");
  }

  function addAdminOverlay(type, content, color) {
    const baseId = `aov-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const allGridIds = Object.values(GRID_PRESETS).flat().map((g) => g.id);

    allGridIds.forEach((gId) => {
      if (!Array.isArray(adminDraftOverlaysByGrid[gId])) {
        adminDraftOverlaysByGrid[gId] = [];
      }
      adminDraftOverlaysByGrid[gId].push({
        id: `${baseId}-${gId}`,
        type,
        content,
        color: color || "#0f172a",
        xPct: 50,
        yPct: 50,
        size: type === "png" ? 110 : 72,
      });
    });

    selectedAdminOvId = `${baseId}-${designerGridId}`;
    renderAdminDesignerOverlays();
  }

  function renderAdminDesignerOverlays() {
    const layer = $("admin-overlay-layer");
    layer.innerHTML = "";

    getDraftOverlays().forEach((ov) => {
      const el = renderOverlayElement(ov);
      if (ov.id === selectedAdminOvId) el.classList.add("selected");

      let dragging = false;
      el.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        selectedAdminOvId = ov.id;
        dragging = true;
        el.setPointerCapture(e.pointerId);
        layer.querySelectorAll(".placed-sticker").forEach((n) => n.classList.remove("selected"));
        el.classList.add("selected");
        $("admin-overlay-controls").classList.remove("hidden");
      });

      el.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const rect = layer.getBoundingClientRect();
        const xPct = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
        const yPct = Math.max(5, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100));
        ov.xPct = xPct;
        ov.yPct = yPct;
        el.style.left = `${xPct}%`;
        el.style.top = `${yPct}%`;
      });

      el.addEventListener("pointerup", () => (dragging = false));
      el.addEventListener("pointercancel", () => (dragging = false));
      layer.appendChild(el);
    });

    $("admin-overlay-controls").classList.toggle("hidden", !selectedAdminOvId);
  }

  $("btn-open-template-designer").addEventListener("click", openTemplateDesigner);
  $("btn-designer-close").addEventListener("click", () => $("admin-designer-modal").classList.add("hidden"));

  $("btn-admin-add-text").addEventListener("click", () => {
    const txt = $("admin-text-input").value.trim();
    if (!txt) return;
    addAdminOverlay("text", txt, $("admin-text-color").value);
    $("admin-text-input").value = "";
  });

  $("btn-admin-upload-png").addEventListener("click", () => $("admin-png-input").click());
  $("admin-png-input").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const img = await loadImage(reader.result);
        const maxSide = 420;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(img.width * scale));
        c.height = Math.max(1, Math.round(img.height * scale));
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        const webp = c.toDataURL("image/webp", 0.78);
        const compressed = webp.startsWith("data:image/webp") ? webp : c.toDataURL("image/png");
        addAdminOverlay("png", compressed);
      } catch {
        addAdminOverlay("png", reader.result);
      }
      e.target.value = "";
    };
    reader.readAsDataURL(file);
  });

  $("btn-admin-ov-smaller").addEventListener("click", () => {
    const ov = getDraftOverlays().find((o) => o.id === selectedAdminOvId);
    if (ov) {
      ov.size = Math.max(32, ov.size - 14);
      renderAdminDesignerOverlays();
    }
  });

  $("btn-admin-ov-bigger").addEventListener("click", () => {
    const ov = getDraftOverlays().find((o) => o.id === selectedAdminOvId);
    if (ov) {
      ov.size = Math.min(260, ov.size + 14);
      renderAdminDesignerOverlays();
    }
  });

  $("btn-admin-ov-delete").addEventListener("click", () => {
    adminDraftOverlaysByGrid[designerGridId] = getDraftOverlays().filter((o) => o.id !== selectedAdminOvId);
    selectedAdminOvId = null;
    renderAdminDesignerOverlays();
  });

  $("btn-admin-clear-overlays").addEventListener("click", () => {
    adminDraftOverlaysByGrid[designerGridId] = [];
    selectedAdminOvId = null;
    renderAdminDesignerOverlays();
  });

  $("btn-admin-save-overlays").addEventListener("click", async () => {
    const prev = state.admin.overlaysByGrid;
    state.admin.overlaysByGrid = adminDraftOverlaysByGrid;
    const hasAnyOverlay = Object.values(adminDraftOverlaysByGrid).some(
      (arr) => Array.isArray(arr) && arr.length > 0
    );
    if (hasAnyOverlay) {
      state.admin.wmEnabled = true;
      if ($("admin-wm-enabled")) $("admin-wm-enabled").checked = true;
    }
    if (await saveAdminSettings(state.admin)) {
      $("admin-designer-modal").classList.add("hidden");
      alert("Desain template untuk semua grid & strip berhasil disimpan!");
    } else {
      state.admin.overlaysByGrid = prev;
    }
  });

  // Init
  syncAdminSettingsFromCloud();
  initStickerPalette();
  initAdminDesignerPalettes();
})();
