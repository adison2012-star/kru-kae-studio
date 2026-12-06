const state = {
  activeChar: "kate",
  activeCategory: "outfits",
  mode: "image", // 'image', 'video', 'ugc'
  sexyMode: false,
  ultraSexyMode: false,
  rawMode: false,
  travelMode: false,
  bokehMode: false,
  lipSyncReady: false,
  ultraReal: true,
  frame: "medium",
  makeup: "mk_natural",
  selections: {
    outfits: "o1",
    locations: "l1",
    emotions: "e1",
    poses: "p1",
    lighting: "lt1"
  },
  ugcActiveCat: "products",
  ugcSelections: {
    products: "up1",
    actions: "ua1",
    settings: "us1",
    lighting: "ul1",
    scriptId: "usc1"
  },
  ugcScriptText: UGC_DATA.scripts[0].text,
  customText: "",
  searchQuery: "",
  history: []
};

// DOM Elements
const normalWorkspace = document.getElementById("normal-workspace");
const ugcWorkspace = document.getElementById("ugc-workspace");
const itemsGrid = document.getElementById("items-grid");
const searchInput = document.getElementById("search-input");
const btnClearSearch = document.getElementById("btn-clear-search");
const catTabs = document.querySelectorAll("#category-tabs .cat-tab");
const ugcTabs = document.querySelectorAll("#ugc-tabs .ugc-tab");
const ugcItemsGrid = document.getElementById("ugc-items-grid");
const ugcScriptsPills = document.getElementById("ugc-scripts-pills");
const ugcScriptInput = document.getElementById("ugc-script-input");
const ugcWordCount = document.getElementById("ugc-word-count");
const shopeeImgUrl = document.getElementById("shopee-img-url");
const btnDownloadShopee = document.getElementById("btn-download-shopee");
const ugcPreviewWrap = document.getElementById("ugc-preview-wrap");
const ugcPreviewImg = document.getElementById("ugc-preview-img");
const ugcSavedPath = document.getElementById("ugc-saved-path");
const framingGrid = document.getElementById("framing-grid");
const makeupGrid = document.getElementById("makeup-grid");
const makeupControlGroup = document.getElementById("makeup-control-group");
const selectedSlotsEl = document.getElementById("selected-slots");
const promptOutput = document.getElementById("prompt-output");
const charCount = document.getElementById("char-count");
const customInput = document.getElementById("custom-input");
const btnCopy = document.getElementById("btn-copy");
const btnRandom = document.getElementById("btn-random");
const btnSexyMode = document.getElementById("btn-sexy-mode");
const btnUltraSexyMode = document.getElementById("btn-ultra-sexy-mode");
const btnRawMode = document.getElementById("btn-raw-mode");
const btnTravelMode = document.getElementById("btn-travel-mode");
const btnBokehMode = document.getElementById("btn-bokeh-mode");
const btnRealismMode = document.getElementById("btn-realism-mode");
const modeImageBtn = document.getElementById("mode-image");
const modeVideoBtn = document.getElementById("mode-video");
const modeUgcBtn = document.getElementById("mode-ugc");
const btnLipSyncReady = document.getElementById("btn-lipsync-ready");
const captionOutput = document.getElementById("caption-output");
const btnNextCaption = document.getElementById("btn-next-caption");
const btnCopyCaption = document.getElementById("btn-copy-caption");
let captionIndex = 0;
const presetsContainer = document.getElementById("presets-container");
const historyList = document.getElementById("history-list");
const toast = document.getElementById("mc-toast");
const headerAvatar = document.getElementById("header-avatar");
const headerTitle = document.getElementById("header-title");
const headerSubtitle = document.getElementById("header-subtitle");
const charBtns = document.querySelectorAll(".char-btn");

// Initialize App
function init() {
  createSakuraPetals();
  renderPresets();
  renderFraming();
  renderMakeupStyles();
  renderItems();
  renderUgcItems();
  renderUgcScripts();
  updateSelectedSummary();
  buildPrompt();
  attachEvents();
}

// Falling Sakura Pixel Petals
function createSakuraPetals() {
  const container = document.getElementById("petal-container");
  const count = 18;
  for (let i = 0; i < count; i++) {
    const petal = document.createElement("div");
    petal.className = "sakura-petal";
    petal.style.left = Math.random() * 100 + "vw";
    petal.style.animationDuration = (6 + Math.random() * 8) + "s";
    petal.style.animationDelay = (Math.random() * 5) + "s";
    const size = 6 + Math.floor(Math.random() * 6);
    petal.style.width = size + "px";
    petal.style.height = size + "px";
    container.appendChild(petal);
  }
}

