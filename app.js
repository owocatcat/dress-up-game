const STAGE_ID = "stage";
const BASE_SLOT_ID = "base-slot";
const PARTS_LIST_ID = "parts-list";
const PARTS_COUNT_ID = "parts-count";
const MANIFEST_URL = "data/parts.json";

let topZ = 10;

async function loadManifest() {
  const res = await fetch(MANIFEST_URL, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`無法載入 ${MANIFEST_URL} (${res.status})`);
  }
  return res.json();
}

function renderBase(base) {
  const slot = document.getElementById(BASE_SLOT_ID);
  slot.innerHTML = "";

  if (!base || !base.src) {
    slot.innerHTML = `
      <div class="placeholder">
        <div class="placeholder-title">尚未放入素體</div>
        <div class="placeholder-text">請將素體圖片放到 <code>assets/base/</code></div>
      </div>
    `;
    return;
  }

  const img = document.createElement("img");
  img.src = base.src;
  img.alt = base.name || "素體";
  img.draggable = false;
  img.addEventListener("error", () => {
    slot.innerHTML = `
      <div class="placeholder">
        <div class="placeholder-title">素體圖片載入失敗</div>
        <div class="placeholder-text">請確認 <code>${escapeHtml(base.src)}</code> 是否存在</div>
      </div>
    `;
  });
  slot.appendChild(img);
}

function renderParts(parts) {
  const list = document.getElementById(PARTS_LIST_ID);
  const count = document.getElementById(PARTS_COUNT_ID);
  list.innerHTML = "";

  const items = Array.isArray(parts) ? parts : [];
  count.textContent = items.length ? `${items.length} 個部件` : "";

  if (!items.length) {
    list.innerHTML = `
      <div class="empty">
        尚未有部件<br>
        請將圖片放到 <code>assets/parts/</code><br>
        <small>檔名會自動成為顯示名稱</small>
      </div>
    `;
    return;
  }

  for (const part of items) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "part-btn";
    btn.title = `加入：${part.name || ""}`;

    const thumb = document.createElement("img");
    thumb.className = "part-thumb";
    thumb.src = part.src;
    thumb.alt = part.name || "部件";
    thumb.loading = "lazy";
    thumb.draggable = false;
    thumb.addEventListener("error", () => {
      thumb.style.opacity = "0.25";
      thumb.alt = `${part.name || "部件"}（載入失敗）`;
    });

    const name = document.createElement("span");
    name.className = "part-name";
    name.textContent = part.name || "未命名部件";

    btn.appendChild(thumb);
    btn.appendChild(name);
    btn.addEventListener("click", () => addPartToStage(part));
    list.appendChild(btn);
  }
}

function clearSelection() {
  document.querySelectorAll(".stage-item.selected").forEach((el) => el.classList.remove("selected"));
}

function selectItem(item) {
  clearSelection();
  item.classList.add("selected");
  item.style.zIndex = String(++topZ);
}

function addPartToStage(part) {
  const stage = document.getElementById(STAGE_ID);
  const item = document.createElement("div");
  item.className = "stage-item";
  item.style.zIndex = String(++topZ);

  const img = document.createElement("img");
  img.src = part.src;
  img.alt = part.name || "部件";
  img.draggable = false;

  const handle = document.createElement("div");
  handle.className = "resize-handle";
  handle.title = "拖曳縮放";

  const delBtn = document.createElement("button");
  delBtn.type = "button";
  delBtn.className = "delete-btn";
  delBtn.title = "刪除此部件";
  delBtn.textContent = "×";
  delBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
  delBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    item.remove();
  });

  const stageRect = stage.getBoundingClientRect();
  const baseLeft = Math.max(20, stageRect.width * 0.28);
  const baseTop = Math.max(20, stageRect.height * 0.12);
  const jitterX = ((topZ % 7) - 3) * 14;
  const jitterY = ((topZ % 5) - 2) * 12;
  item.style.left = `${Math.round(baseLeft + jitterX)}px`;
  item.style.top = `${Math.round(baseTop + jitterY)}px`;
  item.style.width = "180px";

  img.addEventListener("load", () => {
    const maxW = stage.clientWidth * 0.6;
    if (img.naturalWidth > 0) {
      const w = Math.min(img.naturalWidth, maxW, 360);
      item.style.width = `${Math.round(w)}px`;
    }
  }, { once: true });

  item.addEventListener("dblclick", (e) => {
    e.stopPropagation();
    item.remove();
  });

  item.appendChild(img);
  item.appendChild(handle);
  item.appendChild(delBtn);
  makeDraggable(item);
  makeResizable(item, handle);
  stage.appendChild(item);
  selectItem(item);
}

