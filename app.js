/* =========================================================
   RAWI AL-SHAMAL — Admin Control Panel Engine
   Firebase v10 Modular + Lucide Vector Icons + Strict Action
   Confirmations + Auto WebP Compression & Orphan Cleanup
   + Dynamic sitemap.xml Generator + Full JSON Backup
   ========================================================= */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// ---------- 1. تهيئة Firebase ----------
const firebaseConfig = {
  apiKey: "AIzaSyDecglWid7fweEIaIt1Ohcx0nMhahmn-N4",
  authDomain: "rawialshamal01.firebaseapp.com",
  projectId: "rawialshamal01",
  storageBucket: "rawialshamal01.firebasestorage.app",
  messagingSenderId: "328497269266",
  appId: "1:328497269266:web:33fa134c046a703eada6cb",
  measurementId: "G-0FH8B6WPWG"
};

const OWNER_EMAIL = "rawialshamal@gmail.com";
const PUBLIC_SITE_URL = "https://rawi-ye.com";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

// ---------- 2. الثوابت والبيانات الافتراضية ----------
const DEFAULT_SETTINGS = {
  heroBadge: "كاتب وروائي • مطور تطبيقات ويب",
  bio: "المنصة الرسمية للكاتب والمطور راوي الشمال؛ حيث تجتمع الأعمال الأدبية الرقمية، المشاريع البرمجية، المنشورات، ومبادرات رعاية المحتوى الأدبي والتقني.",
  footerCopy: "© جميع الحقوق محفوظة لراوي الشمال",
  supportTitle: "رعاية المحتوى الأدبي والتقني",
  supportNote: "مساهمتك الطوعية تدعم استمرارية الكتابة الأدبية وتطوير الأدوات والمشاريع التقنية المفتوحة.",
  supportCheckoutUrl: "",
  legalText: [
    "1. طبيعة المنتجات: جميع الكتب المعروضة في المتجر هي منتجات رقمية (ملفات PDF) تُسلَّم إلكترونياً وفوراً بعد إتمام الطلب، ولا تتطلب شحناً مادياً.",
    "2. معالجة المدفوعات: تتم معالجة المبيعات والمساهمات عبر بوابة دفع عالمية آمنة ومشفّرة تدعم البطاقات البنكية العالمية (Visa / Mastercard) وApple Pay وPayPal.",
    "3. سياسة المساهمات والرعاية: جميع المساهمات المقدمة عبر صفحة (دعم راوي الشمال) أو (مشاريع تحتاج رعاية) هي إكراميات طوعية تُدفع لمرة واحدة فقط بالمبلغ الذي يختاره الداعم بحرية، وليست اشتراكاً شهرياً متكرراً، ولا يترتب عليها تسليم سلعة مادية.",
    "4. حقوق الملكية والنشر: جميع الحقوق الأدبية والتقنية محفوظة لراوي الشمال ولأصحاب الأعمال المنشورة بالتعاون مع الجهات الخارجية."
  ].join("\n\n"),
  sections: {
    store: true,
    projects: true,
    posts: true,
    externalEntities: true,
    partners: true,
    crowdfund: true,
    ads: true,
    writingProgress: true,
    supportersWall: true,
    support: true,
    contacts: true
  },
  writingProgress: [],
  contacts: {}
};

const SECTION_LABELS = {
  store: "المتجر الرقمي والكتب",
  projects: "معرض المواقع والأعمال",
  posts: "المنشورات وتضمين فيسبوك ويوتيوب",
  externalEntities: "قسم نشر الجهات الخارجية والمؤلفين الضيوف",
  partners: "قسم شركاء النجاح",
  crowdfund: "قسم المشاريع التي تحتاج رعاية",
  ads: "الإعلانات والتنويهات الداخلية",
  writingProgress: "مؤشر تقدم الكتابة والأعمال القادمة",
  supportersWall: "جدار كلمات الداعمين المعتمدة",
  support: "صفحة وزر (دعم راوي الشمال)",
  contacts: "شريط قنوات التواصل والحسابات الرسمية"
};

const CONTACT_META = {
  email:     { label: "البريد الإلكتروني", icon: "mail", placeholder: "name@example.com" },
  whatsapp:  { label: "واتساب", icon: "message-circle", placeholder: "9665xxxxxxxx" },
  telegram:  { label: "تيليجرام", icon: "send", placeholder: "@username أو الرابط" },
  signal:    { label: "سيجنال", icon: "shield", placeholder: "رابط حساب Signal" },
  x:         { label: "إكس (X)", icon: "at-sign", placeholder: "https://x.com/..." },
  facebook:  { label: "فيسبوك", icon: "facebook", placeholder: "https://facebook.com/..." },
  instagram: { label: "إنستغرام", icon: "instagram", placeholder: "https://instagram.com/..." },
  threads:   { label: "ثريدز", icon: "hash", placeholder: "https://threads.net/@..." },
  tiktok:    { label: "تيك توك", icon: "music-2", placeholder: "https://tiktok.com/@..." },
  youtube:   { label: "يوتيوب", icon: "youtube", placeholder: "https://youtube.com/@..." },
  snapchat:  { label: "سناب شات", icon: "ghost", placeholder: "https://snapchat.com/add/..." },
  github:    { label: "جيت هاب", icon: "github", placeholder: "https://github.com/..." },
  linkedin:  { label: "لينكدإن", icon: "linkedin", placeholder: "https://linkedin.com/in/..." },
  goodreads: { label: "جودريدز", icon: "book-marked", placeholder: "https://goodreads.com/..." }
};

const PROJECT_CATEGORIES = {
  managed: "مشاريع تحت إدارتي",
  shared: "مشاريع بإشرافي / مشتركة",
  client: "أعمال برمجية لعملاء"
};

const POST_TYPES = {
  article: "مقال / منشور",
  facebook: "منشور فيسبوك مضمّن",
  youtube: "فيديو يوتيوب"
};

// ---------- 3. حالة التطبيق ----------
const state = {
  user: null,
  isOwner: false,
  activeModule: "hub", // hub | store | work | content | support | system
  activeSubTab: "",
  settings: structuredClone(DEFAULT_SETTINGS),
  adminEmails: [],
  books: [],
  bookFiles: {},
  projects: [],
  crowdfunds: [],
  posts: [],
  partners: [],
  entities: [],
  ads: [],
  supports: [],
  wall: [],
  mediaCache: new Map(),
  editorSession: null
};

// ---------- 4. العناصر الثابتة في الواجهة ----------
const authGate = document.getElementById("authGate");
const authStatusMsg = document.getElementById("authStatusMsg");
const googleSignInBtn = document.getElementById("googleSignInBtn");
const authSwitchAccountBtn = document.getElementById("authSwitchAccountBtn");
const adminShell = document.getElementById("adminShell");
const adminRoot = document.getElementById("adminRoot");
const adminAvatar = document.getElementById("adminAvatar");
const adminDisplayName = document.getElementById("adminDisplayName");
const adminEmailText = document.getElementById("adminEmailText");
const adminRoleBadge = document.getElementById("adminRoleBadge");
const pendingSupportAlertBtn = document.getElementById("pendingSupportAlertBtn");
const pendingSupportCount = document.getElementById("pendingSupportCount");
const previewSiteBtn = document.getElementById("previewSiteBtn");
const toastStack = document.getElementById("toastStack");

const editorBackdrop = document.getElementById("editorModalBackdrop");
const editorTitle = document.getElementById("editorModalTitle");
const editorBody = document.getElementById("editorModalBody");

const confirmBackdrop = document.getElementById("confirmModalBackdrop");
const confirmTitle = document.getElementById("confirmModalTitle");
const confirmIconWrap = document.getElementById("confirmModalIconWrap");
const confirmMsg = document.getElementById("confirmModalMsg");
const confirmDetail = document.getElementById("confirmModalDetail");
const confirmProceedBtn = document.getElementById("confirmProceedBtn");
const backupImportInput = document.getElementById("backupImportInput");

let pendingConfirmAction = null;

// ---------- 5. أدوات الأمان والتنسيق والإشعارات ----------
function esc(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderLucideIcons() {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
}

function safeUrl(raw) {
  if (!raw) return "";
  const v = String(raw).trim();
  if (!v || /^(javascript|data|vbscript):/i.test(v)) return "";
  try {
    const full = /^(https?:\/\/|mailto:|tel:)/i.test(v) ? v : "https://" + v;
    const parsed = new URL(full);
    if (!["https:", "http:", "mailto:", "tel:"].includes(parsed.protocol)) return "";
    return parsed.href;
  } catch {
    return "";
  }
}

function showToast(msg, type = "info") {
  const el = document.createElement("div");
  el.className = `toast ${type === "success" ? "toast-success" : type === "error" ? "toast-error" : ""}`;
  el.textContent = msg;
  toastStack.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateY(-8px)";
    setTimeout(() => el.remove(), 250);
  }, 3400);
}

function formatDate(ts) {
  if (!ts) return "";
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("ar-SA", { year: "numeric", month: "short", day: "numeric" }).format(d);
}

// نافذة التأكيد المشددة قبل أي إجراء (حفظ / حذف / اعتماد / خروج / تصدير / استيراد)
function openConfirm({
  title = "تأكيد الإجراء",
  message = "",
  detail = "",
  proceedLabel = "تأكيد وتنفيذ",
  icon = "shield-check",
  tone = "primary", // primary | warning | danger
  onConfirm
}) {
  confirmTitle.textContent = title;
  confirmMsg.textContent = message;
  confirmProceedBtn.textContent = proceedLabel;

  confirmProceedBtn.className = `btn ${tone === "danger" ? "btn-danger" : "btn-primary"}`;
  confirmIconWrap.className = `confirm-icon-wrap ${tone === "danger" ? "is-danger" : tone === "warning" ? "is-warning" : ""}`;
  confirmIconWrap.innerHTML = `<i data-lucide="${esc(icon)}"></i>`;

  if (detail) {
    confirmDetail.textContent = detail;
    confirmDetail.classList.remove("hidden");
  } else {
    confirmDetail.classList.add("hidden");
  }

  pendingConfirmAction = onConfirm;
  confirmBackdrop.classList.remove("hidden");
  renderLucideIcons();
}

function closeConfirm() {
  confirmBackdrop.classList.add("hidden");
  pendingConfirmAction = null;
}

// ---------- 6. التبويبات الأفقية المتوافقة مع اللمس والماوس والأسهم ----------
function renderHorizontalTabs(tabs, activeVal) {
  return `
    <div class="tabs-scroller-wrap">
      <button type="button" class="tab-arrow prev hidden-arrow" aria-label="لليمين" title="لليمين">
        <i data-lucide="chevron-right"></i>
      </button>
      <div class="pill-tabs" role="tablist">
        ${tabs.map((t) => `
          <button
            type="button"
            role="tab"
            aria-selected="${activeVal === t.val ? "true" : "false"}"
            class="pill-tab ${activeVal === t.val ? "active" : ""}"
            data-subtab="${esc(t.val)}"
          >${esc(t.label)}</button>
        `).join("")}
      </div>
      <button type="button" class="tab-arrow next hidden-arrow" aria-label="لليسار" title="لليسار">
        <i data-lucide="chevron-left"></i>
      </button>
    </div>
  `;
}

function bindHorizontalTabs(root = document) {
  root.querySelectorAll(".tabs-scroller-wrap").forEach((wrap) => {
    const track = wrap.querySelector(".pill-tabs");
    const prevBtn = wrap.querySelector(".tab-arrow.prev");
    const nextBtn = wrap.querySelector(".tab-arrow.next");
    if (!track) return;

    const syncArrows = () => {
      const hasOverflow = track.scrollWidth > track.clientWidth + 4;
      prevBtn?.classList.toggle("hidden-arrow", !hasOverflow);
      nextBtn?.classList.toggle("hidden-arrow", !hasOverflow);
    };

    syncArrows();
    setTimeout(syncArrows, 120);
    window.addEventListener("resize", syncArrows, { passive: true });

    prevBtn?.addEventListener("click", () => track.scrollBy({ left: 190, behavior: "smooth" }));
    nextBtn?.addEventListener("click", () => track.scrollBy({ left: -190, behavior: "smooth" }));

    track.addEventListener("wheel", (e) => {
      if (track.scrollWidth <= track.clientWidth + 2) return;
      if (Math.abs(e.deltaY) >= Math.abs(e.deltaX)) {
        e.preventDefault();
        track.scrollBy({ left: -e.deltaY, behavior: "auto" });
      }
    }, { passive: false });

    let isDown = false;
    let startX = 0;
    let startScroll = 0;
    let dragged = false;

    track.addEventListener("mousedown", (e) => {
      isDown = true;
      dragged = false;
      startX = e.clientX;
      startScroll = track.scrollLeft;
    });

    window.addEventListener("mousemove", (e) => {
      if (!isDown) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 6) {
        dragged = true;
        track.classList.add("is-dragging");
        track.scrollLeft = startScroll - dx;
      }
    });

    window.addEventListener("mouseup", () => {
      if (!isDown) return;
      isDown = false;
      setTimeout(() => track.classList.remove("is-dragging"), 40);
    });

    track.addEventListener("click", (e) => {
      if (dragged) {
        e.preventDefault();
        e.stopPropagation();
        dragged = false;
      }
    }, true);

    const activeTab = track.querySelector(".pill-tab.active");
    if (activeTab) {
      activeTab.scrollIntoView({ behavior: "instant", inline: "nearest", block: "nearest" });
    }
  });
}

// ---------- 7. محرك ضغط الصور (WebP) + التنظيف الفوري من Firestore ----------
async function compressImageToWebP(file, maxDim = 1200, quality = 0.80) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("تعذر قراءة ملف الصورة"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("ملف صورة غير صالح"));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        let dataUrl = canvas.toDataURL("image/webp", quality);
        if (!dataUrl.startsWith("data:image/webp")) {
          dataUrl = canvas.toDataURL("image/jpeg", quality);
        }

        let q = quality;
        while (dataUrl.length > 680000 && q > 0.35) {
          q -= 0.12;
          dataUrl = canvas.toDataURL("image/webp", q);
        }

        const kb = Math.round((dataUrl.length * 0.75) / 1024);
        resolve({ dataUrl, width, height, kb });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