// Helper to get items for current mode & character
function getCategoryItems(cat) {
  if (state.travelMode && TRAVEL_DATA[cat]) {
    return TRAVEL_DATA[cat];
  }
  if (state.rawMode && RAW_LIFE_DATA[cat]) {
    return RAW_LIFE_DATA[cat];
  }
  if (state.ultraSexyMode) {
    if (ULTRA_SEXY_DATA[cat]) return ULTRA_SEXY_DATA[cat];
    if (SEXY_DATA[cat]) return SEXY_DATA[cat];
  }
  if (state.sexyMode && SEXY_DATA[cat]) {
    return SEXY_DATA[cat];
  }
  if (state.activeChar === "mali" && MALI_DATA[cat]) {
    return MALI_DATA[cat];
  }
  return CATEGORIES[cat].items;
}

// Sync category tabs and reset selections to valid items for active character/mode
function syncCharacterDataAndTabs() {
  const outfits = getCategoryItems("outfits");
  const locations = getCategoryItems("locations");
  const emotions = getCategoryItems("emotions");
  const poses = getCategoryItems("poses");
  const lighting = getCategoryItems("lighting");

  state.selections.outfits = outfits[0].id;
  state.selections.locations = locations[0].id;
  state.selections.emotions = emotions[0].id;
  state.selections.poses = poses[0].id;
  state.selections.lighting = lighting[0].id;

  const suffix = state.travelMode ? " เที่ยว" : (state.rawMode ? " หน้าสด" : (state.ultraSexyMode ? " Ultra" : (state.sexyMode ? " Sexy" : (state.activeChar === "mali" ? " มะลิ" : ""))));
  document.querySelector('[data-cat="outfits"]').textContent = `👗 เสื้อผ้า${suffix} (${outfits.length})`;
  document.querySelector('[data-cat="locations"]').textContent = `📍 สถานที่${suffix} (${locations.length})`;
  document.querySelector('[data-cat="emotions"]').textContent = `😊 อารมณ์${suffix} (${emotions.length})`;
  document.querySelector('[data-cat="poses"]').textContent = `🤸‍♀️ ท่าทาง${suffix} (${poses.length})`;
  document.querySelector('[data-cat="lighting"]').textContent = `✨ แสง${suffix} (${lighting.length})`;
}

// Render Hotbar Presets
function renderPresets() {
  presetsContainer.innerHTML = "";
  let activePresets = QUICK_PRESETS;
  if (state.travelMode) {
    activePresets = TRAVEL_DATA.presets;
  } else if (state.rawMode) {
    activePresets = RAW_LIFE_DATA.presets;
  } else if (state.ultraSexyMode) {
    activePresets = ULTRA_SEXY_DATA.presets;
  } else if (state.sexyMode) {
    activePresets = SEXY_DATA.presets;
  } else if (state.activeChar === "mali") {
    activePresets = MALI_PRESETS;
  }
  activePresets.forEach(preset => {
    const btn = document.createElement("button");
    btn.className = "hotbar-slot";
    btn.textContent = preset.name;
    btn.onclick = () => {
      state.mode = preset.mode;
      state.frame = preset.frame;
      state.selections = {
        outfits: preset.outfit,
        locations: preset.location,
        emotions: preset.emotion,
        poses: preset.pose,
        lighting: preset.lighting
      };
      updateModeButtons();
      renderFraming();
      renderItems();
      updateSelectedSummary();
      buildPrompt();
      showToast("⚡ โหลดสูตรสำเร็จ: " + preset.name);
    };
    presetsContainer.appendChild(btn);
  });
}

// Render Framing Buttons
function renderFraming() {
  framingGrid.innerHTML = "";
  FRAMING_OPTIONS.forEach(opt => {
    const btn = document.createElement("button");
    btn.className = "frame-pill" + (state.frame === opt.id ? " active" : "");
    btn.textContent = opt.th;
    btn.onclick = () => {
      state.frame = opt.id;
      renderFraming();
      buildPrompt();
    };
    framingGrid.appendChild(btn);
  });
}

// Render Makeup Styles & Auto-Match Outfit/Location/Emotion/Pose
function renderMakeupStyles() {
  makeupGrid.innerHTML = "";
  MAKEUP_STYLES.forEach(style => {
    const btn = document.createElement("button");
    btn.className = "frame-pill" + (state.makeup === style.id ? " active" : "");
    btn.textContent = style.th;
    btn.onclick = () => {
      state.makeup = style.id;
      // Auto-sync matching outfit, location, emotion, pose, and lighting when in standard Kru Kae mode
      if (state.activeChar === "kate" && !state.sexyMode && !state.ultraSexyMode && !state.rawMode && !state.travelMode && style.match) {
        state.selections = { ...style.match };
        renderItems();
        updateSelectedSummary();
      }
      renderMakeupStyles();
      buildPrompt();
      showToast(`💄 เลือกเมคอัพ + จับคู่ลุค "${style.th}" แล้ว!`);
    };
    makeupGrid.appendChild(btn);
  });
}

