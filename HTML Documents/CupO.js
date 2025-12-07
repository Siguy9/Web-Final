document.addEventListener("DOMContentLoaded", () => {

  const rainvid = document.getElementById("Rain-Video");
  if (rainvid) {
    rainvid.addEventListener("loadedmetadata", () => {
      rainvid.playbackRate = 0.0001;
    });
  }

  function updateClock() {
    const now = new Date();
    let hours = now.getHours();
    const meridiem = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;

    const minutes = now.getMinutes().toString().padStart(2, "0");
    const timeString = `${hours}:${minutes} ${meridiem}`;

    document.getElementById("clock").textContent = timeString;
  }

  updateClock();
  setInterval(updateClock, 1000);
});


// -------------------------------------------------------------------------- BACKGROUND MANAGER --------------------------------------------------------------------------

// --------------------------------------------------------------------------Elements --------------------------------------------------------------------------
const settingsGear = document.getElementById("settingsGear");
const bgModal = document.getElementById("bgModal");
const bgModalOverlay = document.getElementById("bgModalOverlay");
const bgModalClose = document.getElementById("bgModalClose");
const bgFileInput = document.getElementById("bgFileInput");
const bgGallery = document.getElementById("bgGallery");
const bgUrlInput = document.getElementById("bgUrlInput");
const bgUrlAddBtn = document.getElementById("bgUrlAddBtn");
const bgSaveCloseBtn = document.getElementById("bgSaveCloseBtn");
const bgCancelBtn = document.getElementById("bgCancelBtn");


const defaultBackgrounds = [
  "/20220101_183334 (1).jpg",
  "/20220322_195856 (2).jpg",
  "/20220521_201956 (1).jpg",
  "/20220325_191534.jpg",
  "/20220326_165706.jpg",
  "/20220830_201919.jpg",
  "/20230127_173539.jpg",
  "/20230707_161051.jpg",
  "/20230708_120020.jpg",
  "/20230708_120433.jpg",
  "/20250719_192039.jpg",
  "/20250819_091220.jpg",
  "/20250819_222744.jpg",
  "/20250820_182239.jpg"
];

let userBackgrounds = [];            
let galleryOrder = [];               
let selectedBackgrounds = new Set(); 
let currentBgSrc = null;
let rotateIntervalId = null;

const STATE_KEY = "bgState_v1";


// --- Modal open/close ---
function openBgModal() {
  bgModal.classList.remove("hidden");
  bgModalOverlay.classList.remove("hidden");
}

function closeBgModal() {
  bgModal.classList.add("hidden");
  bgModalOverlay.classList.add("hidden");
}


// --- Apply background to page ---
function setBackground(src) {
  currentBgSrc = src;

  const imgElement = document.getElementById("background-image");
  if (imgElement) {
    imgElement.src = src;
  } else {
    document.body.style.backgroundImage = `url("${src}")`;
    document.body.style.backgroundSize = "cover";
    document.body.style.backgroundPosition = "center";
    document.body.style.backgroundRepeat = "no-repeat";
  }
}


// --- Thumbnails / gallery ---
function addThumbToGallery(src, label) {
  // Track order once
  if (!galleryOrder.includes(src)) {
    galleryOrder.push(src);
  }

  const wrapper = document.createElement("div");
  wrapper.className = "bg-thumb";
  wrapper.dataset.src = src;

  const img = document.createElement("img");
  img.src = src;

  const caption = document.createElement("div");
  caption.className = "bg-thumb-label";
  caption.textContent = label;

  wrapper.appendChild(img);
  wrapper.appendChild(caption);

  // Multi-select toggle
  wrapper.addEventListener("click", () => {
    if (selectedBackgrounds.has(src)) {
      selectedBackgrounds.delete(src);
      wrapper.classList.remove("selected");
    } else {
      selectedBackgrounds.add(src);
      wrapper.classList.add("selected");
      setBackground(src); // preview
    }
  });

  bgGallery.appendChild(wrapper);
}


// --- Initial defaults ---
function initDefaultBackgrounds() {
  defaultBackgrounds.forEach((src, index) => {
    addThumbToGallery(src, `Default ${index + 1}`);
  });

  if (galleryOrder.length > 0) {
    setBackground(galleryOrder[0]);
  }
}