async function uploadMediaToFirestore(file) {
  const compressed = await compressImageToWebP(file);
  const mediaId = `img_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  await setDoc(doc(db, "media", mediaId), {
    dataUrl: compressed.dataUrl,
    width: compressed.width,
    height: compressed.height,
    sizeKb: compressed.kb,
    createdAt: serverTimestamp()
  });
  state.mediaCache.set(mediaId, compressed.dataUrl);
  return { mediaId, ...compressed };
}

async function deleteMediaFromFirestore(mediaId) {
  if (!mediaId) return;
  try {
    await deleteDoc(doc(db, "media", mediaId));
    state.mediaCache.delete(mediaId);
  } catch (err) {
    console.warn("Media cleanup warning:", err);
  }
}

async function resolveMediaUrl(mediaId, fallbackUrl = "") {
  if (mediaId) {
    if (state.mediaCache.has(mediaId)) return state.mediaCache.get(mediaId);
    try {
      const snap = await getDoc(doc(db, "media", mediaId));
      if (snap.exists() && snap.data().dataUrl) {
        state.mediaCache.set(mediaId, snap.data().dataUrl);
        return snap.data().dataUrl;
      }
    } catch {
      // تجاهل
    }
  }
  return safeUrl(fallbackUrl) || "";
}

function thumbTag(mediaId, fallbackUrl, alt = "", isBook = false) {
  const ph = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23eaf0f9'/%3E%3C/svg%3E";
  const src = mediaId && state.mediaCache.has(mediaId) ? state.mediaCache.get(mediaId) : (safeUrl(fallbackUrl) || ph);
  return `<img src="${esc(src)}" ${mediaId ? `data-media-id="${esc(mediaId)}"` : ""} data-fallback="${esc(safeUrl(fallbackUrl) || "")}" alt="${esc(alt)}" class="item-thumb ${isBook ? "book-thumb" : ""}" loading="lazy" />`;
}

async function hydrateMedia(container = document) {
  const imgs = container.querySelectorAll("img[data-media-id]");
  const tasks = [];
  imgs.forEach((img) => {
    const mid = img.getAttribute("data-media-id");
    const fb = img.getAttribute("data-fallback") || "";
    if (!mid) return;
    tasks.push(resolveMediaUrl(mid, fb).then((url) => { if (url && img.src !== url) img.src = url; }));
  });
  await Promise.allSettled(tasks);
}

// ---------- 8. مكون رفع الصور المضغوطة وإدارة نافذة التحرير ----------
function renderImageUploaderField({ label = "الصورة", mediaId = "", fallbackUrl = "" }) {
  const hasImg = !!(mediaId || fallbackUrl);
  const previewSrc = mediaId && state.mediaCache.has(mediaId) ? state.mediaCache.get(mediaId) : safeUrl(fallbackUrl);
  return `
    <div class="field-group full">
      <label class="field-label">${esc(label)} (تُضغط تلقائياً إلى WebP وتُحذف فورياً عند التغيير أو التراجع)</label>
      <div class="uploader-box" id="mediaUploaderBox">
        <div class="uploader-preview-row">
          <img
            id="uploaderPreviewImg"
            class="uploader-preview ${hasImg ? "" : "hidden"}"
            src="${esc(previewSrc || "")}"
            ${mediaId ? `data-media-id="${esc(mediaId)}"` : ""}
            alt="معاينة"
          />
          <div style="display:flex;flex-direction:column;gap:8px;flex:1;">
            <div class="uploader-controls">
              <label class="btn btn-sm btn-primary" style="cursor:pointer;">
                <i data-lucide="upload"></i>
                <span>اختيار صورة من جهازك</span>
                <input type="file" id="uploaderFileInput" accept="image/*" class="hidden" />
              </label>
              <button type="button" class="btn btn-sm btn-danger-soft ${hasImg ? "" : "hidden"}" id="uploaderRemoveBtn">
                <i data-lucide="trash-2"></i>
                <span>إزالة الصورة</span>
              </button>
            </div>
            <span class="field-hint" id="uploaderStatusHint">
              ${mediaId ? "صورة مضغوطة ومخزّنة في قاعدة البيانات" : "ارفع صورة من جهازك أو الصق رابط صورة مباشر بالأسفل."}
            </span>
          </div>
        </div>
        <input
          type="url"
          id="uploaderUrlInput"
          class="glass-input"
          placeholder="أو رابط صورة خارجي مباشر (اختياري)..."
          value="${esc(fallbackUrl || "")}"
        />
      </div>
    </div>
  `;
}

function bindImageUploader(originalMediaId = "") {
  const session = {
    originalMediaId: originalMediaId || "",
    currentMediaId: originalMediaId || "",
    uploadedThisSession: new Set(),
    saved: false
  };
  state.editorSession = session;

  const fileInput = document.getElementById("uploaderFileInput");
  const removeBtn = document.getElementById("uploaderRemoveBtn");
  const previewImg = document.getElementById("uploaderPreviewImg");
  const statusHint = document.getElementById("uploaderStatusHint");
  const urlInput = document.getElementById("uploaderUrlInput");

  hydrateMedia(editorBody);

  fileInput?.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    statusHint.textContent = "جاري ضغط الصورة إلى WebP ورفعها...";
    try {
      if (session.currentMediaId && session.uploadedThisSession.has(session.currentMediaId)) {
        await deleteMediaFromFirestore(session.currentMediaId);
        session.uploadedThisSession.delete(session.currentMediaId);
      }
      const res = await uploadMediaToFirestore(file);
      session.currentMediaId = res.mediaId;
      session.uploadedThisSession.add(res.mediaId);
      previewImg.src = res.dataUrl;
      previewImg.removeAttribute("data-media-id");
      previewImg.classList.remove("hidden");
      removeBtn.classList.remove("hidden");
      statusHint.textContent = `تم الضغط والرفع بنجاح (${res.kb} KB — ${res.width}×${res.height})`;
      showToast(`تم ضغط الصورة إلى ${res.kb} KB`, "success");
    } catch (err) {
      console.error(err);
      statusHint.textContent = "تعذر ضغط أو رفع الصورة، جرب ملفاً آخر.";
      showToast("تعذر رفع الصورة", "error");
    }
    fileInput.value = "";
  });

  removeBtn?.addEventListener("click", () => {
    openConfirm({
      title: "تأكيد إزالة الصورة",
      message: "هل تريد إزالة هذه الصورة؟ سيتم حذف النسخ المؤقتة من قاعدة البيانات فوراً.",
      proceedLabel: "نعم، أزل الصورة",
      icon: "trash-2",
      tone: "danger",
      onConfirm: async () => {
        if (session.currentMediaId && session.uploadedThisSession.has(session.currentMediaId)) {
          await deleteMediaFromFirestore(session.currentMediaId);
          session.uploadedThisSession.delete(session.currentMediaId);
        }
        session.currentMediaId = "";
        urlInput.value = "";
        previewImg.src = "";
        previewImg.classList.add("hidden");
        removeBtn.classList.add("hidden");
        statusHint.textContent = "تمت إزالة الصورة (ستُحذف النسخة القديمة نهائياً عند حفظ العنصر).";
        showToast("تمت إزالة الصورة", "success");
      }
    });
  });

  urlInput?.addEventListener("input", () => {
    const u = safeUrl(urlInput.value);
    if (u && !session.currentMediaId) {
      previewImg.src = u;
      previewImg.classList.remove("hidden");
      removeBtn.classList.remove("hidden");
    }
  });
}

async function finalizeMediaOnSave() {
  const s = state.editorSession;
  if (!s) return { mediaId: "", fallbackUrl: "" };
  s.saved = true;

  for (const tempId of s.uploadedThisSession) {
    if (tempId !== s.currentMediaId) {
      await deleteMediaFromFirestore(tempId);
    }
  }
  if (s.originalMediaId && s.originalMediaId !== s.currentMediaId) {
    await deleteMediaFromFirestore(s.originalMediaId);
  }

  const fallbackUrl = safeUrl(document.getElementById("uploaderUrlInput")?.value || "");
  return { mediaId: s.currentMediaId, fallbackUrl };
}

function requestCloseEditor() {
  const s = state.editorSession;
  if (s && !s.saved && s.uploadedThisSession.size > 0) {
    openConfirm({
      title: "تأكيد الإغلاق والتراجع",
      message: "لقد رفعت صورة جديدة لم تُحفظ بعد؛ عند التراجع سيتم حذفها تلقائياً من قاعدة البيانات فوراً.",
      proceedLabel: "تراجع وحذف المؤقتة",
      icon: "shield-alert",
      tone: "warning",
      onConfirm: () => closeEditorModal(true)
    });
  } else {
    closeEditorModal(true);
  }
}

async function closeEditorModal(discardUnsaved = true) {
  const s = state.editorSession;
  if (discardUnsaved && s && !s.saved && s.uploadedThisSession.size > 0) {
    for (const tempId of s.uploadedThisSession) {
      await deleteMediaFromFirestore(tempId);
    }
    showToast("تم التراجع وتنظيف الصورة المؤقتة من قاعدة البيانات تلقائياً");
  }
  state.editorSession = null;
  editorBackdrop.classList.add("hidden");
  editorBody.innerHTML = "";
}

function openEditorModal(title, html, onInit) {
  editorTitle.textContent = title;
  editorBody.innerHTML = html;
  editorBackdrop.classList.remove("hidden");
  renderLucideIcons();
  if (typeof onInit === "function") onInit();
}

// ---------- 9. جلب جميع بيانات لوحة التحكم من Firestore ----------
async function fetchAdminData() {
  const [
    settingsSnap,
    adminsSnap,
    booksSnap,
    bookFilesSnap,
    projectsSnap,
    crowdfundsSnap,
    postsSnap,
    partnersSnap,
    entitiesSnap,
    adsSnap,
    supportsSnap,
    wallSnap
  ] = await Promise.all([
    getDoc(doc(db, "settings", "site")),
    getDoc(doc(db, "settings", "admins")),
    getDocs(collection(db, "books")),
    getDocs(collection(db, "book_files")),
    getDocs(collection(db, "projects")),
    getDocs(collection(db, "crowdfund_projects")),
    getDocs(collection(db, "posts")),
    getDocs(collection(db, "partners")),
    getDocs(collection(db, "external_entities")),
    getDocs(collection(db, "ads")),
    getDocs(collection(db, "supports")),
    getDocs(collection(db, "supporters_wall"))
  ]);

  if (settingsSnap.exists()) {
    const s = settingsSnap.data();
    state.settings = {
      ...DEFAULT_SETTINGS,
      ...s,
      sections: { ...DEFAULT_SETTINGS.sections, ...(s.sections || {}) },
      contacts: { ...(s.contacts || {}) },
      writingProgress: Array.isArray(s.writingProgress) ? s.writingProgress : []
    };
  } else {
    state.settings = structuredClone(DEFAULT_SETTINGS);
  }

  state.adminEmails = adminsSnap.exists() && Array.isArray(adminsSnap.data().emails)
    ? adminsSnap.data().emails
    : [];

  const sortByTime = (arr) =>
    arr.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));

  state.books = sortByTime(booksSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
  state.bookFiles = {};
  bookFilesSnap.forEach((d) => { state.bookFiles[d.id] = d.data(); });

  state.projects = projectsSnap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => Number(a.order ?? 999) - Number(b.order ?? 999));

  state.crowdfunds = sortByTime(crowdfundsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
  state.posts = sortByTime(postsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
  state.partners = sortByTime(partnersSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
  state.entities = sortByTime(entitiesSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
  state.ads = sortByTime(adsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
  state.supports = sortByTime(supportsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
  state.wall = sortByTime(wallSnap.docs.map((d) => ({ id: d.id, ...d.data() })));

  updatePendingBadges();
}

function updatePendingBadges() {
  const pendingCount = state.supports.filter((s) => s.approved !== true).length;
  pendingSupportCount.textContent = String(pendingCount);
  pendingSupportAlertBtn.classList.toggle("hidden", pendingCount === 0);
}

// ---------- 10. التحقق من صلاحية الدخول ----------
async function verifyAndLoadAdmin(user) {
  if (!user) {
    authGate.classList.remove("hidden");
    adminShell.classList.add("hidden");
    authSwitchAccountBtn.classList.add("hidden");
    authStatusMsg.textContent = "سجّل الدخول بحساب Google المعتمد للتحكم الكامل بجميع أقسام المنصة والكتب والمشاريع.";
    renderLucideIcons();
    return;
  }

  const email = (user.email || "").toLowerCase();
  const isOwner = email === OWNER_EMAIL;

  try {
    await getDoc(doc(db, "settings", "admins"));
    state.user = user;
    state.isOwner = isOwner;

    adminDisplayName.textContent = user.displayName || "راوي الشمال";
    adminEmailText.textContent = user.email;
    adminRoleBadge.textContent = isOwner ? "المالك الدائم" : "مشرف معتمد";
    adminAvatar.innerHTML = user.photoURL
      ? `<img src="${esc(user.photoURL)}" alt="avatar" />`
      : `<i data-lucide="user"></i>`;

    authGate.classList.add("hidden");
    adminShell.classList.remove("hidden");

    adminRoot.innerHTML = `<section class="glass-panel empty-state">جاري تحميل بيانات المنصة...</section>`;
    await fetchAdminData();
    renderAdminView();
  } catch (err) {
    console.warn("Unauthorized admin attempt:", err);
    authGate.classList.remove("hidden");
    adminShell.classList.add("hidden");
    authStatusMsg.textContent = `الحساب (${user.email}) غير مصرح له بدخول لوحة التحكم. استخدم حساب المالك أو أضف هذا البريد في قائمة المشرفين أولاً.`;
    authSwitchAccountBtn.classList.remove("hidden");
    renderLucideIcons();
  }
}

// ---------- 11. التنقل والشاشة الرئيسية النظيفة (الكشف التدريجي) ----------
function openModule(mod, subTab = "") {
  state.activeModule = mod;
  const defaultTabs = {
    store: "books",
    work: "projects",
    content: "posts",
    support: "pending_supports",
    system: "general"
  };
  state.activeSubTab = subTab || defaultTabs[mod] || "";
  renderAdminView();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderAdminView() {
  switch (state.activeModule) {
    case "store":   renderStoreModule(); break;
    case "work":    renderWorkModule(); break;
    case "content": renderContentModule(); break;
    case "support": renderSupportModule(); break;
    case "system":  renderSystemModule(); break;
    default:        renderHubView(); break;
  }
  renderLucideIcons();
  bindHorizontalTabs(adminRoot);
  hydrateMedia(adminRoot);
}

function renderHubView() {
  const pendingCount = state.supports.filter((s) => s.approved !== true).length;
  adminRoot.innerHTML = `
    <section class="glass-panel">
      <div class="module-head" style="margin-bottom:16px;">
        <div>
          <h1 style="margin:0;font-size:1.26rem;">مركز القيادة — الكشف التدريجي</h1>
          <p class="item-sub" style="margin:3px 0 0;">اختر البوابة التي تريد إدارتها؛ كل بوابة تجمع أدواتها المترابطة بنظام وترتيب.</p>
        </div>
        <button type="button" class="btn btn-sm" id="refreshAllAdminBtn">
          <i data-lucide="refresh-cw"></i>
          <span>تحديث البيانات</span>
        </button>
      </div>

      <div class="hub-grid">
        <button type="button" class="hub-card" data-open-mod="store">
          <div class="hub-card-top">
            <div class="hub-icon"><i data-lucide="book-open"></i></div>
            <span class="badge badge-accent">${state.books.length} كتاب</span>
          </div>
          <h2>المتجر والجهات الخارجية</h2>
          <p>إدارة الكتب، التسعير والعروض، روابط Lemon Squeezy، والجهات والمؤلفين الضيوف.</p>
        </button>

        <button type="button" class="hub-card" data-open-mod="work">
          <div class="hub-card-top">
            <div class="hub-icon"><i data-lucide="layout-grid"></i></div>
            <span class="badge badge-accent">${state.projects.length} عمل</span>
          </div>
          <h2>المواقع والأعمال والكتابة</h2>
          <p>المشاريع (تحت إدارتي / مشتركة / لعملاء)، مشاريع تحتاج رعاية، ومؤشر تقدم الكتابة.</p>
        </button>

        <button type="button" class="hub-card" data-open-mod="content">
          <div class="hub-card-top">
            <div class="hub-icon"><i data-lucide="file-text"></i></div>
            <span class="badge badge-accent">${state.posts.length} منشور</span>
          </div>
          <h2>المنشورات والشركاء والإعلانات</h2>
          <p>المقالات، تضمين فيسبوك ويوتيوب، شركاء النجاح، والتنويهات والإعلانات الداخلية.</p>
        </button>

        <button type="button" class="hub-card" data-open-mod="support">
          <div class="hub-card-top">
            <div class="hub-icon"><i data-lucide="heart"></i></div>
            <span class="badge ${pendingCount > 0 ? "badge-warning" : "badge-success"}">
              ${pendingCount > 0 ? `${pendingCount} بانتظار المراجعة` : `${state.wall.length} معتمدة`}
            </span>
          </div>
          <h2>صفحة الدعم وجدار الداعمين</h2>
          <p>رابط الدعم المفتوح من Lemon Squeezy، ومراجعة رسائل الداعمين واعتمادها.</p>
        </button>

        <button type="button" class="hub-card" data-open-mod="system">
          <div class="hub-card-top">
            <div class="hub-icon"><i data-lucide="settings"></i></div>
            <span class="badge">${state.adminEmails.length + 1} مشرف</span>
          </div>
          <h2>الإعدادات والفهرسة والنسخ</h2>
          <p>النصوص، الأقسام، التواصل، المشرفون، النسخ الاحتياطي، ومولّد خريطة الموقع SEO.</p>
        </button>
      </div>
    </section>
  `;

  document.getElementById("refreshAllAdminBtn")?.addEventListener("click", async () => {
    await fetchAdminData();
    renderAdminView();
    showToast("تم تحديث جميع البيانات بنجاح", "success");
  });
}

function renderModuleShell(title, iconName, tabs, innerHtml) {
  return `
    <section class="glass-panel">
      <div class="module-head" style="margin-bottom:16px;">
        <div class="module-title-wrap">
          <button type="button" class="btn btn-sm" data-open-mod="hub">
            <i data-lucide="arrow-right"></i>
            <span>الرئيسية</span>
          </button>
          <h1><i data-lucide="${esc(iconName)}"></i> ${esc(title)}</h1>
        </div>
        ${renderHorizontalTabs(tabs, state.activeSubTab)}
      </div>
      <div>${innerHtml}</div>
    </section>
  `;
}

// =========================================================
// 12. البوابة الأولى: المتجر والجهات الخارجية
// =========================================================
function renderStoreModule() {
  const tabs = [
    { val: "books", label: `الكتب والإصدارات (${state.books.length})` },
    { val: "entities", label: `الجهات الخارجية (${state.entities.length})` }
  ];

  let body = "";
  if (state.activeSubTab === "books") {
    body = `
      <div class="list-toolbar">
        <span class="item-sub">تحكم بسعر كل كتاب، رابط Lemon Squeezy، أو رابط التحميل المجاني المباشر.</span>
        <button type="button" class="btn btn-primary btn-sm" id="addBookBtn">
          <i data-lucide="plus"></i>
          <span>إضافة كتاب جديد</span>
        </button>
      </div>
      <div class="list-stack">
        ${state.books.length > 0 ? state.books.map((b) => {
          const ent = b.externalEntityId ? state.entities.find((e) => e.id === b.externalEntityId) : null;
          return `
            <div class="item-row">
              <div class="item-main">
                ${thumbTag(b.coverMediaId, b.coverUrl, b.title, true)}
                <div class="item-meta">
                  <strong>${esc(b.title)}</strong>
                  <div class="item-sub">
                    ${Number(b.price || 0) <= 0 ? "مجاني" : `$${Number(b.price).toFixed(2)}`}
                    ${ent ? ` • جهة: ${esc(ent.name)}` : " • إصدار راوي الشمال"}
                    ${b.checkoutUrl ? " • مرتبط ببوابة الدفع" : ""}
                  </div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <span class="badge ${b.visible === false ? "badge-danger" : "badge-success"}">
                      <i data-lucide="${b.visible === false ? "eye-off" : "eye"}"></i>
                      ${b.visible === false ? "مخفي" : "ظاهر"}
                    </span>
                    ${b.promoLabel ? `<span class="badge badge-warning">${esc(b.promoLabel)}</span>` : ""}
                  </div>
                </div>
              </div>
              <div class="item-actions">
                <button type="button" class="btn btn-sm" data-edit-book="${esc(b.id)}"><i data-lucide="pencil"></i><span>تعديل</span></button>
                <button type="button" class="btn btn-sm btn-danger-soft" data-del-book="${esc(b.id)}"><i data-lucide="trash-2"></i><span>حذف</span></button>
              </div>
            </div>
          `;
        }).join("") : `<div class="empty-state">لا توجد كتب مضافة بعد. اضغط على "إضافة كتاب جديد".</div>`}
      </div>
    `;
  } else {
    body = `
      <div class="list-toolbar">
        <span class="item-sub">أضف دور النشر أو المؤلفين الضيوف لربط إصداراتهم بصفحة وشارة مستقلة.</span>
        <button type="button" class="btn btn-primary btn-sm" id="addEntityBtn">
          <i data-lucide="plus"></i>
          <span>إضافة جهة خارجية</span>
        </button>
      </div>
      <div class="list-stack">
        ${state.entities.length > 0 ? state.entities.map((e) => `
          <div class="item-row">
            <div class="item-main">
              ${thumbTag(e.logoMediaId, e.logoUrl, e.name)}
              <div class="item-meta">
                <strong>${esc(e.name)}</strong>
                <span class="item-sub">${esc(e.type || "جهة خارجية")} • ${e.visible === false ? "مخفية" : "ظاهرة"}</span>
              </div>
            </div>
            <div class="item-actions">
              <button type="button" class="btn btn-sm" data-edit-entity="${esc(e.id)}"><i data-lucide="pencil"></i><span>تعديل</span></button>
              <button type="button" class="btn btn-sm btn-danger-soft" data-del-entity="${esc(e.id)}"><i data-lucide="trash-2"></i><span>حذف</span></button>
            </div>
          </div>
        `).join("") : `<div class="empty-state">لا توجد جهات خارجية مضافة حالياً.</div>`}
      </div>
    `;
  }

  adminRoot.innerHTML = renderModuleShell("المتجر والجهات الخارجية", "book-open", tabs, body);

  document.getElementById("addBookBtn")?.addEventListener("click", () => openBookEditor(null));
  document.getElementById("addEntityBtn")?.addEventListener("click", () => openEntityEditor(null));

  adminRoot.querySelectorAll("[data-edit-book]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const b = state.books.find((x) => x.id === btn.getAttribute("data-edit-book"));
      if (b) openBookEditor(b);
    });
  });

  adminRoot.querySelectorAll("[data-del-book]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const b = state.books.find((x) => x.id === btn.getAttribute("data-del-book"));
      if (!b) return;
      openConfirm({
        title: "تأكيد حذف الكتاب",
        message: "سيتم حذف هذا الكتاب نهائياً مع صورة غلافه ورابط ملفه من قاعدة البيانات.",
        detail: b.title,
        proceedLabel: "نعم، احذف نهائياً",
        icon: "trash-2",
        tone: "danger",
        onConfirm: async () => {
          await deleteDoc(doc(db, "books", b.id));
          await deleteDoc(doc(db, "book_files", b.id)).catch(() => {});
          await deleteMediaFromFirestore(b.coverMediaId);
          await fetchAdminData();
          renderAdminView();
          showToast("تم حذف الكتاب وصورته بنجاح", "success");
        }
      });
    });
  });

  adminRoot.querySelectorAll("[data-edit-entity]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const e = state.entities.find((x) => x.id === btn.getAttribute("data-edit-entity"));
      if (e) openEntityEditor(e);
    });
  });

  adminRoot.querySelectorAll("[data-del-entity]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const e = state.entities.find((x) => x.id === btn.getAttribute("data-del-entity"));
      if (!e) return;
      openConfirm({
        title: "تأكيد حذف الجهة الخارجية",
        message: "سيتم حذف الجهة وشعارها من قاعدة البيانات نهائياً.",
        detail: e.name,
        proceedLabel: "نعم، احذف الجهة",
        icon: "trash-2",
        tone: "danger",
        onConfirm: async () => {
          await deleteDoc(doc(db, "external_entities", e.id));
          await deleteMediaFromFirestore(e.logoMediaId);
          await fetchAdminData();
          renderAdminView();
          showToast("تم حذف الجهة بنجاح", "success");
        }
      });
    });
  });
}

function openBookEditor(book) {
  const isEdit = !!book;
  const driveUrl = isEdit ? (state.bookFiles[book.id]?.driveUrl || "") : "";
  const html = `
    <form id="bookForm" class="form-grid">
      ${renderImageUploaderField({ label: "غلاف الكتاب (يُعرض كاملاً بدون قص)", mediaId: book?.coverMediaId || "", fallbackUrl: book?.coverUrl || "" })}

      <div class="field-group full">
        <label class="field-label">عنوان الكتاب *</label>
        <input type="text" name="title" class="glass-input" required value="${esc(book?.title || "")}" placeholder="مثال: رواية يمنستان" />
      </div>

      <div class="field-group full">
        <label class="field-label">عنوان فرعي / سطر تعريفي قصير</label>
        <input type="text" name="subtitle" class="glass-input" value="${esc(book?.subtitle || "")}" placeholder="نبذة سريعة تظهر تحت العنوان" />
      </div>

      <div class="field-group">
        <label class="field-label">السعر الحالي بالدولار (ضع 0 للمجاني)</label>
        <input type="number" name="price" class="glass-input" min="0" step="0.01" value="${esc(book?.price ?? 0)}" />
      </div>

      <div class="field-group">
        <label class="field-label">السعر القديم قبل الخصم (اختياري)</label>
        <input type="number" name="oldPrice" class="glass-input" min="0" step="0.01" value="${esc(book?.oldPrice || "")}" placeholder="يظهر مشطوباً للعروض" />
      </div>

      <div class="field-group full">
        <label class="field-label">رابط الدفع المباشر (Lemon Squeezy Checkout URL)</label>
        <input type="url" name="checkoutUrl" class="glass-input" value="${esc(book?.checkoutUrl || "")}" placeholder="https://rawi.lemonsqueezy.com/buy/..." />
        <span class="field-hint">اتركه فارغاً الآن إذا لم تربط Lemon Squeezy بعد، أو للكتب المجانية المباشرة.</span>
      </div>

      <div class="field-group full">
        <label class="field-label">رابط ملف PDF مباشر للكتب المجانية (Google Drive أو رابط مباشر)</label>
        <input type="url" name="driveUrl" class="glass-input" value="${esc(driveUrl)}" placeholder="يُستخدم عندما يكون السعر 0 ولا يوجد رابط Lemon Squeezy" />
      </div>

      <div class="field-group">
        <label class="field-label">التصنيف الأدبي</label>
        <input type="text" name="category" class="glass-input" value="${esc(book?.category || "")}" placeholder="رواية / خيال / تقنية..." />
      </div>

      <div class="field-group">
        <label class="field-label">الجهة الناشرة (اختياري للجهات الخارجية)</label>
        <select name="externalEntityId" class="glass-select">
          <option value="">إصدار خاص براوي الشمال</option>
          ${state.entities.map((e) => `<option value="${esc(e.id)}" ${book?.externalEntityId === e.id ? "selected" : ""}>${esc(e.name)}</option>`).join("")}
        </select>
      </div>

      <div class="field-group">
        <label class="field-label">عدد الصفحات</label>
        <input type="text" name="pages" class="glass-input" value="${esc(book?.pages || "")}" placeholder="مثال: 240" />
      </div>

      <div class="field-group">
        <label class="field-label">اللغة</label>
        <input type="text" name="language" class="glass-input" value="${esc(book?.language || "العربية الفصحى")}" />
      </div>

      <div class="field-group">
        <label class="field-label">سنة / تاريخ الإصدار</label>
        <input type="text" name="publishDate" class="glass-input" value="${esc(book?.publishDate || "")}" placeholder="2026" />
      </div>

      <div class="field-group">
        <label class="field-label">شارة عرض ترويجي (اختياري)</label>
        <input type="text" name="promoLabel" class="glass-input" value="${esc(book?.promoLabel || "")}" placeholder="مثال: خصم الإطلاق 30%" />
      </div>

      <div class="field-group full">
        <label class="field-label">تلميح كود الخصم للزوار (اختياري)</label>
        <input type="text" name="couponHint" class="glass-input" value="${esc(book?.couponHint || "")}" placeholder="مثال: استخدم الكود RAWI20 داخل نافذة الدفع" />
      </div>

      <div class="field-group full">
        <label class="field-label">الوصف التفصيلي للكتاب (أي رابط تضعه هنا سيتحول تلقائياً لرابط قابل للنقر)</label>
        <textarea name="description" class="glass-textarea" rows="5" placeholder="اكتب النبذة الكاملة للكتاب...">${esc(book?.description || "")}</textarea>
      </div>

      <div class="field-group full">
        <label class="switch-row">
          <span>إظهار الكتاب في الموقع العام</span>
          <span class="switch-toggle"><input type="checkbox" name="visible" ${book?.visible !== false ? "checked" : ""} /><span class="switch-slider"></span></span>
        </label>
      </div>

      <div class="modal-actions full">
        <button type="submit" class="btn btn-primary"><i data-lucide="save"></i><span>حفظ الكتاب</span></button>
        <button type="button" class="btn" id="cancelEditorBtn">إلغاء</button>
      </div>
    </form>
  `;

  openEditorModal(isEdit ? `تعديل: ${book.title}` : "إضافة كتاب جديد", html, () => {
    bindImageUploader(book?.coverMediaId || "");
    document.getElementById("cancelEditorBtn")?.addEventListener("click", requestCloseEditor);
    document.getElementById("bookForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const bookTitle = fd.get("title").trim();
      openConfirm({
        title: isEdit ? "تأكيد تحديث بيانات الكتاب" : "تأكيد إضافة الكتاب الجديد",
        message: "هل أنت متأكد من اعتماد وحفظ بيانات هذا الكتاب في المتجر؟",
        detail: bookTitle,
        proceedLabel: "نعم، احفظ الكتاب",
        icon: "save",
        onConfirm: async () => {
          const { mediaId, fallbackUrl } = await finalizeMediaOnSave();
          const payload = {
            title: bookTitle,
            subtitle: fd.get("subtitle").trim(),
            description: fd.get("description").trim(),
            category: fd.get("category").trim(),
            pages: fd.get("pages").trim(),
            language: fd.get("language").trim(),
            publishDate: fd.get("publishDate").trim(),
            price: Math.max(0, Number(fd.get("price") || 0)),
            oldPrice: fd.get("oldPrice") ? Number(fd.get("oldPrice")) : null,
            promoLabel: fd.get("promoLabel").trim(),
            couponHint: fd.get("couponHint").trim(),
            checkoutUrl: safeUrl(fd.get("checkoutUrl")),
            externalEntityId: fd.get("externalEntityId") || "",
            visible: fd.get("visible") === "on",
            coverMediaId: mediaId,
            coverUrl: fallbackUrl,
            updatedAt: serverTimestamp()
          };

          let bookId = book?.id;
          if (isEdit) {
            await updateDoc(doc(db, "books", bookId), payload);
          } else {
            payload.createdAt = serverTimestamp();
            const ref = await addDoc(collection(db, "books"), payload);
            bookId = ref.id;
          }

          const dUrl = safeUrl(fd.get("driveUrl"));
          if (dUrl) {
            await setDoc(doc(db, "book_files", bookId), { driveUrl: dUrl, updatedAt: serverTimestamp() });
          } else if (isEdit && state.bookFiles[bookId]) {
            await deleteDoc(doc(db, "book_files", bookId)).catch(() => {});
          }

          await closeEditorModal(false);
          await fetchAdminData();
          renderAdminView();
          showToast("تم حفظ بيانات الكتاب بنجاح", "success");
        }
      });
    });
  });
}

function openEntityEditor(entity) {
  const isEdit = !!entity;
  const html = `
    <form id="entityForm" class="form-grid">
      ${renderImageUploaderField({ label: "شعار أو صورة الجهة", mediaId: entity?.logoMediaId || "", fallbackUrl: entity?.logoUrl || "" })}
      <div class="field-group">
        <label class="field-label">اسم الجهة أو المؤلف الضيف *</label>
        <input type="text" name="name" class="glass-input" required value="${esc(entity?.name || "")}" />
      </div>
      <div class="field-group">
        <label class="field-label">الصفة / النوع</label>
        <input type="text" name="type" class="glass-input" value="${esc(entity?.type || "")}" placeholder="مثال: دار نشر / مؤلف ضيف" />
      </div>
      <div class="field-group full">
        <label class="field-label">رابط الموقع أو الحساب الرسمي</label>
        <input type="url" name="url" class="glass-input" value="${esc(entity?.url || "")}" />
      </div>
      <div class="field-group full">
        <label class="field-label">نبذة تعريفية عن الجهة</label>
        <textarea name="bio" class="glass-textarea">${esc(entity?.bio || "")}</textarea>
      </div>
      <div class="field-group full">
        <label class="switch-row">
          <span>إظهار الجهة في الموقع</span>
          <span class="switch-toggle"><input type="checkbox" name="visible" ${entity?.visible !== false ? "checked" : ""} /><span class="switch-slider"></span></span>
        </label>
      </div>
      <div class="modal-actions full">
        <button type="submit" class="btn btn-primary"><i data-lucide="save"></i><span>حفظ الجهة</span></button>
        <button type="button" class="btn" id="cancelEditorBtn">إلغاء</button>
      </div>
    </form>
  `;

  openEditorModal(isEdit ? `تعديل: ${entity.name}` : "إضافة جهة خارجية", html, () => {
    bindImageUploader(entity?.logoMediaId || "");
    document.getElementById("cancelEditorBtn")?.addEventListener("click", requestCloseEditor);
    document.getElementById("entityForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const name = fd.get("name").trim();
      openConfirm({
        title: isEdit ? "تأكيد تحديث الجهة" : "تأكيد إضافة الجهة الخارجية",
        message: "هل تريد حفظ بيانات هذه الجهة في المنصة؟",
        detail: name,
        proceedLabel: "نعم، احفظ",
        icon: "save",
        onConfirm: async () => {
          const { mediaId, fallbackUrl } = await finalizeMediaOnSave();
          const payload = {
            name,
            type: fd.get("type").trim(),
            url: safeUrl(fd.get("url")),
            bio: fd.get("bio").trim(),
            visible: fd.get("visible") === "on",
            logoMediaId: mediaId,
            logoUrl: fallbackUrl,
            updatedAt: serverTimestamp()
          };
          if (isEdit) await updateDoc(doc(db, "external_entities", entity.id), payload);
          else await addDoc(collection(db, "external_entities"), { ...payload, createdAt: serverTimestamp() });
          await closeEditorModal(false);
          await fetchAdminData();
          renderAdminView();
          showToast("تم حفظ الجهة بنجاح", "success");
        }
      });
    });
  });
}

// =========================================================
// 13. البوابة الثانية: المواقع والأعمال ومشاريع الرعاية ومؤشر الكتابة
// =========================================================
function renderWorkModule() {
  const tabs = [
    { val: "projects", label: `المواقع والأعمال (${state.projects.length})` },
    { val: "crowdfund", label: `مشاريع تحتاج رعاية (${state.crowdfunds.length})` },
    { val: "writing", label: `مؤشر تقدم الكتابة (${state.settings.writingProgress.length})` }
  ];

  let body = "";
  if (state.activeSubTab === "projects") {
    body = `
      <div class="list-toolbar">
        <span class="item-sub">صنّف أعمالك بدقة: تحت إدارتي، بإشرافي/مشتركة، أو أعمال برمجية لعملاء.</span>
        <button type="button" class="btn btn-primary btn-sm" id="addProjectBtn">
          <i data-lucide="plus"></i>
          <span>إضافة عمل / موقع</span>
        </button>
      </div>
      <div class="list-stack">
        ${state.projects.length > 0 ? state.projects.map((p) => `
          <div class="item-row">
            <div class="item-main">
              ${thumbTag(p.imageMediaId, p.imageUrl, p.title)}
              <div class="item-meta">
                <strong>${esc(p.title)}</strong>
                <span class="item-sub">${esc(PROJECT_CATEGORIES[p.category] || "عمل")} • ترتيب: ${Number(p.order ?? 0)}</span>
                <span class="badge ${p.visible === false ? "badge-danger" : "badge-success"}">${p.visible === false ? "مخفي" : "ظاهر"}</span>
              </div>
            </div>
            <div class="item-actions">
              <button type="button" class="btn btn-sm" data-edit-proj="${esc(p.id)}"><i data-lucide="pencil"></i><span>تعديل</span></button>
              <button type="button" class="btn btn-sm btn-danger-soft" data-del-proj="${esc(p.id)}"><i data-lucide="trash-2"></i><span>حذف</span></button>
            </div>
          </div>
        `).join("") : `<div class="empty-state">لم تضف أي مواقع أو أعمال بعد.</div>`}
      </div>
    `;
  } else if (state.activeSubTab === "crowdfund") {
    body = `
      <div class="list-toolbar">
        <span class="item-sub">اعرض أفكار المشاريع القادمة مع هدفها المالي ورابط الرعاية الخاص بها.</span>
        <button type="button" class="btn btn-primary btn-sm" id="addCrowdfundBtn">
          <i data-lucide="plus"></i>
          <span>إضافة مشروع يحتاج رعاية</span>
        </button>
      </div>
      <div class="list-stack">
        ${state.crowdfunds.length > 0 ? state.crowdfunds.map((c) => `
          <div class="item-row">
            <div class="item-main">
              ${thumbTag(c.imageMediaId, c.imageUrl, c.title)}
              <div class="item-meta">
                <strong>${esc(c.title)}</strong>
                <span class="item-sub">المحقق: $${Number(c.raisedAmount || 0)} من $${Number(c.goalAmount || 0)} • المساهمون: ${Number(c.supportersCount || 0)}</span>
                <span class="badge ${c.active === false ? "badge-danger" : "badge-success"}">${c.active === false ? "متوقف" : "نشط"}</span>
              </div>
            </div>
            <div class="item-actions">
              <button type="button" class="btn btn-sm" data-edit-crowd="${esc(c.id)}"><i data-lucide="pencil"></i><span>تعديل</span></button>
              <button type="button" class="btn btn-sm btn-danger-soft" data-del-crowd="${esc(c.id)}"><i data-lucide="trash-2"></i><span>حذف</span></button>
            </div>
          </div>
        `).join("") : `<div class="empty-state">لا توجد مشاريع مطروحة للرعاية حالياً.</div>`}
      </div>
    `;
  } else {
    body = `
      <div class="list-toolbar">
        <span class="item-sub">أظهر للزوار نسبة التقدم الحية في رواياتك أو مشاريعك القادمة.</span>
        <button type="button" class="btn btn-primary btn-sm" id="addWritingBtn">
          <i data-lucide="plus"></i>
          <span>إضافة مؤشر تقدم</span>
        </button>
      </div>
      <div class="list-stack">
        ${state.settings.writingProgress.length > 0 ? state.settings.writingProgress.map((w, idx) => `
          <div class="item-row">
            <div class="item-main">
              <div class="item-meta">
                <strong>${esc(w.title)}</strong>
                <span class="item-sub">نسبة الإنجاز: <strong>${Number(w.percent || 0)}%</strong> ${w.status ? `• ${esc(w.status)}` : ""}</span>
              </div>
            </div>
            <div class="item-actions">
              <button type="button" class="btn btn-sm" data-edit-writing="${idx}"><i data-lucide="pencil"></i><span>تعديل</span></button>
              <button type="button" class="btn btn-sm btn-danger-soft" data-del-writing="${idx}"><i data-lucide="trash-2"></i><span>حذف</span></button>
            </div>
          </div>
        `).join("") : `<div class="empty-state">لا توجد مؤشرات تقدم مضافة بعد.</div>`}
      </div>
    `;
  }

  adminRoot.innerHTML = renderModuleShell("المواقع والأعمال والكتابة", "layout-grid", tabs, body);

  document.getElementById("addProjectBtn")?.addEventListener("click", () => openProjectEditor(null));
  document.getElementById("addCrowdfundBtn")?.addEventListener("click", () => openCrowdfundEditor(null));
  document.getElementById("addWritingBtn")?.addEventListener("click", () => openWritingEditor(-1));

  adminRoot.querySelectorAll("[data-edit-proj]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = state.projects.find((x) => x.id === btn.getAttribute("data-edit-proj"));
      if (p) openProjectEditor(p);
    });
  });

  adminRoot.querySelectorAll("[data-del-proj]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = state.projects.find((x) => x.id === btn.getAttribute("data-del-proj"));
      if (!p) return;
      openConfirm({
        title: "تأكيد حذف العمل",
        message: "سيتم حذف هذا العمل وصورته نهائياً من قاعدة البيانات.",
        detail: p.title,
        proceedLabel: "نعم، احذف العمل",
        icon: "trash-2",
        tone: "danger",
        onConfirm: async () => {
          await deleteDoc(doc(db, "projects", p.id));
          await deleteMediaFromFirestore(p.imageMediaId);
          await fetchAdminData();
          renderAdminView();
          showToast("تم حذف العمل بنجاح", "success");
        }
      });
    });
  });

  adminRoot.querySelectorAll("[data-edit-crowd]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const c = state.crowdfunds.find((x) => x.id === btn.getAttribute("data-edit-crowd"));
      if (c) openCrowdfundEditor(c);
    });
  });

  adminRoot.querySelectorAll("[data-del-crowd]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const c = state.crowdfunds.find((x) => x.id === btn.getAttribute("data-del-crowd"));
      if (!c) return;
      openConfirm({
        title: "تأكيد حذف مشروع الرعاية",
        message: "هل تريد حذف هذا المشروع المقترح وصورته نهائياً؟",
        detail: c.title,
        proceedLabel: "نعم، احذف المشروع",
        icon: "trash-2",
        tone: "danger",
        onConfirm: async () => {
          await deleteDoc(doc(db, "crowdfund_projects", c.id));
          await deleteMediaFromFirestore(c.imageMediaId);
          await fetchAdminData();
          renderAdminView();
          showToast("تم حذف المشروع بنجاح", "success");
        }
      });
    });
  });

  adminRoot.querySelectorAll("[data-edit-writing]").forEach((btn) => {
    btn.addEventListener("click", () => openWritingEditor(Number(btn.getAttribute("data-edit-writing"))));
  });

  adminRoot.querySelectorAll("[data-del-writing]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-del-writing"));
      const item = state.settings.writingProgress[idx];
      if (!item) return;
      openConfirm({
        title: "تأكيد حذف مؤشر التقدم",
        message: "هل تريد إزالة هذا المؤشر من الصفحة الرئيسية؟",
        detail: item.title,
        proceedLabel: "نعم، احذف",
        icon: "trash-2",
        tone: "danger",
        onConfirm: async () => {
          const next = state.settings.writingProgress.filter((_, i) => i !== idx);
          await setDoc(doc(db, "settings", "site"), { writingProgress: next }, { merge: true });
          await fetchAdminData();
          renderAdminView();
          showToast("تم حذف المؤشر بنجاح", "success");
        }
      });
    });
  });
}

function openProjectEditor(proj) {
  const isEdit = !!proj;
  const html = `
    <form id="projForm" class="form-grid">
      ${renderImageUploaderField({ label: "صورة أو لقطة شاشة للعمل", mediaId: proj?.imageMediaId || "", fallbackUrl: proj?.imageUrl || "" })}
      <div class="field-group">
        <label class="field-label">اسم الموقع / المشروع *</label>
        <input type="text" name="title" class="glass-input" required value="${esc(proj?.title || "")}" />
      </div>
      <div class="field-group">
        <label class="field-label">التصنيف *</label>
        <select name="category" class="glass-select">
          <option value="managed" ${proj?.category === "managed" ? "selected" : ""}>مشاريع تحت إدارتي</option>
          <option value="shared" ${proj?.category === "shared" ? "selected" : ""}>مشاريع بإشرافي / مشتركة</option>
          <option value="client" ${proj?.category === "client" ? "selected" : ""}>أعمال برمجية لعملاء</option>
        </select>
      </div>
      <div class="field-group full">
        <label class="field-label">رابط الموقع / العمل المباشر</label>
        <input type="url" name="url" class="glass-input" value="${esc(proj?.url || "")}" placeholder="https://..." />
      </div>
      <div class="field-group">
        <label class="field-label">نص الزر (مثال: زيارة المنصة)</label>
        <input type="text" name="ctaText" class="glass-input" value="${esc(proj?.ctaText || "زيارة العمل")}" />
      </div>
      <div class="field-group">
        <label class="field-label">ترتيب الظهور (الأصغر يظهر أولاً)</label>
        <input type="number" name="order" class="glass-input" value="${esc(proj?.order ?? 10)}" />
      </div>
      <div class="field-group full">
        <label class="field-label">وسوم / تقنيات (افصل بينها بفاصلة)</label>
        <input type="text" name="tags" class="glass-input" value="${esc(proj?.tags || "")}" placeholder="HTML, CSS, JS, Firebase, Cloudflare" />
      </div>
      <div class="field-group full">
        <label class="field-label">ملخص سريع للبطاقة</label>
        <input type="text" name="summary" class="glass-input" value="${esc(proj?.summary || "")}" />
      </div>
      <div class="field-group full">
        <label class="field-label">الوصف الكامل (يظهر في صفحة العمل المستقلة)</label>
        <textarea name="description" class="glass-textarea" rows="4">${esc(proj?.description || "")}</textarea>
      </div>
      <div class="field-group full">
        <label class="switch-row">
          <span>إظهار العمل في الموقع العام</span>
          <span class="switch-toggle"><input type="checkbox" name="visible" ${proj?.visible !== false ? "checked" : ""} /><span class="switch-slider"></span></span>
        </label>
      </div>
      <div class="modal-actions full">
        <button type="submit" class="btn btn-primary"><i data-lucide="save"></i><span>حفظ العمل</span></button>
        <button type="button" class="btn" id="cancelEditorBtn">إلغاء</button>
      </div>
    </form>
  `;

  openEditorModal(isEdit ? `تعديل: ${proj.title}` : "إضافة عمل أو موقع جديد", html, () => {
    bindImageUploader(proj?.imageMediaId || "");
    document.getElementById("cancelEditorBtn")?.addEventListener("click", requestCloseEditor);
    document.getElementById("projForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const title = fd.get("title").trim();
      openConfirm({
        title: isEdit ? "تأكيد تحديث العمل" : "تأكيد إضافة العمل الجديد",
        message: "هل تريد حفظ بيانات هذا العمل وعرضه في معرض الأعمال؟",
        detail: title,
        proceedLabel: "نعم، احفظ",
        icon: "save",
        onConfirm: async () => {
          const { mediaId, fallbackUrl } = await finalizeMediaOnSave();
          const payload = {
            title,
            category: fd.get("category"),
            url: safeUrl(fd.get("url")),
            ctaText: fd.get("ctaText").trim() || "زيارة العمل",
            order: Number(fd.get("order") || 10),
            tags: fd.get("tags").trim(),
            summary: fd.get("summary").trim(),
            description: fd.get("description").trim(),
            visible: fd.get("visible") === "on",
            imageMediaId: mediaId,
            imageUrl: fallbackUrl,
            updatedAt: serverTimestamp()
          };
          if (isEdit) await updateDoc(doc(db, "projects", proj.id), payload);
          else await addDoc(collection(db, "projects"), { ...payload, createdAt: serverTimestamp() });
          await closeEditorModal(false);
          await fetchAdminData();
          renderAdminView();
          showToast("تم حفظ العمل بنجاح", "success");
        }
      });
    });
  });
}

function openCrowdfundEditor(item) {
  const isEdit = !!item;
  const html = `
    <form id="crowdForm" class="form-grid">
      ${renderImageUploaderField({ label: "صورة المشروع المقترح", mediaId: item?.imageMediaId || "", fallbackUrl: item?.imageUrl || "" })}
      <div class="field-group full">
        <label class="field-label">اسم المشروع القادم *</label>
        <input type="text" name="title" class="glass-input" required value="${esc(item?.title || "")}" />
      </div>
      <div class="field-group">
        <label class="field-label">الهدف المالي المطلوب ($)</label>
        <input type="number" name="goalAmount" class="glass-input" min="1" step="1" value="${esc(item?.goalAmount ?? 200)}" />
      </div>
      <div class="field-group">
        <label class="field-label">المبلغ المحقق حتى الآن ($)</label>
        <input type="number" name="raisedAmount" class="glass-input" min="0" step="0.5" value="${esc(item?.raisedAmount ?? 0)}" />
      </div>
      <div class="field-group">
        <label class="field-label">عدد المساهمين</label>
        <input type="number" name="supportersCount" class="glass-input" min="0" value="${esc(item?.supportersCount ?? 0)}" />
      </div>
      <div class="field-group">
        <label class="field-label">رابط رعاية المشروع (Lemon Squeezy)</label>
        <input type="url" name="checkoutUrl" class="glass-input" value="${esc(item?.checkoutUrl || "")}" placeholder="رابط الدفع المفتوح الخاص بالمشروع" />
      </div>
      <div class="field-group full">
        <label class="field-label">ملخص الفكرة</label>
        <input type="text" name="summary" class="glass-input" value="${esc(item?.summary || "")}" />
      </div>
      <div class="field-group full">
        <label class="field-label">شرح تفصيلي لفكرة المشروع وأين سيُصرف الدعم</label>
        <textarea name="description" class="glass-textarea" rows="5">${esc(item?.description || "")}</textarea>
      </div>
      <div class="field-group full">
        <label class="switch-row">
          <span>تفعيل عرض المشروع في الموقع</span>
          <span class="switch-toggle"><input type="checkbox" name="active" ${item?.active !== false ? "checked" : ""} /><span class="switch-slider"></span></span>
        </label>
      </div>
      <div class="modal-actions full">
        <button type="submit" class="btn btn-primary"><i data-lucide="save"></i><span>حفظ المشروع</span></button>
        <button type="button" class="btn" id="cancelEditorBtn">إلغاء</button>
      </div>
    </form>
  `;

  openEditorModal(isEdit ? `تعديل: ${item.title}` : "إضافة مشروع يحتاج رعاية", html, () => {
    bindImageUploader(item?.imageMediaId || "");
    document.getElementById("cancelEditorBtn")?.addEventListener("click", requestCloseEditor);
    document.getElementById("crowdForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const title = fd.get("title").trim();
      openConfirm({
        title: isEdit ? "تأكيد تحديث مشروع الرعاية" : "تأكيد إضافة مشروع الرعاية",
        message: "هل تريد حفظ بيانات هذا المشروع في قسم المشاريع التي تحتاج رعاية؟",
        detail: title,
        proceedLabel: "نعم، احفظ",
        icon: "save",
        onConfirm: async () => {
          const { mediaId, fallbackUrl } = await finalizeMediaOnSave();
          const payload = {
            title,
            goalAmount: Math.max(1, Number(fd.get("goalAmount") || 100)),
            raisedAmount: Math.max(0, Number(fd.get("raisedAmount") || 0)),
            supportersCount: Math.max(0, Number(fd.get("supportersCount") || 0)),
            checkoutUrl: safeUrl(fd.get("checkoutUrl")),
            summary: fd.get("summary").trim(),
            description: fd.get("description").trim(),
            active: fd.get("active") === "on",
            imageMediaId: mediaId,
            imageUrl: fallbackUrl,
            updatedAt: serverTimestamp()
          };
          if (isEdit) await updateDoc(doc(db, "crowdfund_projects", item.id), payload);
          else await addDoc(collection(db, "crowdfund_projects"), { ...payload, createdAt: serverTimestamp() });
          await closeEditorModal(false);
          await fetchAdminData();
          renderAdminView();
          showToast("تم حفظ مشروع الرعاية بنجاح", "success");
        }
      });
    });
  });
}

function openWritingEditor(index) {
  const existing = index >= 0 ? state.settings.writingProgress[index] : null;
  const html = `
    <form id="writingForm" class="form-grid">
      <div class="field-group full">
        <label class="field-label">اسم الرواية أو المشروع القادم *</label>
        <input type="text" name="title" class="glass-input" required value="${esc(existing?.title || "")}" placeholder="مثال: رواية جديدة — المسودة الأولى" />
      </div>
      <div class="field-group">
        <label class="field-label">نسبة الإنجاز (0 إلى 100)</label>
        <input type="number" name="percent" class="glass-input" min="0" max="100" value="${esc(existing?.percent ?? 35)}" />
      </div>
      <div class="field-group">
        <label class="field-label">الحالة الحالية (اختياري)</label>
        <input type="text" name="status" class="glass-input" value="${esc(existing?.status || "")}" placeholder="مثال: مرحلة المراجعة اللغوية" />
      </div>
      <div class="modal-actions full">
        <button type="submit" class="btn btn-primary"><i data-lucide="save"></i><span>حفظ المؤشر</span></button>
        <button type="button" class="btn" id="cancelEditorBtn">إلغاء</button>
      </div>
    </form>
  `;

  openEditorModal(existing ? "تعديل مؤشر التقدم" : "إضافة مؤشر تقدم جديد", html, () => {
    document.getElementById("cancelEditorBtn")?.addEventListener("click", () => closeEditorModal(false));
    document.getElementById("writingForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const item = {
        title: fd.get("title").trim(),
        percent: Math.min(100, Math.max(0, Number(fd.get("percent") || 0))),
        status: fd.get("status").trim()
      };
      openConfirm({
        title: "تأكيد حفظ مؤشر التقدم",
        message: `سيظهر هذا المؤشر بنسبة إنجاز ${item.percent}% في الصفحة الرئيسية.`,
        detail: item.title,
        proceedLabel: "نعم، احفظ",
        icon: "save",
        onConfirm: async () => {
          const arr = [...state.settings.writingProgress];
          if (index >= 0) arr[index] = item;
          else arr.push(item);
          await setDoc(doc(db, "settings", "site"), { writingProgress: arr }, { merge: true });
          await closeEditorModal(false);
          await fetchAdminData();
          renderAdminView();
          showToast("تم تحديث مؤشر التقدم بنجاح", "success");
        }
      });
    });
  });
}

// =========================================================
// 14. البوابة الثالثة: المنشورات، شركاء النجاح، والإعلانات الداخلية
// =========================================================
function renderContentModule() {
  const tabs = [
    { val: "posts", label: `المنشورات والتضمين (${state.posts.length})` },
    { val: "partners", label: `شركاء النجاح (${state.partners.length})` },
    { val: "ads", label: `الإعلانات الداخلية (${state.ads.length})` }
  ];

  let body = "";
  if (state.activeSubTab === "posts") {
    body = `
      <div class="list-toolbar">
        <span class="item-sub">انشر مقالاتك بصور مضغوطة، أو ضمّن منشورات فيسبوك وفيديوهات يوتيوب مع تحديد الملكية.</span>
        <button type="button" class="btn btn-primary btn-sm" id="addPostBtn">
          <i data-lucide="plus"></i>
          <span>منشور / تضمين جديد</span>
        </button>
      </div>
      <div class="list-stack">
        ${state.posts.length > 0 ? state.posts.map((p) => `
          <div class="item-row">
            <div class="item-main">
              ${thumbTag(p.imageMediaId, p.imageUrl, p.title)}
              <div class="item-meta">
                <strong>${esc(p.title)}</strong>
                <span class="item-sub">${esc(POST_TYPES[p.type] || "منشور")} • ${p.ownership === "external" ? "محتوى خارجي مختار" : "إنتاج راوي الشمال"} • ${formatDate(p.createdAt)}</span>
                <span class="badge ${p.visible === false ? "badge-danger" : "badge-success"}">${p.visible === false ? "مخفي" : "منشور"}</span>
              </div>
            </div>
            <div class="item-actions">
              <button type="button" class="btn btn-sm" data-edit-post="${esc(p.id)}"><i data-lucide="pencil"></i><span>تعديل</span></button>
              <button type="button" class="btn btn-sm btn-danger-soft" data-del-post="${esc(p.id)}"><i data-lucide="trash-2"></i><span>حذف</span></button>
            </div>
          </div>
        `).join("") : `<div class="empty-state">لا توجد منشورات بعد.</div>`}
      </div>
    `;
  } else if (state.activeSubTab === "partners") {
    body = `
      <div class="list-toolbar">
        <span class="item-sub">أضف شركاء النجاح (مثل دار صفقات كتابية للنشر والتوزيع) مع شعارهم ورابطهم.</span>
        <button type="button" class="btn btn-primary btn-sm" id="addPartnerBtn">
          <i data-lucide="plus"></i>
          <span>إضافة شريك نجاح</span>
        </button>
      </div>
      <div class="list-stack">
        ${state.partners.length > 0 ? state.partners.map((pt) => `
          <div class="item-row">
            <div class="item-main">
              ${thumbTag(pt.logoMediaId, pt.logoUrl, pt.name)}
              <div class="item-meta">
                <strong>${esc(pt.name)}</strong>
                <span class="item-sub">${esc(pt.role || "شريك نجاح")} • ${pt.visible === false ? "مخفي" : "ظاهر"}</span>
              </div>
            </div>
            <div class="item-actions">
              <button type="button" class="btn btn-sm" data-edit-partner="${esc(pt.id)}"><i data-lucide="pencil"></i><span>تعديل</span></button>
              <button type="button" class="btn btn-sm btn-danger-soft" data-del-partner="${esc(pt.id)}"><i data-lucide="trash-2"></i><span>حذف</span></button>
            </div>
          </div>
        `).join("") : `<div class="empty-state">لا يوجد شركاء نجاح مضافون بعد.</div>`}
      </div>
    `;
  } else {
    body = `
      <div class="list-toolbar">
        <span class="item-sub">أنشئ تنويهات أو إعلانات محلية لك أو لزملائك تظهر في أعلى الصفحة الرئيسية.</span>
        <button type="button" class="btn btn-primary btn-sm" id="addAdBtn">
          <i data-lucide="plus"></i>
          <span>إضافة إعلان / تنويه</span>
        </button>
      </div>
      <div class="list-stack">
        ${state.ads.length > 0 ? state.ads.map((ad) => `
          <div class="item-row">
            <div class="item-main">
              ${thumbTag(ad.imageMediaId, ad.imageUrl, ad.title)}
              <div class="item-meta">
                <strong>${esc(ad.title)}</strong>
                <span class="item-sub">${esc(ad.text || "").slice(0, 80)}</span>
                <span class="badge ${ad.active === false ? "badge-danger" : "badge-success"}">${ad.active === false ? "متوقف" : "مفعّل"}</span>
              </div>
            </div>
            <div class="item-actions">
              <button type="button" class="btn btn-sm" data-edit-ad="${esc(ad.id)}"><i data-lucide="pencil"></i><span>تعديل</span></button>
              <button type="button" class="btn btn-sm btn-danger-soft" data-del-ad="${esc(ad.id)}"><i data-lucide="trash-2"></i><span>حذف</span></button>
            </div>
          </div>
        `).join("") : `<div class="empty-state">لا توجد إعلانات داخلية حالياً.</div>`}
      </div>
    `;
  }

  adminRoot.innerHTML = renderModuleShell("المنشورات والشركاء والإعلانات", "file-text", tabs, body);

  document.getElementById("addPostBtn")?.addEventListener("click", () => openPostEditor(null));
  document.getElementById("addPartnerBtn")?.addEventListener("click", () => openPartnerEditor(null));
  document.getElementById("addAdBtn")?.addEventListener("click", () => openAdEditor(null));

  adminRoot.querySelectorAll("[data-edit-post]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = state.posts.find((x) => x.id === btn.getAttribute("data-edit-post"));
      if (p) openPostEditor(p);
    });
  });

  adminRoot.querySelectorAll("[data-del-post]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = state.posts.find((x) => x.id === btn.getAttribute("data-del-post"));
      if (!p) return;
      openConfirm({
        title: "تأكيد حذف المنشور",
        message: "سيتم حذف هذا المنشور وصورته نهائياً من قاعدة البيانات.",
        detail: p.title,
        proceedLabel: "نعم، احذف المنشور",
        icon: "trash-2",
        tone: "danger",
        onConfirm: async () => {
          await deleteDoc(doc(db, "posts", p.id));
          await deleteMediaFromFirestore(p.imageMediaId);
          await fetchAdminData();
          renderAdminView();
          showToast("تم حذف المنشور بنجاح", "success");
        }
      });
    });
  });

  adminRoot.querySelectorAll("[data-edit-partner]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pt = state.partners.find((x) => x.id === btn.getAttribute("data-edit-partner"));
      if (pt) openPartnerEditor(pt);
    });
  });

  adminRoot.querySelectorAll("[data-del-partner]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pt = state.partners.find((x) => x.id === btn.getAttribute("data-del-partner"));
      if (!pt) return;
      openConfirm({
        title: "تأكيد حذف الشريك",
        message: "هل تريد حذف هذا الشريك وشعاره من قاعدة البيانات؟",
        detail: pt.name,
        proceedLabel: "نعم، احذف الشريك",
        icon: "trash-2",
        tone: "danger",
        onConfirm: async () => {
          await deleteDoc(doc(db, "partners", pt.id));
          await deleteMediaFromFirestore(pt.logoMediaId);
          await fetchAdminData();
          renderAdminView();
          showToast("تم حذف الشريك بنجاح", "success");
        }
      });
    });
  });

  adminRoot.querySelectorAll("[data-edit-ad]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const ad = state.ads.find((x) => x.id === btn.getAttribute("data-edit-ad"));
      if (ad) openAdEditor(ad);
    });
  });

  adminRoot.querySelectorAll("[data-del-ad]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const ad = state.ads.find((x) => x.id === btn.getAttribute("data-del-ad"));
      if (!ad) return;
      openConfirm({
        title: "تأكيد حذف الإعلان",
        message: "هل تريد حذف هذا الإعلان الداخلي وصورته نهائياً؟",
        detail: ad.title,
        proceedLabel: "نعم، احذف الإعلان",
        icon: "trash-2",
        tone: "danger",
        onConfirm: async () => {
          await deleteDoc(doc(db, "ads", ad.id));
          await deleteMediaFromFirestore(ad.imageMediaId);
          await fetchAdminData();
          renderAdminView();
          showToast("تم حذف الإعلان بنجاح", "success");
        }
      });
    });
  });
}

function openPostEditor(post) {
  const isEdit = !!post;
  const html = `
    <form id="postForm" class="form-grid">
      ${renderImageUploaderField({ label: "صورة المنشور (اختياري)", mediaId: post?.imageMediaId || "", fallbackUrl: post?.imageUrl || "" })}
      <div class="field-group full">
        <label class="field-label">عنوان المنشور *</label>
        <input type="text" name="title" class="glass-input" required value="${esc(post?.title || "")}" />
      </div>
      <div class="field-group">
        <label class="field-label">نوع المنشور</label>
        <select name="type" id="postTypeSelect" class="glass-select">
          <option value="article" ${post?.type === "article" ? "selected" : ""}>مقال / منشور مباشر</option>
          <option value="facebook" ${post?.type === "facebook" ? "selected" : ""}>تضمين منشور فيسبوك</option>
          <option value="youtube" ${post?.type === "youtube" ? "selected" : ""}>فيديو يوتيوب</option>
        </select>
      </div>
      <div class="field-group">
        <label class="field-label">الملكية (للفصل بين إنتاجك ومحتوى غيرك)</label>
        <select name="ownership" class="glass-select">
          <option value="mine" ${post?.ownership !== "external" ? "selected" : ""}>إنتاج خاص براوي الشمال</option>
          <option value="external" ${post?.ownership === "external" ? "selected" : ""}>مختارات أعجبتني (محتوى خارجي)</option>
        </select>
      </div>
      <div class="field-group full ${post?.type === "facebook" || post?.type === "youtube" ? "" : "hidden"}" id="postEmbedField">
        <label class="field-label">رابط منشور فيسبوك أو فيديو يوتيوب للتضمين</label>
        <input type="url" name="embedUrl" class="glass-input" value="${esc(post?.embedUrl || "")}" placeholder="https://www.facebook.com/... أو https://youtu.be/..." />
      </div>
      <div class="field-group full">
        <label class="field-label">ربط بشريك نجاح (اختياري)</label>
        <select name="partnerId" class="glass-select">
          <option value="">غير مرتبط بشريك محدد</option>
          ${state.partners.map((pt) => `<option value="${esc(pt.id)}" ${post?.partnerId === pt.id ? "selected" : ""}>${esc(pt.name)}</option>`).join("")}
        </select>
      </div>
      <div class="field-group full">
        <label class="field-label">ملخص مختصر للبطاقة</label>
        <input type="text" name="excerpt" class="glass-input" value="${esc(post?.excerpt || "")}" />
      </div>
      <div class="field-group full">
        <label class="field-label">محتوى المنشور أو التعليق المرافق (أي رابط تضعه يتحول تلقائياً لرابط قابل للنقر مع تحذير مغادرة)</label>
        <textarea name="content" class="glass-textarea" rows="5">${esc(post?.content || "")}</textarea>
      </div>
      <div class="field-group full">
        <label class="switch-row">
          <span>نشر وإظهار في الموقع العام</span>
          <span class="switch-toggle"><input type="checkbox" name="visible" ${post?.visible !== false ? "checked" : ""} /><span class="switch-slider"></span></span>
        </label>
      </div>
      <div class="modal-actions full">
        <button type="submit" class="btn btn-primary"><i data-lucide="save"></i><span>حفظ المنشور</span></button>
        <button type="button" class="btn" id="cancelEditorBtn">إلغاء</button>
      </div>
    </form>
  `;

  openEditorModal(isEdit ? "تعديل المنشور" : "نشر منشور / تضمين جديد", html, () => {
    bindImageUploader(post?.imageMediaId || "");
    const typeSelect = document.getElementById("postTypeSelect");
    const embedField = document.getElementById("postEmbedField");
    typeSelect?.addEventListener("change", () => {
      embedField.classList.toggle("hidden", typeSelect.value === "article");
    });
    document.getElementById("cancelEditorBtn")?.addEventListener("click", requestCloseEditor);
    document.getElementById("postForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const title = fd.get("title").trim();
      openConfirm({
        title: isEdit ? "تأكيد تحديث المنشور" : "تأكيد نشر المنشور الجديد",
        message: "هل أنت متأكد من حفظ ونشر هذا المنشور في الموقع؟",
        detail: title,
        proceedLabel: "نعم، احفظ وانشر",
        icon: "save",
        onConfirm: async () => {
          const { mediaId, fallbackUrl } = await finalizeMediaOnSave();
          const payload = {
            title,
            type: fd.get("type"),
            ownership: fd.get("ownership"),
            embedUrl: safeUrl(fd.get("embedUrl")),
            partnerId: fd.get("partnerId") || "",
            excerpt: fd.get("excerpt").trim(),
            content: fd.get("content").trim(),
            visible: fd.get("visible") === "on",
            imageMediaId: mediaId,
            imageUrl: fallbackUrl,
            updatedAt: serverTimestamp()
          };
          if (isEdit) await updateDoc(doc(db, "posts", post.id), payload);
          else await addDoc(collection(db, "posts"), { ...payload, createdAt: serverTimestamp() });
          await closeEditorModal(false);
          await fetchAdminData();
          renderAdminView();
          showToast("تم حفظ المنشور بنجاح", "success");
        }
      });
    });
  });
}

function openPartnerEditor(pt) {
  const isEdit = !!pt;
  const html = `
    <form id="partnerForm" class="form-grid">
      ${renderImageUploaderField({ label: "شعار الشريك", mediaId: pt?.logoMediaId || "", fallbackUrl: pt?.logoUrl || "" })}
      <div class="field-group">
        <label class="field-label">اسم الشريك *</label>
        <input type="text" name="name" class="glass-input" required value="${esc(pt?.name || "")}" placeholder="مثال: دار صفقات كتابية للنشر والتوزيع" />
      </div>
      <div class="field-group">
        <label class="field-label">دور الشريك / الوصف القصير</label>
        <input type="text" name="role" class="glass-input" value="${esc(pt?.role || "")}" placeholder="مثال: شريك نشر أدبي" />
      </div>
      <div class="field-group full">
        <label class="field-label">رابط موقع أو حساب الشريك</label>
        <input type="url" name="url" class="glass-input" value="${esc(pt?.url || "")}" />
      </div>
      <div class="field-group full">
        <label class="field-label">نبذة عن الشراكة</label>
        <textarea name="description" class="glass-textarea">${esc(pt?.description || "")}</textarea>
      </div>
      <div class="field-group full">
        <label class="switch-row">
          <span>إظهار الشريك في الموقع</span>
          <span class="switch-toggle"><input type="checkbox" name="visible" ${pt?.visible !== false ? "checked" : ""} /><span class="switch-slider"></span></span>
        </label>
      </div>
      <div class="modal-actions full">
        <button type="submit" class="btn btn-primary"><i data-lucide="save"></i><span>حفظ الشريك</span></button>
        <button type="button" class="btn" id="cancelEditorBtn">إلغاء</button>
      </div>
    </form>
  `;

  openEditorModal(isEdit ? `تعديل: ${pt.name}` : "إضافة شريك نجاح", html, () => {
    bindImageUploader(pt?.logoMediaId || "");
    document.getElementById("cancelEditorBtn")?.addEventListener("click", requestCloseEditor);
    document.getElementById("partnerForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const name = fd.get("name").trim();
      openConfirm({
        title: isEdit ? "تأكيد تحديث الشريك" : "تأكيد إضافة شريك النجاح",
        message: "هل تريد حفظ بيانات هذا الشريك؟",
        detail: name,
        proceedLabel: "نعم، احفظ",
        icon: "save",
        onConfirm: async () => {
          const { mediaId, fallbackUrl } = await finalizeMediaOnSave();
          const payload = {
            name,
            role: fd.get("role").trim(),
            url: safeUrl(fd.get("url")),
            description: fd.get("description").trim(),
            visible: fd.get("visible") === "on",
            logoMediaId: mediaId,
            logoUrl: fallbackUrl,
            updatedAt: serverTimestamp()
          };
          if (isEdit) await updateDoc(doc(db, "partners", pt.id), payload);
          else await addDoc(collection(db, "partners"), { ...payload, createdAt: serverTimestamp() });
          await closeEditorModal(false);
          await fetchAdminData();
          renderAdminView();
          showToast("تم حفظ الشريك بنجاح", "success");
        }
      });
    });
  });
}

function openAdEditor(ad) {
  const isEdit = !!ad;
  const html = `
    <form id="adForm" class="form-grid">
      ${renderImageUploaderField({ label: "صورة الإعلان (اختياري)", mediaId: ad?.imageMediaId || "", fallbackUrl: ad?.imageUrl || "" })}
      <div class="field-group full">
        <label class="field-label">عنوان الإعلان أو التنويه *</label>
        <input type="text" name="title" class="glass-input" required value="${esc(ad?.title || "")}" />
      </div>
      <div class="field-group full">
        <label class="field-label">نص الإعلان</label>
        <textarea name="text" class="glass-textarea">${esc(ad?.text || "")}</textarea>
      </div>
      <div class="field-group">
        <label class="field-label">رابط التوجيه (اختياري)</label>
        <input type="url" name="url" class="glass-input" value="${esc(ad?.url || "")}" />
      </div>
      <div class="field-group">
        <label class="field-label">نص الزر</label>
        <input type="text" name="ctaText" class="glass-input" value="${esc(ad?.ctaText || "عرض التفاصيل")}" />
      </div>
      <div class="field-group full">
        <label class="switch-row">
          <span>تفعيل الإعلان في الصفحة الرئيسية</span>
          <span class="switch-toggle"><input type="checkbox" name="active" ${ad?.active !== false ? "checked" : ""} /><span class="switch-slider"></span></span>
        </label>
      </div>
      <div class="modal-actions full">
        <button type="submit" class="btn btn-primary"><i data-lucide="save"></i><span>حفظ الإعلان</span></button>
        <button type="button" class="btn" id="cancelEditorBtn">إلغاء</button>
      </div>
    </form>
  `;

  openEditorModal(isEdit ? "تعديل الإعلان" : "إضافة إعلان داخلي", html, () => {
    bindImageUploader(ad?.imageMediaId || "");
    document.getElementById("cancelEditorBtn")?.addEventListener("click", requestCloseEditor);
    document.getElementById("adForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const title = fd.get("title").trim();
      openConfirm({
        title: isEdit ? "تأكيد تحديث الإعلان" : "تأكيد إضافة الإعلان الداخلي",
        message: "هل تريد حفظ وتفعيل هذا التنويه في الصفحة الرئيسية؟",
        detail: title,
        proceedLabel: "نعم، احفظ",
        icon: "save",
        onConfirm: async () => {
          const { mediaId, fallbackUrl } = await finalizeMediaOnSave();
          const payload = {
            title,
            text: fd.get("text").trim(),
            url: safeUrl(fd.get("url")),
            ctaText: fd.get("ctaText").trim() || "عرض التفاصيل",
            active: fd.get("active") === "on",
            imageMediaId: mediaId,
            imageUrl: fallbackUrl,
            updatedAt: serverTimestamp()
          };
          if (isEdit) await updateDoc(doc(db, "ads", ad.id), payload);
          else await addDoc(collection(db, "ads"), { ...payload, createdAt: serverTimestamp() });
          await closeEditorModal(false);
          await fetchAdminData();
          renderAdminView();
          showToast("تم حفظ الإعلان بنجاح", "success");
        }
      });
    });
  });
}

// =========================================================
// 15. البوابة الرابعة: صفحة الدعم ورسائل الداعمين
// =========================================================
function renderSupportModule() {
  const pending = state.supports.filter((s) => s.approved !== true);
  const tabs = [
    { val: "pending_supports", label: `رسائل بانتظار المراجعة (${pending.length})` },
    { val: "wall", label: `جدار الداعمين المعتمد (${state.wall.length})` },
    { val: "support_config", label: "إعدادات ورابط صفحة الدعم" }
  ];

  let body = "";
  if (state.activeSubTab === "pending_supports") {
    body = `
      <div class="list-stack">
        ${pending.length > 0 ? pending.map((s) => `
          <div class="item-row">
            <div class="item-main">
              <div class="item-meta">
                <strong>${esc(s.donorName || "فاعل خير")} <span class="badge">${esc(s.targetTitle || "دعم عام")}</span></strong>
                <div class="item-sub" style="color:var(--text-primary);margin:4px 0;">«${esc(s.message)}»</div>
                <span class="item-sub">${formatDate(s.createdAt)}</span>
              </div>
            </div>
            <div class="item-actions">
              <button type="button" class="btn btn-sm btn-success" data-approve-sup="${esc(s.id)}"><i data-lucide="check"></i><span>اعتماد ونشر</span></button>
              <button type="button" class="btn btn-sm btn-danger-soft" data-del-sup="${esc(s.id)}"><i data-lucide="trash-2"></i><span>حذف</span></button>
            </div>
          </div>
        `).join("") : `<div class="empty-state">لا توجد رسائل جديدة بانتظار المراجعة حالياً.</div>`}
      </div>
    `;
  } else if (state.activeSubTab === "wall") {
    body = `
      <div class="list-toolbar">
        <span class="item-sub">الرسائل الظاهرة حالياً في جدار كلمات الداعمين بالموقع العام.</span>
        <button type="button" class="btn btn-primary btn-sm" id="addManualWallBtn">
          <i data-lucide="plus"></i>
          <span>إضافة شهادة / رسالة يدوياً</span>
        </button>
      </div>
      <div class="list-stack">
        ${state.wall.length > 0 ? state.wall.map((w) => `
          <div class="item-row">
            <div class="item-main">
              <div class="item-meta">
                <strong>${esc(w.donorName || "فاعل خير")}</strong>
                <div class="item-sub" style="color:var(--text-primary);">«${esc(w.message)}»</div>
              </div>
            </div>
            <div class="item-actions">
              <button type="button" class="btn btn-sm btn-danger-soft" data-del-wall="${esc(w.id)}"><i data-lucide="trash-2"></i><span>إزالة من الجدار</span></button>
            </div>
          </div>
        `).join("") : `<div class="empty-state">جدار الداعمين فارغ حالياً.</div>`}
      </div>
    `;
  } else {
    body = `
      <form id="supportConfigForm" class="form-grid">
        <div class="field-group full">
          <label class="field-label">عنوان صفحة الدعم المستقلة</label>
          <input type="text" name="supportTitle" class="glass-input" value="${esc(state.settings.supportTitle)}" />
        </div>
        <div class="field-group full">
          <label class="field-label">رابط الدفع المفتوح من Lemon Squeezy (Pay What You Want)</label>
          <input type="url" name="supportCheckoutUrl" class="glass-input" value="${esc(state.settings.supportCheckoutUrl || "")}" placeholder="https://rawi.lemonsqueezy.com/buy/..." />
          <span class="field-hint">بمجرد لصق الرابط هنا وحفظه، سيفتح زر الدعم نافذة الدفع العالمية فوق موقعك مباشرة.</span>
        </div>
        <div class="field-group full">
          <label class="field-label">الرسالة التعريفية في صفحة الدعم</label>
          <textarea name="supportNote" class="glass-textarea">${esc(state.settings.supportNote)}</textarea>
        </div>
        <div class="modal-actions full">
          <button type="submit" class="btn btn-primary"><i data-lucide="save"></i><span>حفظ إعدادات الدعم</span></button>
        </div>
      </form>
    `;
  }

  adminRoot.innerHTML = renderModuleShell("صفحة الدعم وجدار الداعمين", "heart", tabs, body);

  adminRoot.querySelectorAll("[data-approve-sup]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const s = state.supports.find((x) => x.id === btn.getAttribute("data-approve-sup"));
      if (!s) return;
      openConfirm({
        title: "تأكيد اعتماد ونشر الرسالة",
        message: "ستظهر هذه الرسالة علناً في جدار كلمات الداعمين بالصفحة الرئيسية.",
        detail: `${s.donorName || "فاعل خير"}: «${s.message}»`,
        proceedLabel: "نعم، اعتمد وانشر",
        icon: "check",
        onConfirm: async () => {
          await addDoc(collection(db, "supporters_wall"), {
            donorName: s.donorName || "فاعل خير",
            message: s.message,
            targetTitle: s.targetTitle || "",
            createdAt: serverTimestamp()
          });
          await updateDoc(doc(db, "supports", s.id), { approved: true });
          await fetchAdminData();
          renderAdminView();
          showToast("تم اعتماد الرسالة ونشرها في جدار الداعمين", "success");
        }
      });
    });
  });

  adminRoot.querySelectorAll("[data-del-sup]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-del-sup");
      openConfirm({
        title: "تأكيد حذف الرسالة",
        message: "هل تريد حذف هذه الرسالة نهائياً دون نشرها؟",
        proceedLabel: "نعم، احذف",
        icon: "trash-2",
        tone: "danger",
        onConfirm: async () => {
          await deleteDoc(doc(db, "supports", id));
          await fetchAdminData();
          renderAdminView();
          showToast("تم حذف الرسالة", "success");
        }
      });
    });
  });

  adminRoot.querySelectorAll("[data-del-wall]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-del-wall");
      openConfirm({
        title: "تأكيد إزالة الرسالة من الجدار",
        message: "هل تريد إزالة هذه الرسالة من جدار كلمات الداعمين العام؟",
        proceedLabel: "نعم، أزلها",
        icon: "trash-2",
        tone: "danger",
        onConfirm: async () => {
          await deleteDoc(doc(db, "supporters_wall", id));
          await fetchAdminData();
          renderAdminView();
          showToast("تمت الإزالة من جدار الداعمين", "success");
        }
      });
    });
  });

  document.getElementById("addManualWallBtn")?.addEventListener("click", () => {
    openEditorModal("إضافة رسالة لجدار الداعمين", `
      <form id="manualWallForm" class="form-grid">
        <div class="field-group full">
          <label class="field-label">اسم الداعم أو اللقب</label>
          <input type="text" name="donorName" class="glass-input" value="فاعل خير" />
        </div>
        <div class="field-group full">
          <label class="field-label">الرسالة *</label>
          <textarea name="message" class="glass-textarea" required></textarea>
        </div>
        <div class="modal-actions full">
          <button type="submit" class="btn btn-primary"><i data-lucide="check"></i><span>نشر في الجدار</span></button>
          <button type="button" class="btn" id="cancelEditorBtn">إلغاء</button>
        </div>
      </form>
    `, () => {
      document.getElementById("cancelEditorBtn")?.addEventListener("click", () => closeEditorModal(false));
      document.getElementById("manualWallForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const donorName = fd.get("donorName").trim() || "فاعل خير";
        const message = fd.get("message").trim();
        openConfirm({
          title: "تأكيد النشر في الجدار",
          message: "هل تريد نشر هذه الرسالة مباشرة في جدار الداعمين؟",
          detail: `${donorName}: «${message}»`,
          proceedLabel: "نعم، انشر",
          icon: "check",
          onConfirm: async () => {
            await addDoc(collection(db, "supporters_wall"), {
              donorName,
              message,
              createdAt: serverTimestamp()
            });
            await closeEditorModal(false);
            await fetchAdminData();
            renderAdminView();
            showToast("تمت الإضافة بنجاح", "success");
          }
        });
      });
    });
  });

  document.getElementById("supportConfigForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    openConfirm({
      title: "تأكيد حفظ إعدادات الدعم",
      message: "هل تريد اعتماد التعديلات الجديدة لصفحة ورابط الدعم؟",
      proceedLabel: "نعم، احفظ",
      icon: "save",
      onConfirm: async () => {
        await setDoc(doc(db, "settings", "site"), {
          supportTitle: fd.get("supportTitle").trim(),
          supportCheckoutUrl: safeUrl(fd.get("supportCheckoutUrl")),
          supportNote: fd.get("supportNote").trim()
        }, { merge: true });
        await fetchAdminData();
        showToast("تم حفظ إعدادات ورابط الدعم بنجاح", "success");
      }
    });
  });
}

// =========================================================
// 16. البوابة الخامسة: الإعدادات، الأقسام، التواصل، المشرفون، والنسخ + SEO
// =========================================================
function renderSystemModule() {
  const tabs = [
    { val: "general", label: "الهوية والنصوص" },
    { val: "sections", label: "إظهار/إخفاء الأقسام" },
    { val: "contacts", label: "قنوات التواصل" },
    { val: "admins", label: "إدارة المشرفين" },
    { val: "backup", label: "النسخ الاحتياطي والفهرسة" }
  ];

  let body = "";
  if (state.activeSubTab === "general") {
    body = `
      <form id="generalSettingsForm" class="form-grid">
        <div class="field-group full">
          <label class="field-label">الشارة التعريفية أعلى الصفحة الرئيسية</label>
          <input type="text" name="heroBadge" class="glass-input" value="${esc(state.settings.heroBadge)}" />
        </div>
        <div class="field-group full">
          <label class="field-label">النبذة التعريفية لراوي الشمال</label>
          <textarea name="bio" class="glass-textarea" rows="3">${esc(state.settings.bio)}</textarea>
        </div>
        <div class="field-group full">
          <label class="field-label">نص حقوق التذييل (Footer)</label>
          <input type="text" name="footerCopy" class="glass-input" value="${esc(state.settings.footerCopy)}" />
        </div>
        <div class="field-group full">
          <label class="field-label">نص صفحة (الشروط وسياسة المنتجات الرقمية)</label>
          <textarea name="legalText" class="glass-textarea" rows="6">${esc(state.settings.legalText)}</textarea>
        </div>
        <div class="modal-actions full">
          <button type="submit" class="btn btn-primary"><i data-lucide="save"></i><span>حفظ النصوص والهوية</span></button>
        </div>
      </form>
    `;
  } else if (state.activeSubTab === "sections") {
    body = `
      <form id="sectionsToggleForm" class="list-stack">
        ${Object.entries(SECTION_LABELS).map(([key, label]) => `
          <label class="switch-row">
            <span>${esc(label)}</span>
            <span class="switch-toggle">
              <input type="checkbox" name="${esc(key)}" ${state.settings.sections[key] !== false ? "checked" : ""} />
              <span class="switch-slider"></span>
            </span>
          </label>
        `).join("")}
        <div class="modal-actions">
          <button type="submit" class="btn btn-primary"><i data-lucide="save"></i><span>حفظ حالة الأقسام</span></button>
        </div>
      </form>
    `;
  } else if (state.activeSubTab === "contacts") {
    const c = state.settings.contacts || {};
    body = `
      <form id="contactsForm" style="display:flex;flex-direction:column;gap:14px;">
        <p class="item-sub" style="margin:0;">فعّل المنصات التي تريد ظهورها في موقعك وضع الرابط أو المعرّف الخاص بكل منها.</p>
        <div class="contact-config-grid">
          ${Object.entries(CONTACT_META).map(([key, meta]) => `
            <div class="contact-config-card">
              <div class="contact-config-top">
                <span class="contact-label-icon"><i data-lucide="${esc(meta.icon)}"></i> ${esc(meta.label)}</span>
                <label class="switch-toggle">
                  <input type="checkbox" name="en_${esc(key)}" ${c[key]?.enabled ? "checked" : ""} />
                  <span class="switch-slider"></span>
                </label>
              </div>
              <input type="text" name="val_${esc(key)}" class="glass-input" value="${esc(c[key]?.value || "")}" placeholder="${esc(meta.placeholder)}" />
            </div>
          `).join("")}

          <div class="contact-config-card">
            <div class="contact-config-top">
              <span class="contact-label-icon"><i data-lucide="link-2"></i> رابط مخصص إضافي</span>
              <label class="switch-toggle">
                <input type="checkbox" name="en_custom" ${c.custom?.enabled ? "checked" : ""} />
                <span class="switch-slider"></span>
              </label>
            </div>
            <input type="text" name="label_custom" class="glass-input" value="${esc(c.custom?.label || "")}" placeholder="اسم المنصة المخصصة" />
            <input type="url" name="val_custom" class="glass-input" value="${esc(c.custom?.value || "")}" placeholder="https://..." />
          </div>
        </div>
        <div class="modal-actions">
          <button type="submit" class="btn btn-primary"><i data-lucide="save"></i><span>حفظ قنوات التواصل</span></button>
        </div>
      </form>
    `;
  } else if (state.activeSubTab === "admins") {
    body = `
      <div class="notice-box" style="margin-bottom:14px;">
        البريد الأساسي (<strong>${esc(OWNER_EMAIL)}</strong>) محمي في قواعد الأمان كمالك دائم ولا يمكن إزالته. يمكنك إضافة أي بريد Google آخر لمنحه صلاحية الدخول والإدارة فوراً.
      </div>
      <form id="addAdminForm" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
        <input type="email" id="newAdminEmailInput" class="glass-input" style="flex:1;min-width:220px;" required placeholder="example@gmail.com" />
        <button type="submit" class="btn btn-primary"><i data-lucide="user-plus"></i><span>منح صلاحية مشرف</span></button>
      </form>
      <div class="list-stack">
        <div class="item-row">
          <div class="item-meta">
            <strong>${esc(OWNER_EMAIL)}</strong>
            <span class="badge badge-success">المالك الدائم (محمي)</span>
          </div>
        </div>
        ${state.adminEmails.map((em) => `
          <div class="item-row">
            <div class="item-meta">
              <strong>${esc(em)}</strong>
              <span class="badge badge-accent">مشرف معتمد</span>
            </div>
            <button type="button" class="btn btn-sm btn-danger-soft" data-remove-admin="${esc(em)}"><i data-lucide="user-minus"></i><span>سحب الصلاحية</span></button>
          </div>
        `).join("")}
      </div>
    `;
  } else {
    body = `
      <div class="backup-cards">
        <div class="backup-tile">
          <h3><i data-lucide="database"></i> النسخ الاحتياطي الكامل (JSON)</h3>
          <p>احفظ نسخة احتياطية شاملة من جميع الكتب والمشاريع والمنشورات والصور المضغوطة والإعدادات، أو استعدها بضغطة زر.</p>
          <div style="display:flex;flex-direction:column;gap:8px;margin-top:auto;">
            <button type="button" class="btn btn-primary btn-full" id="exportBackupBtn">
              <i data-lucide="download"></i>
              <span>تصدير نسخة احتياطية كاملة</span>
            </button>
            <button type="button" class="btn btn-full" id="triggerImportBackupBtn">
              <i data-lucide="upload"></i>
              <span>استيراد نسخة احتياطية من جهازك</span>
            </button>
          </div>
        </div>

        <div class="backup-tile">
          <h3><i data-lucide="globe"></i> خريطة محركات البحث (sitemap.xml)</h3>
          <p>يولّد هذا الزر ملف <strong>sitemap.xml</strong> محدثاً تلقائياً بروابط جميع كتبك ومشاريعك ومنشوراتك الحالية لرفعه في مستودع الموقع العام وتسريع أرشفة Google.</p>
          <div style="margin-top:auto;">
            <button type="button" class="btn btn-success btn-full" id="generateSitemapBtn">
              <i data-lucide="file-code-2"></i>
              <span>توليد وتنزيل sitemap.xml محدث</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  adminRoot.innerHTML = renderModuleShell("الإعدادات والفهرسة والنسخ الاحتياطي", "settings", tabs, body);

  document.getElementById("generalSettingsForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    openConfirm({
      title: "تأكيد حفظ الهوية والنصوص",
      message: "هل تريد اعتماد التغييرات الجديدة في الهوية والنبذة والشروط؟",
      proceedLabel: "نعم، احفظ التعديلات",
      icon: "save",
      onConfirm: async () => {
        await setDoc(doc(db, "settings", "site"), {
          heroBadge: fd.get("heroBadge").trim(),
          bio: fd.get("bio").trim(),
          footerCopy: fd.get("footerCopy").trim(),
          legalText: fd.get("legalText").trim()
        }, { merge: true });
        await fetchAdminData();
        showToast("تم حفظ الهوية والنصوص بنجاح", "success");
      }
    });
  });

  document.getElementById("sectionsToggleForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    openConfirm({
      title: "تأكيد تحديث عرض الأقسام",
      message: "سيتم تطبيق حالة الإظهار والإخفاء فوراً على الموقع العام.",
      proceedLabel: "نعم، طبّق الآن",
      icon: "save",
      onConfirm: async () => {
        const sections = {};
        Object.keys(SECTION_LABELS).forEach((k) => { sections[k] = fd.get(k) === "on"; });
        await setDoc(doc(db, "settings", "site"), { sections }, { merge: true });
        await fetchAdminData();
        showToast("تم تحديث حالة عرض الأقسام بنجاح", "success");
      }
    });
  });

  document.getElementById("contactsForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    openConfirm({
      title: "تأكيد حفظ قنوات التواصل",
      message: "هل تريد حفظ التعديلات على روابط وحسابات التواصل الرسمية؟",
      proceedLabel: "نعم، احفظ",
      icon: "save",
      onConfirm: async () => {
        const contacts = {};
        Object.keys(CONTACT_META).forEach((k) => {
          contacts[k] = { enabled: fd.get(`en_${k}`) === "on", value: (fd.get(`val_${k}`) || "").trim() };
        });
        contacts.custom = {
          enabled: fd.get("en_custom") === "on",
          label: (fd.get("label_custom") || "").trim(),
          value: safeUrl(fd.get("val_custom"))
        };
        await setDoc(doc(db, "settings", "site"), { contacts }, { merge: true });
        await fetchAdminData();
        showToast("تم حفظ قنوات التواصل بنجاح", "success");
      }
    });
  });

  document.getElementById("addAdminForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("newAdminEmailInput").value.trim().toLowerCase();
    if (!email || email === OWNER_EMAIL) return showToast("أدخل بريداً إلكترونياً جديداً", "error");
    if (state.adminEmails.includes(email)) return showToast("هذا البريد مضاف مسبقاً");
    openConfirm({
      title: "تأكيد منح صلاحية مشرف",
      message: "سيحصل صاحب هذا البريد على صلاحية الدخول وإدارة لوحة التحكم بالكامل.",
      detail: email,
      proceedLabel: "نعم، امنح الصلاحية",
      icon: "user-plus",
      tone: "warning",
      onConfirm: async () => {
        const next = [...state.adminEmails, email];
        await setDoc(doc(db, "settings", "admins"), { emails: next }, { merge: true });
        await fetchAdminData();
        renderAdminView();
        showToast(`تم منح صلاحية الإدارة لـ ${email}`, "success");
      }
    });
  });

  adminRoot.querySelectorAll("[data-remove-admin]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-remove-admin");
      openConfirm({
        title: "تأكيد سحب صلاحية المشرف",
        message: "لن يتمكن هذا الحساب من الدخول إلى لوحة التحكم بعد الآن.",
        detail: target,
        proceedLabel: "نعم، اسحب الصلاحية",
        icon: "user-minus",
        tone: "danger",
        onConfirm: async () => {
          const next = state.adminEmails.filter((em) => em !== target);
          await setDoc(doc(db, "settings", "admins"), { emails: next }, { merge: true });
          await fetchAdminData();
          renderAdminView();
          showToast("تم سحب صلاحية المشرف بنجاح", "success");
        }
      });
    });
  });

  document.getElementById("exportBackupBtn")?.addEventListener("click", () => {
    openConfirm({
      title: "تأكيد تصدير النسخة الاحتياطية",
      message: "سيتم تجميع كافة بيانات المنصة والصور المضغوطة وتنزيلها في ملف JSON على جهازك.",
      proceedLabel: "بدء التصدير الآن",
      icon: "download",
      onConfirm: exportFullBackup
    });
  });

  document.getElementById("triggerImportBackupBtn")?.addEventListener("click", () => {
    backupImportInput.value = "";
    backupImportInput.click();
  });

  document.getElementById("generateSitemapBtn")?.addEventListener("click", () => {
    openConfirm({
      title: "توليد خريطة الموقع (sitemap.xml)",
      message: "سيتم إنشاء ملف sitemap.xml يحتوي على روابط جميع الصفحات والكتب والمشاريع والمنشورات الظاهرة حالياً، لتقوم باستبداله في مستودع الموقع العام.",
      proceedLabel: "توليد وتنزيل الملف",
      icon: "file-code-2",
      onConfirm: generateAndDownloadSitemap
    });
  });
}