// Render Items for Active Category
function renderItems() {
  const itemsList = getCategoryItems(state.activeCategory);
  const query = state.searchQuery.trim().toLowerCase();
  const filtered = itemsList
    .filter(item => item.th.toLowerCase().includes(query) || item.en.toLowerCase().includes(query))
    .sort((a, b) => (b.fav ? 1 : 0) - (a.fav ? 1 : 0));

  itemsGrid.innerHTML = "";
  if (filtered.length === 0) {
    itemsGrid.innerHTML = `<div style="grid-column: 1/-1; text-align:center; padding: 20px; color: var(--text-muted);">ไม่พบรายการที่ค้นหา 😢</div>`;
    return;
  }

  filtered.forEach((item, index) => {
    const isSelected = state.selections[state.activeCategory] === item.id;
    const card = document.createElement("button");
    card.className = "item-card" + (item.fav ? " fav-item" : "") + (isSelected ? " selected" : "");
    let icon = state.sexyMode ? (isSelected ? "🖤" : "🥀") : (isSelected ? "💖" : "🌸");
    if (item.fav) icon = isSelected ? "💖" : "❤️";
    card.innerHTML = `<span>${icon}</span> <span>${item.th}</span>`;
    card.onclick = () => {
      state.selections[state.activeCategory] = item.id;
      renderItems();
      updateSelectedSummary();
      buildPrompt();
    };
    itemsGrid.appendChild(card);
  });
}

// Find Item Object
function getSelectedItem(cat) {
  const id = state.selections[cat];
  const itemsList = getCategoryItems(cat);
  return itemsList.find(i => i.id === id) || itemsList[0];
}

// Update Summary Slots
function updateSelectedSummary() {
  selectedSlotsEl.innerHTML = "";

  if (state.mode === "ugc") {
    const uLabels = {
      products: "📦 สินค้า",
      actions: "✋ ท่าทางมือ",
      settings: "🏠 ฉากหลัง",
      lighting: "💡 แสง/มือถือ"
    };
    Object.keys(uLabels).forEach(cat => {
      const list = UGC_DATA[cat];
      const item = list.find(i => i.id === state.ugcSelections[cat]) || list[0];
      const row = document.createElement("div");
      row.className = "slot-row";
      row.innerHTML = `<strong>${uLabels[cat]}:</strong> <span class="slot-val" title="${item.th}">${item.th}</span>`;
      selectedSlotsEl.appendChild(row);
    });
    return;
  }

  const labels = {
    outfits: "👗 เสื้อผ้า",
    locations: "📍 สถานที่",
    emotions: "😊 อารมณ์",
    poses: "🤸‍♀️ ท่าทาง",
    lighting: "✨ แสง/เวลา"
  };

  Object.keys(labels).forEach(cat => {
    const item = getSelectedItem(cat);
    const row = document.createElement("div");
    row.className = "slot-row";
    row.innerHTML = `<strong>${labels[cat]}:</strong> <span class="slot-val" title="${item.th}">${item.th}</span>`;
    selectedSlotsEl.appendChild(row);
  });
}

