import { Client } from "https://cdn.jsdelivr.net/npm/@gradio/client/dist/index.min.js";
import { getTreatmentInfo } from "./treatments.js";

/**
 * Default Hugging Face Space URL (hardcoded so users never have to enter it manually).
 */
const DEFAULT_SPACE_URL = "https://nahid1332020-tomato-disease-detectorr.hf.space";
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

// Active live camera stream state
let activeCameraStream = null;
let videoDevices = [];
let currentDeviceIndex = 0;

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

  cameraContainer: document.getElementById("cameraContainer"),
  cameraVideo: document.getElementById("cameraVideo"),
  capturePhotoBtn: document.getElementById("capturePhotoBtn"),
  switchCameraBtn: document.getElementById("switchCameraBtn"),
  closeCameraBtn: document.getElementById("closeCameraBtn"),

  previewContainer: document.getElementById("previewContainer"),
  previewImage: document.getElementById("previewImage"),
  scanOverlay: document.getElementById("scanOverlay"),
  fileNameLabel: document.getElementById("fileNameLabel"),
  fileSizeLabel: document.getElementById("fileSizeLabel"),
  retakeCameraBtn: document.getElementById("retakeCameraBtn"),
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
  if (saved && saved.trim() && !isPlaceholderUrl(saved.trim())) {
    return saved.trim();
  }
  return DEFAULT_SPACE_URL;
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
    elements.endpointLabel.textContent = "Backend model run on Hugging Space";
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
  elements.cameraContainer.classList.add("hidden");
  elements.previewContainer.classList.remove("hidden");
}

function triggerFilePicker() {
  if (isAnalyzing) return;
  stopCameraStream();
  elements.cameraContainer.classList.add("hidden");
  elements.fileInput.value = "";
  elements.fileInput.click();
}

function stopCameraStream() {
  if (activeCameraStream) {
    for (const track of activeCameraStream.getTracks()) {
      track.stop();
    }
    activeCameraStream = null;
  }
  if (elements.cameraVideo) {
    elements.cameraVideo.srcObject = null;
  }
}

async function startCameraStream(deviceId = null) {
  stopCameraStream();

  const constraints = deviceId
    ? { video: { deviceId: { exact: deviceId }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }
    : { video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false };

  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia(constraints);
  } catch (err) {
    if (err?.name === "OverconstrainedError" || err?.name === "ConstraintNotSatisfiedError") {
      stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    } else {
      throw err;
    }
  }

  activeCameraStream = stream;
  elements.cameraVideo.srcObject = stream;
  await elements.cameraVideo.play();

  // Refresh video input list after permission is granted so Switch works cleanly
  if (navigator.mediaDevices.enumerateDevices) {
    const allDevices = await navigator.mediaDevices.enumerateDevices();
    videoDevices = allDevices.filter((d) => d.kind === "videoinput");
    const activeTrack = stream.getVideoTracks()[0];
    const activeDeviceId = activeTrack?.getSettings?.().deviceId;
    if (activeDeviceId) {
      const idx = videoDevices.findIndex((d) => d.deviceId === activeDeviceId);
      if (idx !== -1) currentDeviceIndex = idx;
    }
    elements.switchCameraBtn.classList.toggle("hidden", videoDevices.length <= 1);
  }

  elements.dropZone.classList.add("hidden");
  elements.previewContainer.classList.add("hidden");
  elements.cameraContainer.classList.remove("hidden");
}

function classifyCameraError(error) {
  const name = error?.name || "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError") {
    return {
      title: "Camera Permission Blocked",
      message:
        "Please allow camera access in your browser address bar and click Use Camera again, or use Choose File to upload a photo.",
      variant: "warning"
    };
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return {
      title: "No Camera Found",
      message:
        "No webcam or camera device was detected on this device. Please use Choose File to upload a leaf photo.",
      variant: "error"
    };
  }
  if (name === "NotReadableError" || name === "TrackStartError") {
    return {
      title: "Camera Already In Use",
      message:
        "Your camera appears to be used by another application or browser tab. Close it and try again.",
      variant: "warning"
    };
  }
  return {
    title: "Could Not Open Camera",
    message:
      error?.message || "Unable to start live camera capture. Please try Choose File instead.",
    variant: "error"
  };
}