// ---------- 17. محرك النسخ الاحتياطي ومولّد sitemap.xml لمحركات البحث ----------
function generateAndDownloadSitemap() {
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    { loc: `${PUBLIC_SITE_URL}/`, freq: "daily", prio: "1.0" },
    { loc: `${PUBLIC_SITE_URL}/?page=store`, freq: "daily", prio: "0.95" },
    { loc: `${PUBLIC_SITE_URL}/?page=projects`, freq: "weekly", prio: "0.85" },
    { loc: `${PUBLIC_SITE_URL}/?page=posts`, freq: "daily", prio: "0.85" },
    { loc: `${PUBLIC_SITE_URL}/?page=support`, freq: "monthly", prio: "0.80" },
    { loc: `${PUBLIC_SITE_URL}/?page=crowdfund`, freq: "weekly", prio: "0.75" },
    { loc: `${PUBLIC_SITE_URL}/?page=entities`, freq: "weekly", prio: "0.75" },
    { loc: `${PUBLIC_SITE_URL}/?page=partners`, freq: "monthly", prio: "0.70" }
  ];

  const addDynamic = (list, param, prio, filterFn = (x) => x.visible !== false) => {
    list.filter(filterFn).forEach((item) => {
      urls.push({
        loc: `${PUBLIC_SITE_URL}/?${param}=${encodeURIComponent(item.id)}`,
        freq: "weekly",
        prio
      });
    });
  };

  addDynamic(state.books, "book", "0.90");
  addDynamic(state.projects, "project", "0.80");
  addDynamic(state.posts, "post", "0.80");
  addDynamic(state.crowdfunds, "crowdfund", "0.75", (x) => x.active !== false);
  addDynamic(state.entities, "entity", "0.70");
  addDynamic(state.partners, "partner", "0.65");

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => [
      "  <url>",
      `    <loc>${esc(u.loc)}</loc>`,
      `    <lastmod>${today}</lastmod>`,
      `    <changefreq>${u.freq}</changefreq>`,
      `    <priority>${u.prio}</priority>`,
      "  </url>"
    ].join("\n")),
    "</urlset>"
  ].join("\n");

  const blob = new Blob([xml], { type: "application/xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "sitemap.xml";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast(`تم توليد sitemap.xml بعدد ${urls.length} رابط بنجاح`, "success");
}

async function exportFullBackup() {
  try {
    showToast("جاري تجميع النسخة الاحتياطية...");
    const mediaSnap = await getDocs(collection(db, "media"));
    const mediaMap = {};
    mediaSnap.forEach((d) => {
      mediaMap[d.id] = {
        dataUrl: d.data().dataUrl,
        width: d.data().width || null,
        height: d.data().height || null
      };
    });

    const stripTs = (arr) => arr.map(({ createdAt, updatedAt, ...rest }) => rest);

    const backup = {
      version: 3,
      exportedAt: new Date().toISOString(),
      settings: state.settings,
      admins: state.adminEmails,
      books: stripTs(state.books),
      book_files: state.bookFiles,
      projects: stripTs(state.projects),
      crowdfund_projects: stripTs(state.crowdfunds),
      posts: stripTs(state.posts),
      partners: stripTs(state.partners),
      external_entities: stripTs(state.entities),
      ads: stripTs(state.ads),
      supporters_wall: stripTs(state.wall),
      media: mediaMap
    };

    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rawi-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("تم تنزيل ملف النسخة الاحتياطية بنجاح", "success");
  } catch (err) {
    console.error(err);
    showToast("تعذر إنشاء النسخة الاحتياطية", "error");
  }
}

backupImportInput.addEventListener("change", () => {
  const file = backupImportInput.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!data || typeof data !== "object" || !data.settings) {
        return showToast("ملف النسخة الاحتياطية غير صالح", "error");
      }
      openConfirm({
        title: "تأكيد استيراد النسخة الاحتياطية",
        message: "سيتم دمج واستعادة جميع البيانات والصور الموجودة داخل هذا الملف إلى قاعدة البيانات الحالية.",
        detail: file.name,
        proceedLabel: "نعم، استعد البيانات",
        icon: "upload",
        tone: "warning",
        onConfirm: async () => {
          showToast("جاري استيراد البيانات...");
          await setDoc(doc(db, "settings", "site"), data.settings, { merge: true });
          if (Array.isArray(data.admins)) {
            await setDoc(doc(db, "settings", "admins"), { emails: data.admins }, { merge: true });
          }

          const restoreCol = async (colName, items) => {
            if (!Array.isArray(items)) return;
            for (const item of items) {
              const { id, ...fields } = item;
              if (id) {
                await setDoc(doc(db, colName, id), { ...fields, createdAt: serverTimestamp() }, { merge: true });
              }
            }
          };

          await Promise.all([
            restoreCol("books", data.books),
            restoreCol("projects", data.projects),
            restoreCol("crowdfund_projects", data.crowdfund_projects),
            restoreCol("posts", data.posts),
            restoreCol("partners", data.partners),
            restoreCol("external_entities", data.external_entities),
            restoreCol("ads", data.ads),
            restoreCol("supporters_wall", data.supporters_wall)
          ]);

          if (data.book_files && typeof data.book_files === "object") {
            for (const [bid, fdata] of Object.entries(data.book_files)) {
              await setDoc(doc(db, "book_files", bid), fdata, { merge: true });
            }
          }

          if (data.media && typeof data.media === "object") {
            for (const [mid, mdata] of Object.entries(data.media)) {
              await setDoc(doc(db, "media", mid), { ...mdata, createdAt: serverTimestamp() }, { merge: true });
            }
          }

          await fetchAdminData();
          renderAdminView();
          showToast("تمت استعادة النسخة الاحتياطية بنجاح", "success");
        }
      });
    } catch {
      showToast("تعذر قراءة ملف JSON", "error");
    }
  };
  reader.readAsText(file);
});