// Assemble Final English Prompt
function buildPrompt() {
  const custom = state.customText.trim();

  if (state.mode === "ugc") {
    const prod = (UGC_DATA.products.find(i => i.id === state.ugcSelections.products) || UGC_DATA.products[0]).en;
    const act = (UGC_DATA.actions.find(i => i.id === state.ugcSelections.actions) || UGC_DATA.actions[0]).en;
    const set = (UGC_DATA.settings.find(i => i.id === state.ugcSelections.settings) || UGC_DATA.settings[0]).en;
    const light = (UGC_DATA.lighting.find(i => i.id === state.ugcSelections.lighting) || UGC_DATA.lighting[0]).en;
    const script = state.ugcScriptText.trim();

    const ugcPrompt = `First-person POV UGC review video, no face or full character shown, showing only cute young Thai female hands ${act} (${prod}). Shot ${set}, ${light}. Authentic friend-recommending-to-friend review vibe, unstaged real-life atmosphere, natural skin texture and hand movement, zero studio polish, 4k realism.${custom ? " " + custom + "." : ""} Voiceover (sweet, playful, friendly young Thai female voice): "${script}"`;
    promptOutput.value = ugcPrompt.replace(/\s+/g, " ").trim();
    charCount.textContent = `${promptOutput.value.length} chars`;
    updateSmartCaption();
    return;
  }

  const outfit = getSelectedItem("outfits").en;
  const location = getSelectedItem("locations").en;
  const emotion = getSelectedItem("emotions").en;
  const pose = getSelectedItem("poses").en;
  const lighting = getSelectedItem("lighting").en;
  const frameObj = FRAMING_OPTIONS.find(f => f.id === state.frame) || FRAMING_OPTIONS[1];

  const charDNA = CHARACTERS[state.activeChar] || CHARACTERS.kate;
  const makeupObj = MAKEUP_STYLES.find(m => m.id === state.makeup) || MAKEUP_STYLES[0];
  const makeupMod = (!state.rawMode && makeupObj) ? `${makeupObj.en}, ` : "";
  const vibeMod = state.ultraSexyMode
    ? "glamour editorial allure, flattering décolletage accentuating her fuller C/D-cup bust and 35-23-35 hourglass curves tastefully, "
    : (state.sexyMode ? "alluring, confident, seductive yet classy charm, " : "");
  let finalPrompt = "";

  if (state.rawMode) {
    const bareName = state.activeChar === "mali"
      ? "a real 20-year-old Thai female college student named Mali, completely bare-faced with zero makeup, natural pale lips, bare eyebrows, natural dimples, clean brushed hair in a high bun with white scrunchie"
      : "a real 24-year-old Thai kindergarten teacher named Kru Kae Supansa in rural Loei, Isan Thailand, completely bare-faced with zero makeup, natural pale rosy bare lips, bare natural eyebrows, subtle natural under-eye creases, clean neatly combed dark brown hair with soft airy bangs, ONE tiny natural beauty mark mole below the right corner of her lower lip, natural 35-23-35 figure";
    if (state.mode === "image") {
      finalPrompt = `Hasty candid ${frameObj.en} of ${bareName}. She is ${outfit}, ${pose}, ${emotion}. Set ${location}, under ${lighting}. ${custom ? custom + ". " : ""}unpolished everyday smartphone snapshot, slight handheld motion blur, soft imperfect lens focus, noticeable phone sensor grain, zero bokeh, zero color grading, zero studio lighting, clean tidy modest environment, strictly authentic rural Thailand.`;
    } else {
      finalPrompt = `Raw hasty handheld smartphone video of ${bareName}, ${frameObj.en}. She is ${outfit}, ${pose}, ${emotion}. Background ${location}, ${lighting}. ${custom ? custom + ". " : ""}slight handheld camera shake, soft imperfect phone autofocus, natural unedited real-life footage, zero color grading, zero studio polish, clean tidy modest environment, strictly rural Thailand.`;
    }
  } else if (state.ultraReal) {
    const cleanLighting = lighting.replace(/\b(cinematic|dramatic|high-fashion editorial|polished)\b/gi, "natural");
    if (state.mode === "image") {
      finalPrompt = `Candid ${frameObj.en} of ${charDNA.realBase} ${makeupMod}${vibeMod}She is ${outfit}, ${pose}, ${emotion}. Set ${location}, with ${cleanLighting}. ${custom ? custom + ". " : ""}${charDNA.realImageSuffix}`;
    } else {
      finalPrompt = `${charDNA.realVideoPrefix} ${frameObj.en}. ${makeupMod}${vibeMod}She is ${outfit}, ${pose}, ${emotion}. Background ${location}, ${cleanLighting}. ${custom ? custom + ". " : ""}${charDNA.realVideoSuffix}`;
    }
  } else {
    if (state.mode === "image") {
      finalPrompt = `${frameObj.en} of ${charDNA.base} ${makeupMod}${vibeMod}She is ${outfit}, ${pose}, ${emotion}. Set ${location}, illuminated by ${lighting}. ${custom ? custom + ". " : ""}${charDNA.imageSuffix}`;
    } else {
      finalPrompt = `${charDNA.videoPrefix} ${frameObj.en}. ${makeupMod}${vibeMod}She is ${outfit}, ${pose}, ${emotion}. Background ${location}, ${lighting}. ${custom ? custom + ". " : ""}${charDNA.videoSuffix}`;
    }
  }

  if (state.travelMode) {
    finalPrompt = finalPrompt
      .replace(/strictly authentic rural Isan Thailand[^,.]*[,.]?/gi, "")
      .replace(/zero foreign or Western architecture[,.]?/gi, "")
      .replace(/zero foreign scenery[,.]?/gi, "")
      .replace(/strictly authentic Thai Isan scenery[,.]?/gi, "");
  }

  if (state.bokehMode) {
    finalPrompt = finalPrompt
      .replace(/zero bokeh[,.]?/gi, "")
      .replace(/shot on iPhone 15 Pro[^,.]*[,.]?/gi, "shot on 85mm f/1.2 telephoto portrait lens,");
    finalPrompt = `Extreme shallow depth of field portrait shot on 85mm f/1.2 lens, subject in razor-sharp focus while the entire background is heavily blurred into creamy soft bokeh. ${finalPrompt} Heavy creamy out-of-focus background blur.`;
  }

  if (state.mode === "video" && state.lipSyncReady) {
    finalPrompt += " CRITICAL LIP-SYNC PREP: facing directly at the camera with steady eye contact, gentle closed-lip smile with mouth mostly still and closed ready for external lip-syncing, hands kept completely away from face and mouth.";
  }

  promptOutput.value = finalPrompt.replace(/\s+/g, " ").trim();
  charCount.textContent = `${promptOutput.value.length} chars`;
  updateSmartCaption();
}