// --- Rotation ---
function startRotation(selectedList) {
  if (rotateIntervalId) {
    clearInterval(rotateIntervalId);
    rotateIntervalId = null;
  }

  if (selectedList.length <= 1) {
    return; 
  }

  let index = 1; 
  rotateIntervalId = setInterval(() => {
    setBackground(selectedList[index]);
    currentBgSrc = selectedList[index];
    index = (index + 1) % selectedList.length;
  }, 30000);
}


// --- Persistence ---
function saveState() {
  const data = {
    
    userBackgrounds: userBackgrounds.filter(bg => !bg.src.startsWith("blob:")),
    selectedBackgrounds: Array.from(selectedBackgrounds),
    currentBgSrc
  };

  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(data));
  } catch (err) {
    console.warn("Could not save background state", err);
  }
}

function loadState() {
  const raw = localStorage.getItem(STATE_KEY);
  if (!raw) return;

  try {
    const data = JSON.parse(raw);

    if (Array.isArray(data.userBackgrounds)) {
      userBackgrounds = data.userBackgrounds;
      userBackgrounds.forEach(bg =>
        addThumbToGallery(bg.src, bg.label || "My image")
      );
    }

    if (Array.isArray(data.selectedBackgrounds)) {
      selectedBackgrounds = new Set(data.selectedBackgrounds);
    }

    // Apply selected border styles
    document.querySelectorAll(".bg-thumb").forEach(el => {
      if (selectedBackgrounds.has(el.dataset.src)) {
        el.classList.add("selected");
      }
    });

    // Restore background
    if (data.currentBgSrc) {
      setBackground(data.currentBgSrc);
    }

    // Build selected list and restart rotation
    let selectedList = galleryOrder.filter(src =>
      selectedBackgrounds.has(src)
    );
    if (selectedList.length === 0) {
      selectedList = galleryOrder.slice();
    }
    if (selectedList.length > 0) {
      if (!data.currentBgSrc) {
        setBackground(selectedList[0]);
      }
      startRotation(selectedList);
    }
  } catch (err) {
    console.warn("Could not load background state", err);
  }
}


// --- File upload ---
bgFileInput.addEventListener("change", async event => {
  const files = Array.from(event.target.files);

  for (const file of files) {
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/upload", {
        method: "POST",
        body: formData
      });

      if (!res.ok) {
        console.error("Upload failed for", file.name, await res.text());
        continue;
      }

      const data = await res.json();
      const url = data.url;
      const label = file.name;

      userBackgrounds.push({ src: url, label });
      addThumbToGallery(url, label);

    } catch (err) {
      console.error("Upload error for", file.name, err);
    }
  }

  bgFileInput.value = "";
  saveState();
});



// --- URL add ---
bgUrlAddBtn.addEventListener("click", () => {
  const url = bgUrlInput.value.trim();
  if (!url) return;

  const ok = /\.(png|jpe?g|gif|webp|bmp)$/i.test(url);
  if (!ok) {
    alert("That URL does not look like an image (.jpg, .png, etc.)");
    return;
  }

  const label = url.split("/").pop() || "URL image";

  userBackgrounds.push({ src: url, label });
  addThumbToGallery(url, label);

  bgUrlInput.value = "";
  saveState();
});

bgUrlInput.addEventListener("keydown", e => {
  if (e.key === "Enter") {
    e.preventDefault();
    bgUrlAddBtn.click();
  }
});


// --- Save & Close
bgSaveCloseBtn.addEventListener("click", () => {
  if (rotateIntervalId) {
    clearInterval(rotateIntervalId);
    rotateIntervalId = null;
  }

  // Build ordered list of selected backgrounds
  let selectedList = galleryOrder.filter(src =>
    selectedBackgrounds.has(src)
  );

  // If none selected, fall back to all
  if (selectedList.length === 0) {
    selectedList = galleryOrder.slice();
  }

  if (selectedList.length === 0) {
    closeBgModal();
    return;
  }

  // Show first selected 
  setBackground(selectedList[0]);
  currentBgSrc = selectedList[0];

  startRotation(selectedList);

  saveState();
  closeBgModal();
});


// --- Cancel ---
bgCancelBtn.addEventListener("click", () => {
  closeBgModal();
});


// --- Modal open/close events ---
settingsGear.addEventListener("click", openBgModal);
bgModalOverlay.addEventListener("click", closeBgModal);
bgModalClose.addEventListener("click", closeBgModal);


// --- Startup ---
initDefaultBackgrounds();
loadState();