async function triggerCameraPicker(event) {
  event?.stopPropagation();
  if (isAnalyzing) return;
  clearAlert();

  if (!navigator.mediaDevices?.getUserMedia) {
    if (window.isSecureContext === false) {
      showAlert(
        "HTTPS Required for Live Camera",
        "Browser security only allows live camera access over HTTPS or localhost. Please open the HTTPS site or use Choose File.",
        "warning"
      );
      return;
    }
    // Fallback for legacy mobile webviews without getUserMedia
    elements.cameraInput.value = "";
    elements.cameraInput.click();
    return;
  }

  try {
    await startCameraStream();
  } catch (error) {
    stopCameraStream();
    const friendly = classifyCameraError(error);
    showAlert(friendly.title, friendly.message, friendly.variant);
  }
}

async function switchCamera() {
  if (videoDevices.length <= 1) return;
  currentDeviceIndex = (currentDeviceIndex + 1) % videoDevices.length;
  try {
    await startCameraStream(videoDevices[currentDeviceIndex].deviceId);
  } catch (error) {
    const friendly = classifyCameraError(error);
    showAlert(friendly.title, friendly.message, friendly.variant);
  }
}

function closeCameraView() {
  stopCameraStream();
  elements.cameraContainer.classList.add("hidden");
  if (selectedFile && previewObjectUrl) {
    elements.previewContainer.classList.remove("hidden");
  } else {
    elements.dropZone.classList.remove("hidden");
  }
}

function captureCameraPhoto() {
  const video = elements.cameraVideo;
  if (!video || !video.videoWidth || !video.videoHeight) {
    showAlert("Camera Not Ready", "Wait a moment for the camera video feed to load, then click Capture Photo.", "warning");
    return;
  }

  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  canvas.toBlob(
    (blob) => {
      if (!blob) {
        showAlert("Capture Failed", "Could not capture a photo from the camera stream. Please try again.", "error");
        return;
      }
      const file = new File([blob], `camera-leaf-${Date.now()}.jpg`, {
        type: "image/jpeg",
        lastModified: Date.now()
      });
      stopCameraStream();
      handleSelectedFile(file);
    },
    "image/jpeg",
    0.92
  );
}

/* ==========================================================================
   Scanning State & Gradio Client Prediction
   ========================================================================== */
function setScanningState(active) {
  isAnalyzing = active;
  elements.analyzeBtn.disabled = active;
  elements.changeImageBtn.disabled = active;
  elements.retakeCameraBtn.disabled = active;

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
      title: "Model Server Waking Up or Unreachable",
      message:
        "Your Hugging Face Space may be waking up from sleep mode or temporarily unreachable. Wait ~20 seconds and retry, or verify your Space URL in the top-right settings.",
      variant: "warning"
    };
  }

  if (msg.includes("invalid_response_format")) {
    return {
      title: "Unexpected Model Response",
      message:
        "The Space responded, but did not return the expected { disease, confidence, top_3 } JSON format from /predict.",
      variant: "error"
    };
  }

  return {
    title: "Analysis Could Not Complete",
    message:
      error?.message ||
      "Something went wrong while communicating with the Hugging Face Space. Please try again.",
    variant: "error"
  };
}