// Generate Context-Aware Cute Thai Social Caption (~10 words)
function getCaptionPool() {
  if (state.mode === "ugc") return CAPTION_BANK.ugc;
  if (state.rawMode) return CAPTION_BANK.raw;
  if (state.sexyMode || state.ultraSexyMode) return CAPTION_BANK.sexy;

  const combinedTh = [
    getSelectedItem("locations").th,
    getSelectedItem("poses").th,
    getSelectedItem("outfits").th
  ].join(" ");

  if (/หมา|แมว/.test(combinedTh)) return CAPTION_BANK.pets;
  if (/วัด|ตักบาตร|ทำบุญ|ไหว้/.test(combinedTh)) return CAPTION_BANK.merit;
  if (/ก๋วยเตี๋ยว|ส้มตำ|ชาเย็น|กาแฟ|กิน|อาหาร|คาเฟ่/.test(combinedTh)) return CAPTION_BANK.food;
  if (/วิ่ง|โยคะ|แบด|กีฬา|ออกกำลัง|ฟิตเนส|จักรยาน/.test(combinedTh)) return CAPTION_BANK.fitness;
  if (state.activeChar === "mali") return CAPTION_BANK.mali;
  if (/โรงเรียน|อนุบาล|พักครู|เสาธง|การบ้าน|สอน/.test(combinedTh)) return CAPTION_BANK.school;
  return CAPTION_BANK.general;
}

function getEngineKey() {
  if (state.mode === "ugc") return "ugc";
  if (state.rawMode) return "raw";
  if (state.sexyMode || state.ultraSexyMode) return "sexy";
  if (state.activeChar === "mali") return "mali";
  return "kate_normal";
}

function generateDynamicCaption() {
  const engine = CAPTION_ENGINE[getEngineKey()] || CAPTION_ENGINE.kate_normal;
  const op = engine.openers[Math.floor(Math.random() * engine.openers.length)];
  const br = engine.bridges[Math.floor(Math.random() * engine.bridges.length)];
  const cl = engine.closers[Math.floor(Math.random() * engine.closers.length)];
  const tg = engine.tags[Math.floor(Math.random() * engine.tags.length)];
  return `${op} ${br}${cl} ${tg}`;
}

function updateSmartCaption() {
  const pool = getCaptionPool();
  // Alternate between curated context-specific captions and 1,500+ dynamic combinations
  if (captionIndex === 0) {
    captionOutput.value = pool[0];
  } else if (captionIndex < pool.length && captionIndex % 3 === 1) {
    captionOutput.value = pool[captionIndex % pool.length];
  } else {
    captionOutput.value = generateDynamicCaption();
  }
}

// Update Mode Toggle UI
function updateModeButtons() {
  modeImageBtn.classList.toggle("active", state.mode === "image");
  modeVideoBtn.classList.toggle("active", state.mode === "video");
  modeUgcBtn.classList.toggle("active", state.mode === "ugc");

  btnLipSyncReady.style.display = state.mode === "video" ? "block" : "none";

  if (state.mode === "ugc") {
    normalWorkspace.style.display = "none";
    ugcWorkspace.style.display = "block";
  } else {
    normalWorkspace.style.display = "block";
    ugcWorkspace.style.display = "none";
  }
}

// Render UGC Items
function renderUgcItems() {
  const list = UGC_DATA[state.ugcActiveCat];
  ugcItemsGrid.innerHTML = "";
  list.forEach(item => {
    const isSel = state.ugcSelections[state.ugcActiveCat] === item.id;
    const card = document.createElement("button");
    card.className = "item-card" + (isSel ? " selected" : "");
    card.innerHTML = `<span>${isSel ? "🛍️" : "✨"}</span> <span>${item.th}</span>`;
    card.onclick = () => {
      state.ugcSelections[state.ugcActiveCat] = item.id;
      renderUgcItems();
      updateSelectedSummary();
      buildPrompt();
    };
    ugcItemsGrid.appendChild(card);
  });
}