// ---------- 18. تفويض الأحداث العام وتشغيل اللوحة ----------
document.addEventListener("click", (e) => {
  const modBtn = e.target.closest("[data-open-mod]");
  if (modBtn) return openModule(modBtn.getAttribute("data-open-mod"));

  const subTabBtn = e.target.closest("[data-subtab]");
  if (subTabBtn) {
    state.activeSubTab = subTabBtn.getAttribute("data-subtab");
    renderAdminView();
  }
});

document.getElementById("adminHomeBrand")?.addEventListener("click", () => {
  if (state.user) openModule("hub");
});

pendingSupportAlertBtn?.addEventListener("click", () => openModule("support", "pending_supports"));

previewSiteBtn?.addEventListener("click", () => {
  openConfirm({
    title: "فتح الموقع العام",
    message: "سيتم فتح الواجهة العامة لمنصة راوي الشمال في نافذة جديدة.",
    detail: PUBLIC_SITE_URL,
    proceedLabel: "فتح الموقع الآن",
    icon: "external-link",
    onConfirm: () => window.open(PUBLIC_SITE_URL, "_blank", "noopener,noreferrer")
  });
});

googleSignInBtn?.addEventListener("click", async () => {
  try {
    await signInWithPopup(auth, googleProvider);
  } catch (err) {
    console.error(err);
    showToast("تعذر تسجيل الدخول عبر Google — تأكد من إضافة النطاق في Authorized domains", "error");
  }
});