function makeDraggable(el) {
  let offsetX = 0;
  let offsetY = 0;

  el.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    if (e.target.closest(".resize-handle")) return;
    selectItem(el);
    el.setPointerCapture(e.pointerId);
    offsetX = e.clientX - el.offsetLeft;
    offsetY = e.clientY - el.offsetTop;
  });

  el.addEventListener("pointermove", (e) => {
    if (!el.hasPointerCapture(e.pointerId)) return;
    const stage = document.getElementById(STAGE_ID);
    const maxLeft = Math.max(0, stage.clientWidth - 40);
    const maxTop = Math.max(0, stage.clientHeight - 40);
    const nextLeft = Math.min(maxLeft, Math.max(-40, e.clientX - offsetX));
    const nextTop = Math.min(maxTop, Math.max(-40, e.clientY - offsetY));
    el.style.left = `${Math.round(nextLeft)}px`;
    el.style.top = `${Math.round(nextTop)}px`;
  });

  const endDrag = (e) => {
    if (el.hasPointerCapture(e.pointerId)) {
      el.releasePointerCapture(e.pointerId);
    }
  };

  el.addEventListener("pointerup", endDrag);
  el.addEventListener("pointercancel", endDrag);
}

function makeResizable(el, handle) {
  let startX = 0;
  let startWidth = 0;

  handle.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    e.preventDefault();
    selectItem(el);
    handle.setPointerCapture(e.pointerId);
    startX = e.clientX;
    startWidth = el.getBoundingClientRect().width;
  });

  handle.addEventListener("pointermove", (e) => {
    if (!handle.hasPointerCapture(e.pointerId)) return;
    const stage = document.getElementById(STAGE_ID);
    const dx = e.clientX - startX;
    const maxW = Math.max(120, stage.clientWidth - el.offsetLeft - 8);
    const nextW = Math.min(maxW, Math.max(60, startWidth + dx));
    el.style.width = `${Math.round(nextW)}px`;
  });

  const endResize = (e) => {
    if (handle.hasPointerCapture(e.pointerId)) {
      handle.releasePointerCapture(e.pointerId);
    }
  };

  handle.addEventListener("pointerup", endResize);
  handle.addEventListener("pointercancel", endResize);
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function showFatalError(err) {
  const list = document.getElementById(PARTS_LIST_ID);
  const slot = document.getElementById(BASE_SLOT_ID);
  const msg = escapeHtml(err && err.message ? err.message : String(err));
  slot.innerHTML = `
    <div class="placeholder">
      <div class="placeholder-title">載入失敗</div>
      <div class="placeholder-text">請確認 <code>data/parts.json</code> 存在且格式正確。<br><small>${msg}</small></div>
    </div>
  `;
  list.innerHTML = `<div class="empty">無法載入部件清單</div>`;
}

async function init() {
  const stage = document.getElementById(STAGE_ID);
  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".stage-item")) return;
    clearSelection();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Delete" && e.key !== "Backspace") return;
    const tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || e.target.isContentEditable) return;
    const selected = document.querySelector(".stage-item.selected");
    if (selected) {
      e.preventDefault();
      selected.remove();
    }
  });

  try {
    const manifest = await loadManifest();
    renderBase(manifest.base);
    renderParts(manifest.parts);
  } catch (err) {
    console.error(err);
    showFatalError(err);
  }
}

init();