// Render UGC Script Pills & Word Count
function renderUgcScripts() {
  ugcScriptsPills.innerHTML = "";
  UGC_DATA.scripts.forEach(sc => {
    const btn = document.createElement("button");
    btn.className = "ugc-script-pill" + (state.ugcSelections.scriptId === sc.id ? " active" : "");
    btn.textContent = sc.th;
    btn.onclick = () => {
      state.ugcSelections.scriptId = sc.id;
      state.ugcScriptText = sc.text;
      ugcScriptInput.value = sc.text;
      updateUgcWordCount();
      renderUgcScripts();
      buildPrompt();
    };
    ugcScriptsPills.appendChild(btn);
  });
  ugcScriptInput.value = state.ugcScriptText;
  updateUgcWordCount();
}

function updateUgcWordCount() {
  const txt = state.ugcScriptText.trim();
  // Approximate Thai word count / segment
  const approxWords = txt ? Math.max(1, Math.round(txt.length / 4.2)) : 0;
  ugcWordCount.textContent = `ความยาวโดยประมาณ: ~${approxWords} คำ (${txt.length} ตัวอักษร)`;
}

// Download Shopee Product Image via Local Python Server
async function downloadShopeeImage() {
  const url = shopeeImgUrl.value.trim();
  if (!url) {
    showToast("❌ กรุณาวางลิงก์รูปภาพจาก Shopee ก่อนครับ");
    return;
  }
  btnDownloadShopee.disabled = true;
  btnDownloadShopee.textContent = "⏳ กำลังโหลด...";
  try {
    const res = await fetch("/api/download-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url })
    });
    const data = await res.json();
    if (data.ok) {
      const imgSrc = data.data_url || data.preview_url;
      ugcPreviewImg.src = imgSrc;
      if (data.local_path) {
        ugcSavedPath.textContent = `บันทึกไว้ที่: ${data.local_path}`;
      } else {
        ugcSavedPath.innerHTML = `<a href="${imgSrc}" download="${data.filename || 'shopee_product.jpg'}" style="color:var(--neon-cyan); font-weight:700;">💾 กดที่นี่เพื่อบันทึกรูปลงมือถือ/เครื่อง</a>`;
      }
      ugcPreviewWrap.style.display = "flex";
      showToast("✅ โหลดรูปสินค้าสำเร็จ!");
    } else {
      showToast("❌ " + (data.error || "ดาวน์โหลดไม่สำเร็จ"));
    }
  } catch (err) {
    showToast("❌ เชื่อมต่อ Local Server ไม่ได้ กรุณารัน server.py");
  } finally {
    btnDownloadShopee.disabled = false;
    btnDownloadShopee.textContent = "📥 โหลดรูป";
  }
}

// Copy to Clipboard
async function copyPrompt() {
  const text = promptOutput.value;
  try {
    await navigator.clipboard.writeText(text);
  } catch (err) {
    promptOutput.select();
    document.execCommand("copy");
  }

  addToHistory(text);
  showToast("✅ คัดลอก Prompt เรียบร้อย พร้อมวางใน Flow!");
}

function addToHistory(text) {
  if (state.history[0] === text) return;
  state.history.unshift(text);
  if (state.history.length > 8) state.history.pop();
  renderHistory();
}

function renderHistory() {
  if (state.history.length === 0) return;
  historyList.innerHTML = "";
  state.history.forEach(item => {
    const div = document.createElement("div");
    div.className = "history-item";
    div.textContent = item;
    div.title = "คลิกเพื่อ Copy ซ้ำ";
    div.onclick = async () => {
      await navigator.clipboard.writeText(item);
      showToast("✅ คัดลอกซ้ำจากประวัติแล้ว!");
    };
    historyList.appendChild(div);
  });
}

// Randomize All Categories (Handles Normal, Sexy, and UGC)
function randomizeCombo() {
  if (state.mode === "ugc") {
    ["products", "actions", "settings", "lighting"].forEach(cat => {
      const list = UGC_DATA[cat];
      state.ugcSelections[cat] = list[Math.floor(Math.random() * list.length)].id;
    });
    const randScript = UGC_DATA.scripts[Math.floor(Math.random() * UGC_DATA.scripts.length)];
    state.ugcSelections.scriptId = randScript.id;
    state.ugcScriptText = randScript.text;
    renderUgcItems();
    renderUgcScripts();
    updateSelectedSummary();
    buildPrompt();
    showToast("🎲 สุ่มคอมโบ UGC Shopee ใหม่แล้ว!");
    return;
  }

  Object.keys(CATEGORIES).forEach(cat => {
    const items = getCategoryItems(cat);
    const rand = items[Math.floor(Math.random() * items.length)];
    state.selections[cat] = rand.id;
  });
  renderItems();
  updateSelectedSummary();
  buildPrompt();
  showToast("🎲 สุ่มคอมโบใหม่เรียบร้อย!");
}