authSwitchAccountBtn?.addEventListener("click", async () => {
  await signOut(auth);
  try {
    await signInWithPopup(auth, googleProvider);
  } catch {
    showToast("تم إلغاء تبديل الحساب");
  }
});

document.getElementById("adminSignOutBtn")?.addEventListener("click", () => {
  openConfirm({
    title: "تأكيد تسجيل الخروج",
    message: "هل تريد تسجيل الخروج من لوحة تحكم راوي الشمال الآن؟",
    proceedLabel: "نعم، سجل الخروج",
    icon: "log-out",
    tone: "warning",
    onConfirm: async () => {
      await signOut(auth);
      showToast("تم تسجيل الخروج بنجاح");
    }
  });
});

document.getElementById("closeEditorModal")?.addEventListener("click", requestCloseEditor);
editorBackdrop?.addEventListener("click", (e) => {
  if (e.target === editorBackdrop) requestCloseEditor();
});

document.getElementById("closeConfirmModal")?.addEventListener("click", closeConfirm);
document.getElementById("confirmCancelBtn")?.addEventListener("click", closeConfirm);
confirmBackdrop?.addEventListener("click", (e) => {
  if (e.target === confirmBackdrop) closeConfirm();
});
confirmProceedBtn?.addEventListener("click", async () => {
  const fn = pendingConfirmAction;
  closeConfirm();
  if (typeof fn === "function") await fn();
});

renderLucideIcons();
onAuthStateChanged(auth, (user) => {
  verifyAndLoadAdmin(user);
});
