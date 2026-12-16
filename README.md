# TomatoCare AI — Leaf Disease Detector

A dynamic, modern, botanical green-themed web application built with clean HTML, CSS (Flexbox), and vanilla JavaScript that connects to a Hugging Face Gradio Space using `@gradio/client`.

## Features

- **Botanical Green Glassmorphic UI**: Layered mint-leaf gradient background (`#e8f5e9` to `#d8f3dc`), deep forest green headers/buttons (`#1b4332`), emerald accents (`#2d6a4f`, `#40916c`), floating header leaf animation, glowing drag-over border pulse, and laser leaf scanning overlay.
- **Upload & Camera Support**: Drag-and-drop or click-to-upload (`JPG`, `PNG`, `WEBP`) plus mobile camera capture, live image preview, and a **Change Image** button.
- **Hugging Face Gradio Integration**: Connects to `/predict` via `@gradio/client` CDN (`client.predict("/predict", { img: imageFile })`) and handles Space sleep/wake-up states gracefully.
- **Dynamic Diagnosis Dashboard**:
  - **Healthy Leaf** vs **Disease Detected** status badge
  - Bold primary prediction with exact confidence percentage and animated progress bar
  - **Top 3 Probabilities** horizontal bar chart
  - **Smart Care & Treatment Box** covering all 10 classes (`Bacterial spot`, `Early blight`, `Late blight`, `Leaf Mold`, `Septoria leaf spot`, `Spider mites Two-spotted spider mite`, `Target Spot`, `Tomato Yellow Leaf Curl Virus`, `Tomato mosaic virus`, and `healthy`)

## Setup

1. Replace `https://YOUR_HUGGINGFACE_SPACE_URL` in `app.js` (or enter your Space URL via the **Set Space URL** button in the app header).
2. Serve locally over HTTP (required for ES modules):
   ```bash
   python -m http.server 8000
   ```
3. Open `http://localhost:8000` in your browser.