function resetSpecialModes(except) {
  if (except !== "sexy" && state.sexyMode) {
    state.sexyMode = false;
    document.body.classList.remove("sexy-mode");
    btnSexyMode.classList.remove("active");
    btnSexyMode.textContent = "🖤 SEXY MODE: OFF";
  }
  if (except !== "ultraSexy" && state.ultraSexyMode) {
    state.ultraSexyMode = false;
    document.body.classList.remove("ultra-sexy-mode");
    btnUltraSexyMode.classList.remove("active");
    btnUltraSexyMode.textContent = "🔥 ULTRA SEXY: OFF";
  }
  if (except !== "raw" && state.rawMode) {
    state.rawMode = false;
    btnRawMode.classList.remove("active");
    btnRawMode.textContent = "🍃 RAW / หน้าสด: OFF";
  }
  if (except !== "travel" && state.travelMode) {
    state.travelMode = false;
    btnTravelMode.classList.remove("active");
    btnTravelMode.textContent = "✈️ เที่ยว JP/KR/CN: OFF";
  }
}

// Toggle Sexy Mode (Black Sakura)
function toggleSexyMode() {
  state.sexyMode = !state.sexyMode;
  if (state.sexyMode) resetSpecialModes("sexy");
  document.body.classList.toggle("sexy-mode", state.sexyMode);
  btnSexyMode.classList.toggle("active", state.sexyMode);

  if (state.sexyMode) {
    btnSexyMode.textContent = "🖤 SEXY MODE: ON";
    showToast("🖤 เปิดโหมด Sexy ครบทั้ง 5 หมวด (ซากุระสีดำ)!");
  } else {
    btnSexyMode.textContent = "🖤 SEXY MODE: OFF";
    showToast("🌸 กลับสู่โหมดปกติแล้ว");
  }

  syncCharacterDataAndTabs();
  renderPresets();
  renderItems();
  updateSelectedSummary();
  buildPrompt();
}

// Toggle Ultra Sexy Mode (Flow-Safe Glamour & Curves)
function toggleUltraSexyMode() {
  state.ultraSexyMode = !state.ultraSexyMode;
  if (state.ultraSexyMode) resetSpecialModes("ultraSexy");
  document.body.classList.toggle("ultra-sexy-mode", state.ultraSexyMode);
  btnUltraSexyMode.classList.toggle("active", state.ultraSexyMode);

  if (state.ultraSexyMode) {
    btnUltraSexyMode.textContent = "🔥 ULTRA SEXY: ON";
    showToast("🔥 เปิดโหมด ULTRA SEXY (ชุดใหม่ & ท่าทางใหม่ ผ่าน Flow ได้)!");
  } else {
    btnUltraSexyMode.textContent = "🔥 ULTRA SEXY: OFF";
    showToast("🌸 ปิดโหมด Ultra Sexy แล้ว");
  }

  syncCharacterDataAndTabs();
  renderPresets();
  renderItems();
  updateSelectedSummary();
  buildPrompt();
}

// Toggle Raw / No-Makeup Mode
function toggleRawMode() {
  state.rawMode = !state.rawMode;
  if (state.rawMode) resetSpecialModes("raw");
  btnRawMode.classList.toggle("active", state.rawMode);

  if (state.rawMode) {
    btnRawMode.textContent = "🍃 RAW / หน้าสด: ON";
    showToast("🍃 เปิดโหมดหน้าสด เรียลๆ กล้องมือถือไม่ชัดแล้ว!");
  } else {
    btnRawMode.textContent = "🍃 RAW / หน้าสด: OFF";
    showToast("🌸 ปิดโหมดหน้าสดแล้ว");
  }

  syncCharacterDataAndTabs();
  renderPresets();
  renderItems();
  updateSelectedSummary();
  buildPrompt();
}

// Toggle Travel Mode (Japan #1, Korea, China)
function toggleTravelMode() {
  state.travelMode = !state.travelMode;
  if (state.travelMode) resetSpecialModes("travel");
  btnTravelMode.classList.toggle("active", state.travelMode);

  if (state.travelMode) {
    btnTravelMode.textContent = "✈️ เที่ยว JP/KR/CN: ON";
    showToast("✈️ เปิดโหมดเที่ยวญี่ปุ่น / เกาหลี / จีน แล้ว!");
  } else {
    btnTravelMode.textContent = "✈️ เที่ยว JP/KR/CN: OFF";
    showToast("🌸 กลับสู่โหมดชีวิตประจำวันเมืองเลยแล้ว");
  }

  syncCharacterDataAndTabs();
  renderPresets();
  renderItems();
  updateSelectedSummary();
  buildPrompt();
}
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2400);
}