async function analyzeLeafDisease() {
  if (isAnalyzing) return;
  clearAlert();

  if (!selectedFile) {
    const isCameraOpen = !elements.cameraContainer.classList.contains("hidden");
    showAlert(
      isCameraOpen ? "Capture Leaf Photo First" : "No Leaf Image Selected",
      isCameraOpen
        ? "Click Capture Photo below the live camera preview before clicking Analyze Leaf Disease."
        : "Please drag and drop a tomato leaf photo or click the upload box before clicking Analyze Leaf Disease.",
      "warning"
    );
    if (!isCameraOpen) {
      elements.dropZone.focus();
    }
    return;
  }

  const spaceUrl = getActiveSpaceUrl();
  if (isPlaceholderUrl(spaceUrl)) {
    showAlert(
      "Hugging Face Space URL Required",
      "Replace https://YOUR_HUGGINGFACE_SPACE_URL in app.js or click 'Set Space URL' in the top-right header to enter your live Gradio Space URL.",
      "warning"
    );
    elements.endpointDrawer.classList.remove("hidden");
    elements.endpointToggleBtn.setAttribute("aria-expanded", "true");
    elements.spaceUrlInput.focus();
    return;
  }

  setScanningState(true);

  const wakeNoticeTimer = setTimeout(() => {
    if (isAnalyzing) {
      elements.loadingStatusText.textContent = "Waking up Space (~20s)...";
    }
  }, 4500);

  try {
    const prediction = await withTimeout(
      (async () => {
        const client = await getGradioClient(spaceUrl);
        return client.predict("/predict", { img: selectedFile });
      })(),
      API_TIMEOUT_MS
    );

    const parsed = parsePredictionPayload(prediction);
    renderDiagnosisDashboard(parsed);
  } catch (error) {
    // Reset cached client in case the Space restarted
    cachedClient = null;
    cachedClientUrl = "";
    const friendly = classifyApiError(error);
    showAlert(friendly.title, friendly.message, friendly.variant);
  } finally {
    clearTimeout(wakeNoticeTimer);
    setScanningState(false);
  }
}

/* ==========================================================================
   Dynamic Diagnosis Dashboard Rendering
   ========================================================================== */
function clampPercentage(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(100, num));
}

function renderListItems(listEl, items) {
  listEl.innerHTML = "";
  for (const text of items) {
    const li = document.createElement("li");
    li.textContent = text;
    listEl.appendChild(li);
  }
}

function renderDiagnosisDashboard(data) {
  const rawDisease = String(data.disease || "").trim();
  const confidence = clampPercentage(data.confidence);
  const isHealthy = rawDisease.toLowerCase() === "healthy";
  const treatment = getTreatmentInfo(rawDisease);

  // Switch from idle panel to active result card with fresh fade-in
  elements.idleState.classList.add("hidden");
  elements.resultCard.classList.remove("hidden", "is-visible");
  void elements.resultCard.offsetWidth; // Force reflow for smooth fade-in replay
  elements.resultCard.classList.add("is-visible");

  // Timestamp badge
  const now = new Date();
  elements.analysisTimestamp.textContent = `Scanned ${now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  })}`;
  elements.analysisTimestamp.classList.remove("hidden");

  // Status Badge: Healthy Leaf vs Disease Detected
  elements.statusBadge.classList.remove("status-healthy", "status-disease");
  if (isHealthy) {
    elements.statusBadge.classList.add("status-healthy");
    elements.statusBadgeText.textContent = "Healthy Leaf";
  } else {
    elements.statusBadge.classList.add("status-disease");
    elements.statusBadgeText.textContent = "Disease Detected";
  }

  elements.diseaseTypePill.textContent = treatment.category;
  elements.diseaseName.textContent = rawDisease;
  elements.confidenceText.textContent = `${confidence.toFixed(2)}% Sure`;
  elements.mainProgressTrack.setAttribute("aria-valuenow", confidence.toFixed(2));

  // Reset main progress bar to 0% before animating
  elements.mainProgressBar.style.width = "0%";

  // Build Top 3 Probabilities horizontal bar chart
  const top3Entries = Object.entries(data.top_3 || { [rawDisease]: confidence })
    .map(([label, score]) => [label, clampPercentage(score)])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  elements.top3List.innerHTML = "";
  const barFills = [];
  const barClasses = [
    "progress-fill-primary",
    "progress-fill-secondary",
    "progress-fill-tertiary"
  ];

  top3Entries.forEach(([label, pct], index) => {
    const item = document.createElement("div");
    item.className = "top3-item";

    const row = document.createElement("div");
    row.className = "top3-row";

    const classSpan = document.createElement("span");
    classSpan.className = "top3-class";

    const rankTag = document.createElement("span");
    rankTag.className = "rank-tag";
    rankTag.textContent = `#${index + 1}`;

    const labelText = document.createTextNode(label);
    classSpan.appendChild(rankTag);
    classSpan.appendChild(labelText);

    const pctSpan = document.createElement("span");
    pctSpan.className = "top3-pct";
    pctSpan.textContent = `${pct.toFixed(2)}%`;

    row.appendChild(classSpan);
    row.appendChild(pctSpan);

    const track = document.createElement("div");
    track.className = "progress-track progress-track-sm";

    const fill = document.createElement("div");
    fill.className = `progress-fill ${barClasses[index] || "progress-fill-tertiary"}`;
    fill.style.width = "0%";

    track.appendChild(fill);
    item.appendChild(row);
    item.appendChild(track);
    elements.top3List.appendChild(item);

    barFills.push({ el: fill, targetWidth: `${pct.toFixed(2)}%` });
  });

  // Trigger smooth animated progress bar fills on next paint frame
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      elements.mainProgressBar.style.width = `${confidence.toFixed(2)}%`;
      for (const bar of barFills) {
        bar.el.style.width = bar.targetWidth;
      }
    });
  });

  // Populate Smart Care & Treatment Box
  elements.treatmentTitle.textContent = isHealthy
    ? "Healthy Foliage Maintenance Plan"
    : `Care Plan for ${treatment.displayName}`;
  elements.treatmentSummary.textContent = treatment.summary;
  renderListItems(elements.treatmentImmediateList, treatment.immediateActions);
  renderListItems(elements.treatmentPreventionList, treatment.prevention);
}

