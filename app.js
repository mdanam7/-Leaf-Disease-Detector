import { Client } from "https://cdn.jsdelivr.net/npm/@gradio/client/dist/index.min.js";
import { getTreatmentInfo } from "./treatments.js";

/**
 * Default Hugging Face Space URL.
 * Replace YOUR_HUGGINGFACE_SPACE_URL below or configure it in the top-right UI drawer.
 */
const DEFAULT_SPACE_URL = "https://YOUR_HUGGINGFACE_SPACE_URL";
const STORAGE_KEY_URL = "tomatocare_hf_space_url";
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp)$/i;
const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB
const API_TIMEOUT_MS = 60000;

// Cached Gradio client instance keyed by URL
let cachedClient = null;
let cachedClientUrl = "";

// Active uploaded image state
let selectedFile = null;
let previewObjectUrl = null;
let isAnalyzing = false;

// DOM Elements
const elements = {
  endpointToggleBtn: document.getElementById("endpointToggleBtn"),
  endpointDrawer: document.getElementById("endpointDrawer"),
  endpointForm: document.getElementById("endpointForm"),
  spaceUrlInput: document.getElementById("spaceUrlInput"),
  resetUrlBtn: document.getElementById("resetUrlBtn"),
  spaceStatusDot: document.getElementById("spaceStatusDot"),
  endpointLabel: document.getElementById("endpointLabel"),

  fileInput: document.getElementById("fileInput"),
  cameraInput: document.getElementById("cameraInput"),
  cameraBtn: document.getElementById("cameraBtn"),
  dropZone: document.getElementById("dropZone"),

  previewContainer: document.getElementById("previewContainer"),
  previewImage: document.getElementById("previewImage"),
  scanOverlay: document.getElementById("scanOverlay"),
  fileNameLabel: document.getElementById("fileNameLabel"),
  fileSizeLabel: document.getElementById("fileSizeLabel"),
  changeImageBtn: document.getElementById("changeImageBtn"),

  errorBanner: document.getElementById("errorBanner"),
  errorTitle: document.getElementById("errorTitle"),
  errorMessage: document.getElementById("errorMessage"),

  analyzeBtn: document.getElementById("analyzeBtn"),
  analyzeBtnContent: document.getElementById("analyzeBtnContent"),
  analyzeBtnLoading: document.getElementById("analyzeBtnLoading"),
  loadingStatusText: document.getElementById("loadingStatusText"),

  idleState: document.getElementById("idleState"),
  resultCard: document.getElementById("resultCard"),
  analysisTimestamp: document.getElementById("analysisTimestamp"),

  statusBadge: document.getElementById("statusBadge"),
  statusBadgeText: document.getElementById("statusBadgeText"),
  diseaseTypePill: document.getElementById("diseaseTypePill"),
  diseaseName: document.getElementById("diseaseName"),
  confidenceText: document.getElementById("confidenceText"),
  mainProgressTrack: document.getElementById("mainProgressTrack"),
  mainProgressBar: document.getElementById("mainProgressBar"),
  top3List: document.getElementById("top3List"),

  treatmentTitle: document.getElementById("treatmentTitle"),
  treatmentSummary: document.getElementById("treatmentSummary"),
  treatmentImmediateList: document.getElementById("treatmentImmediateList"),
  treatmentPreventionList: document.getElementById("treatmentPreventionList")
};

/* ==========================================================================
   Space URL Configuration
   ========================================================================== */
function getActiveSpaceUrl() {
  const saved = localStorage.getItem(STORAGE_KEY_URL);
  return (saved && saved.trim()) || DEFAULT_SPACE_URL;
}

function isPlaceholderUrl(url) {
  return !url || url.includes("YOUR_HUGGINGFACE_SPACE_URL");
}

function syncSpaceStatusUI() {
  const activeUrl = getActiveSpaceUrl();
  elements.spaceUrlInput.value = activeUrl;

  if (isPlaceholderUrl(activeUrl)) {
    elements.spaceStatusDot.classList.remove("connected");
    elements.endpointLabel.textContent = "Set Space URL";
  } else {
    elements.spaceStatusDot.classList.add("connected");
    try {
      const parsed = new URL(activeUrl);
      elements.endpointLabel.textContent = parsed.hostname;
    } catch {
      elements.endpointLabel.textContent = "Space Configured";
    }
  }
}

/* ==========================================================================
