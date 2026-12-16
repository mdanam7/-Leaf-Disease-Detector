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
   Error & Alert Helpers
   ========================================================================== */
function showAlert(title, message, variant = "error") {
  elements.errorTitle.textContent = title;
  elements.errorMessage.textContent = message;
  elements.errorBanner.classList.remove("hidden", "is-warning");

  if (variant === "warning") {
    elements.errorBanner.classList.add("is-warning");
  }
}

function clearAlert() {
  elements.errorBanner.classList.add("hidden");
  elements.errorBanner.classList.remove("is-warning");
}

/* ==========================================================================
   File Upload, Drag-and-Drop & Preview Handling
   ========================================================================== */
function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function validateImageFile(file) {
  if (!file) {
    return "No image file was provided.";
  }

  const validMime = ALLOWED_MIME_TYPES.has(file.type);
  const validExt = ALLOWED_EXTENSIONS.test(file.name || "");
  // Mobile camera captures may use image/* or empty extension; allow any image/*
  const isImageCapture = file.type && file.type.startsWith("image/");

  if (!validMime && !validExt && !isImageCapture) {
    return "Please upload a valid leaf image in JPG, PNG, or WEBP format.";
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return "Image file is larger than 15 MB. Please choose a smaller photo.";
  }

  return null;
}

function handleSelectedFile(file) {
  clearAlert();
  const validationError = validateImageFile(file);

  if (validationError) {
    showAlert("Unsupported File", validationError, "error");
    return;
  }

  selectedFile = file;

  if (previewObjectUrl) {
    URL.revokeObjectURL(previewObjectUrl);
  }

  previewObjectUrl = URL.createObjectURL(file);
  elements.previewImage.src = previewObjectUrl;
  elements.fileNameLabel.textContent = file.name || "camera-leaf.jpg";
  elements.fileSizeLabel.textContent = formatFileSize(file.size);

  elements.dropZone.classList.add("hidden");
  elements.previewContainer.classList.remove("hidden");
}

function triggerFilePicker() {
  if (isAnalyzing) return;
  elements.fileInput.value = "";
  elements.fileInput.click();
}

function triggerCameraPicker(event) {
  event.stopPropagation();
  if (isAnalyzing) return;
  elements.cameraInput.value = "";
  elements.cameraInput.click();
}

/* ==========================================================================
   Scanning State & Gradio Client Prediction
   ========================================================================== */
function setScanningState(active) {
  isAnalyzing = active;
  elements.analyzeBtn.disabled = active;
  elements.changeImageBtn.disabled = active;

  if (active) {
    elements.analyzeBtnContent.classList.add("hidden");
    elements.analyzeBtnLoading.classList.remove("hidden");
    elements.loadingStatusText.textContent = "Scanning Leaf...";
    elements.scanOverlay.classList.remove("hidden");
  } else {
    elements.analyzeBtnContent.classList.remove("hidden");
    elements.analyzeBtnLoading.classList.add("hidden");
    elements.scanOverlay.classList.add("hidden");
  }
}

async function getGradioClient(spaceUrl) {
  if (cachedClient && cachedClientUrl === spaceUrl) {
    return cachedClient;
  }

  const client = await Client.connect(spaceUrl);
  cachedClient = client;
  cachedClientUrl = spaceUrl;
  return client;
}

function withTimeout(promise, ms) {
  let timerId;
  const timeoutPromise = new Promise((_, reject) => {
    timerId = setTimeout(() => {
      reject(new Error("SPACE_TIMEOUT"));
    }, ms);
  });

  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timerId));
}

function parsePredictionPayload(rawResult) {
  let payload = rawResult?.data !== undefined ? rawResult.data[0] : rawResult;

  if (typeof payload === "string") {
    payload = JSON.parse(payload);
  }

  if (!payload || typeof payload !== "object" || !payload.disease) {
    throw new Error("INVALID_RESPONSE_FORMAT");
  }

  return payload;
}

function classifyApiError(error) {
  const msg = String(error?.message || error || "").toLowerCase();

  if (msg.includes("space_timeout") || msg.includes("timeout") || msg.includes("504")) {
    return {
      title: "Hugging Face Space Is Waking Up",
      message:
        "The AI model server took too long to respond—it is likely waking up from sleep mode. Please wait 20–30 seconds and click Analyze Leaf Disease again.",
      variant: "warning"
    };
  }

  if (
    msg.includes("503") ||
    msg.includes("sleeping") ||
    msg.includes("building") ||
    msg.includes("paused") ||
    msg.includes("starting") ||
    msg.includes("queue") ||
    msg.includes("failed to fetch") ||
    msg.includes("networkerror") ||
    msg.includes("load failed")
  ) {
    return {