// Event Listeners
function attachEvents() {
  catTabs.forEach(tab => {
    tab.onclick = () => {
      catTabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      state.activeCategory = tab.dataset.cat;
      state.searchQuery = "";
      searchInput.value = "";
      renderItems();
    };
  });

  searchInput.oninput = (e) => {
    state.searchQuery = e.target.value;
    renderItems();
  };

  btnClearSearch.onclick = () => {
    state.searchQuery = "";
    searchInput.value = "";
    renderItems();
  };

  customInput.oninput = (e) => {
    state.customText = e.target.value;
    buildPrompt();
  };

  modeImageBtn.onclick = () => {
    state.mode = "image";
    updateModeButtons();
    updateSelectedSummary();
    buildPrompt();
  };

  modeVideoBtn.onclick = () => {
    state.mode = "video";
    updateModeButtons();
    updateSelectedSummary();
    buildPrompt();
  };

  modeUgcBtn.onclick = () => {
    state.mode = "ugc";
    updateModeButtons();
    updateSelectedSummary();
    buildPrompt();
    showToast("🛍️ เข้าสู่โหมด UGC Shopee POV แล้ว!");
  };

  ugcTabs.forEach(tab => {
    tab.onclick = () => {
      ugcTabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      state.ugcActiveCat = tab.dataset.ucat;
      renderUgcItems();
    };
  });

  ugcScriptInput.oninput = (e) => {
    state.ugcScriptText = e.target.value;
    updateUgcWordCount();
    buildPrompt();
  };

  btnDownloadShopee.onclick = downloadShopeeImage;

  btnCopy.onclick = copyPrompt;
  btnNextCaption.onclick = () => {
    captionIndex++;
    updateSmartCaption();
    showToast("🔄 เปลี่ยนแคปชั่นใหม่แล้ว!");
  };
  btnCopyCaption.onclick = async () => {
    const cap = captionOutput.value;
    try {
      await navigator.clipboard.writeText(cap);
    } catch (e) {
      captionOutput.select();
      document.execCommand("copy");
    }
    showToast("💬 ก๊อปปี้แคปชั่นโพสต์เรียบร้อย!");
  };
  btnRandom.onclick = randomizeCombo;
  btnSexyMode.onclick = toggleSexyMode;
  btnUltraSexyMode.onclick = toggleUltraSexyMode;
  btnRawMode.onclick = toggleRawMode;
  btnTravelMode.onclick = toggleTravelMode;
  btnBokehMode.onclick = () => {
    state.bokehMode = !state.bokehMode;
    btnBokehMode.classList.toggle("active", state.bokehMode);
    btnBokehMode.textContent = state.bokehMode ? "📷 หน้าชัดหลังเบลอ: ON" : "📷 หน้าชัดหลังเบลอ: OFF";
    buildPrompt();
    showToast(state.bokehMode ? "📷 เปิดโหมดหน้าชัดหลังเบลอละลาย (f/1.4 Bokeh) แล้ว!" : "📷 ปิดโหมดหน้าชัดหลังเบลอแล้ว");
  };
  btnLipSyncReady.onclick = () => {
    state.lipSyncReady = !state.lipSyncReady;
    btnLipSyncReady.classList.toggle("active", state.lipSyncReady);
    btnLipSyncReady.textContent = state.lipSyncReady
      ? "👄 LIP-SYNC READY (เข้า Colab ปากตรงเสียง): ON"
      : "👄 LIP-SYNC READY (เข้า Colab ปากตรงเสียง): OFF";
    buildPrompt();
    showToast(state.lipSyncReady ? "👄 ล็อกปากนิ่งมองกล้อง พร้อมส่งเข้า Google Colab แล้ว!" : "🎬 ปิดโหมด Lip-Sync Ready แล้ว");
  };
  btnRealismMode.onclick = () => {
    state.ultraReal = !state.ultraReal;
    btnRealismMode.classList.toggle("active", state.ultraReal);
    btnRealismMode.textContent = state.ultraReal ? "📸 ULTRA-REAL: ON" : "📸 ULTRA-REAL: OFF";
    buildPrompt();
    showToast(state.ultraReal ? "📸 เปิดโหมดภาพถ่ายคนจริง 100% (Anti-AI Look)!" : "✨ สลับเป็นโหมด Studio สวยคมแล้ว");
  };

  charBtns.forEach(btn => {
    btn.onclick = () => {
      const charId = btn.dataset.char;
      state.activeChar = charId;
      charBtns.forEach(b => b.classList.toggle("active", b.dataset.char === charId));
      const charObj = CHARACTERS[charId];
      headerAvatar.src = charObj.avatar;
      headerTitle.textContent = charObj.title;
      headerSubtitle.textContent = charObj.subtitle;
      syncCharacterDataAndTabs();
      renderPresets();
      renderItems();
      updateSelectedSummary();
      buildPrompt();
      showToast(`✨ สลับตัวละครเป็น ${charObj.name} แล้ว!`);
    };
  });
}

init();