/* ==========================================================================
   Event Listeners & Initialization
   ========================================================================== */
function bindEvents() {
  // Endpoint drawer toggle
  elements.endpointToggleBtn.addEventListener("click", () => {
    const isHidden = elements.endpointDrawer.classList.toggle("hidden");
    elements.endpointToggleBtn.setAttribute("aria-expanded", String(!isHidden));
  });

  elements.endpointForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const entered = elements.spaceUrlInput.value.trim().replace(/\/+$/, "");
    if (!entered) return;

    localStorage.setItem(STORAGE_KEY_URL, entered);
    cachedClient = null;
    cachedClientUrl = "";
    syncSpaceStatusUI();
    clearAlert();
    elements.endpointDrawer.classList.add("hidden");
    elements.endpointToggleBtn.setAttribute("aria-expanded", "false");
  });

  elements.resetUrlBtn.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY_URL);
    cachedClient = null;
    cachedClientUrl = "";
    syncSpaceStatusUI();
  });

  // Click / Keyboard to open file picker
  elements.dropZone.addEventListener("click", triggerFilePicker);
  elements.dropZone.addEventListener("keydown", (event) => {
    if (event.target !== elements.dropZone) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      triggerFilePicker();
    }
  });

  elements.cameraBtn.addEventListener("click", triggerCameraPicker);
  elements.retakeCameraBtn.addEventListener("click", triggerCameraPicker);
  elements.capturePhotoBtn.addEventListener("click", captureCameraPhoto);
  elements.switchCameraBtn.addEventListener("click", switchCamera);
  elements.closeCameraBtn.addEventListener("click", closeCameraView);
  elements.changeImageBtn.addEventListener("click", triggerFilePicker);

  window.addEventListener("pagehide", stopCameraStream);

  elements.fileInput.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (file) handleSelectedFile(file);
  });

  elements.cameraInput.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (file) handleSelectedFile(file);
  });

  // Drag-and-Drop Events with glowing green pulse
  ["dragenter", "dragover"].forEach((eventName) => {
    elements.dropZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      event.stopPropagation();
      elements.dropZone.classList.add("drag-over");
    });
  });

  ["dragleave", "dragend"].forEach((eventName) => {
    elements.dropZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      event.stopPropagation();
      // Only remove highlight if leaving the dropzone itself
      if (!elements.dropZone.contains(event.relatedTarget)) {
        elements.dropZone.classList.remove("drag-over");
      }
    });
  });

  elements.dropZone.addEventListener("drop", (event) => {
    event.preventDefault();
    event.stopPropagation();
    elements.dropZone.classList.remove("drag-over");

    const file = event.dataTransfer?.files?.[0];
    if (file) {
      handleSelectedFile(file);
    }
  });

  // Analyze Action
  elements.analyzeBtn.addEventListener("click", analyzeLeafDisease);
}

syncSpaceStatusUI();
bindEvents();
