/*
 * Material You New Tab
 * Copyright (c) 2024-2026 Prem, 2023-2025 XengShi
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 * You should have received a copy of the GNU General Public License along with this program.
 * If not, see <https://www.gnu.org/licenses/>.
 */


// -------------------------- Wallpaper -----------------------------
// Apply blur state immediately when script loads (synchronous to prevent flash)
(function() {
    if (typeof document === 'undefined') return;
    const body = document.body || document.querySelector('body');
    const savedBlurState = localStorage.getItem("wallpaperBlurred");
    if (savedBlurState === "true" && body) {
        body.classList.add("wallpaper-blurred");
        document.documentElement.classList.add("wallpaper-blurred-preload");
    }
})();

const dbName = "ImageDB";
const storeName = "backgroundImages";
const timestampKey = "lastUpdateTime"; // Key to store last update time
const imageTypeKey = "imageType"; // Key to store the type of image ("random" or "upload")

let currentBgUrl = null;

// To set background image using a Blob
function setBackground(blob) {
    const previousUrl = currentBgUrl;
    const newUrl = URL.createObjectURL(blob);
    currentBgUrl = newUrl;
    document.body.style.setProperty("--bg-image", `url(${newUrl})`);
    toggleBackgroundType(true);
    loadBlurState();
    if (previousUrl) {
        URL.revokeObjectURL(previousUrl);
    }
}

// Open IndexedDB database
function openDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(dbName, 1);
        request.onupgradeneeded = function (event) {
            const db = event.target.result;
            db.createObjectStore(storeName);
        };
        request.onsuccess = (event) => resolve(event.target.result);
        request.onerror = (event) => reject("Database error: " + event.target.errorCode);
    });
}

// Save image Blob, timestamp, and type to IndexedDB
async function saveImageToIndexedDB(imageBlob, isRandom) {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, "readwrite");
        const store = transaction.objectStore(storeName);

        store.put(imageBlob, "backgroundImage");
        store.put(new Date().toISOString(), timestampKey);
        store.put(isRandom ? "random" : "upload", imageTypeKey);

        transaction.oncomplete = () => resolve();
        transaction.onerror = (event) => reject("Transaction error: " + event.target.errorCode);
    });
}

// Load image Blob, timestamp, and type from IndexedDB
async function loadImageAndDetails() {
    const db = await openDatabase();
    return Promise.all([
        getFromStore(db, "backgroundImage"),
        getFromStore(db, timestampKey),
        getFromStore(db, imageTypeKey)
    ]);
}

function getFromStore(db, key) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, "readonly");
        const store = transaction.objectStore(storeName);
        const request = store.get(key);

        request.onsuccess = () => resolve(request.result);
        request.onerror = (event) => reject("Request error: " + event.target.errorCode);
    });
}

// Clear image data from IndexedDB
async function clearImageFromIndexedDB() {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, "readwrite");
        const store = transaction.objectStore(storeName);
        store.delete("backgroundImage");
        store.delete(timestampKey);
        store.delete(imageTypeKey);

        transaction.oncomplete = () => resolve();
        transaction.onerror = (event) => reject("Delete error: " + event.target.errorCode);
    });
}

// Handle file input and save image as upload
document.getElementById("imageUpload").addEventListener("change", function (event) {
    const file = event.target.files[0];
    if (file) {
        saveImageToIndexedDB(file, false)
            .then(() => setBackground(file))
            .catch(error => console.error(error));
    }
});

// Fetch and apply random image as background
const RANDOM_IMAGE_URL = "https://picsum.photos/1920/1080";

async function applyRandomImage(showConfirmation = true) {
    if (showConfirmation && !(await confirmPrompt(
        translations[currentLanguage]?.confirmWallpaper || translations["en"].confirmWallpaper
    ))) {
        return;
    }
    try {
        const response = await fetch(RANDOM_IMAGE_URL);
        const blob = await response.blob();
        await saveImageToIndexedDB(blob, true);
        setBackground(blob);
    } catch (error) {
        console.error("Error fetching random image:", error);
    }
}

// Function to update the background type attribute
function toggleBackgroundType(hasWallpaper) {
    document.body.setAttribute("data-bg", hasWallpaper ? "wallpaper" : "color");
}

// Check and update image on page load
function checkAndUpdateImage() {
    loadImageAndDetails()
        .then(([blob, savedTimestamp, imageType]) => {
            const now = new Date();
            const lastUpdate = new Date(savedTimestamp);

            if (!blob || !savedTimestamp || isNaN(lastUpdate)) {
                toggleBackgroundType(false);
                return;
            }

            if (imageType === "upload") {
                setBackground(blob);
                return;
            }

            if (lastUpdate.toDateString() !== now.toDateString()) {
                applyRandomImage(false);
            } else {
                setBackground(blob);
            }

        })
        .catch((error) => {
            console.warn("Unable to load image details:", error);
            toggleBackgroundType(false);
        });
}

// Event listeners for buttons
document.getElementById("uploadTrigger").addEventListener("click", () =>
    document.getElementById("imageUpload").click()
);

document.getElementById("clearImage").addEventListener("click", async function () {
    try {
        const [blob] = await loadImageAndDetails();
        if (!blob) {
            await alertPrompt(translations[currentLanguage]?.Nobackgroundset || translations["en"].Nobackgroundset);
            return;
        }

        const confirmationMessage = translations[currentLanguage]?.clearbackgroundimage || translations["en"].clearbackgroundimage;
        if (await confirmPrompt(confirmationMessage)) {
            try {
                await clearImageFromIndexedDB();
                if (currentBgUrl) {
                    URL.revokeObjectURL(currentBgUrl);
                    currentBgUrl = null;
                }
                document.body.style.removeProperty("--bg-image");
                toggleBackgroundType(false);
            } catch (error) {
                console.error(error);
            }
        }
    } catch (error) {
        console.error(error);
    }
});

document.getElementById("randomImageTrigger").addEventListener("click", applyRandomImage);

// Wallpaper Blur Functionality
const blurToggleButton = document.getElementById("wallpaperBlurToggle");
const blurToggleText = document.getElementById("blurToggleText");

// Load saved blur state from localStorage
function loadBlurState() {
    const isBlurred = localStorage.getItem("wallpaperBlurred") === "true";
    if (isBlurred) {
        document.body.classList.add("wallpaper-blurred");
        document.documentElement.classList.add("wallpaper-blurred-preload");
        blurToggleButton.classList.add("active");
    }
    updateBlurButtonText();
}

// Save blur state to localStorage
function saveBlurState(isBlurred) {
    localStorage.setItem("wallpaperBlurred", isBlurred);
}

// Update blur button text based on current state
function updateBlurButtonText() {
    const isBlurred = document.body.classList.contains("wallpaper-blurred");
    if (blurToggleText) {
        blurToggleText.textContent = isBlurred
            ? (translations[currentLanguage]?.blurOn || translations["en"]?.blurOn || "Blur On")
            : (translations[currentLanguage]?.blurOff || translations["en"]?.blurOff || "Blur Off");
    }
}

// Toggle blur effect
function toggleWallpaperBlur() {
    const isBlurred = document.body.classList.toggle("wallpaper-blurred");
    document.documentElement.classList.toggle("wallpaper-blurred-preload", isBlurred);
    blurToggleButton.classList.toggle("active", isBlurred);
    saveBlurState(isBlurred);
    updateBlurButtonText();
}

// Add event listener to blur toggle button
if (blurToggleButton) {
    blurToggleButton.addEventListener("click", toggleWallpaperBlur);
}

// ------------------------ Blur Strength Slider -------------------------
const blurStrengthBar = document.querySelector(".blurStrengthBar");
const blurStrengthSlider = document.getElementById("blurStrengthSlider");
const blurStrengthLevel = document.getElementById("blurStrengthLevel");

// Set blur strength slider position and update CSS variable
function setBlurStrength(percentage) {
    const posPercent = Math.min(100, Math.max(5, percentage));
    blurStrengthSlider.style.width = `${posPercent}%`;
    const blurValue = Math.round((posPercent / 100) * 30); // 0-30px range
    blurStrengthLevel.textContent = `${blurValue}px`;
    
    // Apply blur to the wallpaper
    document.body.style.setProperty("--wallpaper-blur", `${blurValue}px`);
    localStorage.setItem("wallpaperBlurStrength", blurValue);
}

// Handle drag or click interaction on blur strength bar
function handleBlurStrengthDrag(e) {
    const clientX = e.type.startsWith("touch") ? e.touches[0].clientX : e.clientX;
    const rect = blurStrengthBar.getBoundingClientRect();
    let newPos = isRTL
        ? rect.right - clientX
        : clientX - rect.left;
    newPos = Math.max(0, Math.min(rect.width, newPos));
    const percentage = +((newPos / rect.width) * 100).toFixed(2);
    setBlurStrength(percentage);
}

// Start listening for drag events
function startBlurStrengthDrag() {
    const onMove = e => handleBlurStrengthDrag(e);
    const onEnd = () => {
        ["mousemove", "touchmove"].forEach(evt => document.removeEventListener(evt, onMove));
        ["mouseup", "touchend"].forEach(evt => document.removeEventListener(evt, onEnd));
    };

    ["mousemove", "touchmove"].forEach(evt => document.addEventListener(evt, onMove));
    ["mouseup", "touchend"].forEach(evt => document.addEventListener(evt, onEnd));
}

// Click or touch on bar: move slider and enable drag
if (blurStrengthBar) {
    // Temporarily disable blur when adjusting strength
    const disableBlurWhileDragging = (e) => {
        e.preventDefault();
        if (localStorage.getItem("wallpaperBlurred") === "true") {
            document.body.classList.add("blur-temp-disabled");
            document.documentElement.classList.remove("wallpaper-blurred-preload");
        }
        handleBlurStrengthDrag(e);
        startBlurStrengthDrag();
        
        // Re-enable blur after dragging ends
        const reenableBlur = () => {
            document.body.classList.remove("blur-temp-disabled");
            if (localStorage.getItem("wallpaperBlurred") === "true") {
                document.documentElement.classList.add("wallpaper-blurred-preload");
            }
            document.removeEventListener("mouseup", reenableBlur);
            document.removeEventListener("touchend", reenableBlur);
        };
        document.addEventListener("mouseup", reenableBlur);
        document.addEventListener("touchend", reenableBlur);
    };
    
    ["mousedown", "touchstart"].forEach(evt => {
        blurStrengthBar.addEventListener(evt, disableBlurWhileDragging, { passive: false });
    });

    // Initialize with saved blur strength value or default to 15px (50%)
    const savedBlurStrength = localStorage.getItem("wallpaperBlurStrength") || 15;
    const defaultPercentage = (savedBlurStrength / 30) * 100;
    setBlurStrength(defaultPercentage);
}

// ------------------------ Wallpaper Brightness Slider -------------------------
const brightnessBar = document.querySelector(".brightnessBar");
const brightnessSlider = document.getElementById("brightnessSlider");
const brightnessLevel = document.getElementById("brightnessLevel");

// Set brightness slider position and update CSS variable
function setBrightness(percentage) {
    const posPercent = Math.min(100, Math.max(30, percentage));
    brightnessSlider.style.width = `${posPercent}%`;
    brightnessLevel.textContent = `${Math.round(posPercent)}%`;
    
    // Apply brightness to the wallpaper
    document.body.style.setProperty("--wallpaper-brightness", `${posPercent}%`);
    localStorage.setItem("wallpaperBrightness", posPercent);
}

// Handle drag or click interaction on brightness bar
function handleBrightnessDrag(e) {
    const clientX = e.type.startsWith("touch") ? e.touches[0].clientX : e.clientX;
    const rect = brightnessBar.getBoundingClientRect();
    let newPos = isRTL
        ? rect.right - clientX
        : clientX - rect.left;
    newPos = Math.max(0, Math.min(rect.width, newPos));
    const percentage = +((newPos / rect.width) * 100).toFixed(2);
    setBrightness(percentage);
}

// Start listening for drag events
function startBrightnessDrag() {
    const onMove = e => handleBrightnessDrag(e);
    const onEnd = () => {
        ["mousemove", "touchmove"].forEach(evt => document.removeEventListener(evt, onMove));
        ["mouseup", "touchend"].forEach(evt => document.removeEventListener(evt, onEnd));
    };

    ["mousemove", "touchmove"].forEach(evt => document.addEventListener(evt, onMove));
    ["mouseup", "touchend"].forEach(evt => document.addEventListener(evt, onEnd));
}

// Click or touch on bar: move slider and enable drag
if (brightnessBar) {
    // Temporarily disable blur when adjusting brightness
    const disableBlurWhileDragging = (e) => {
        e.preventDefault();
        if (localStorage.getItem("wallpaperBlurred") === "true") {
            document.body.classList.add("blur-temp-disabled");
            document.documentElement.classList.remove("wallpaper-blurred-preload");
        }
        handleBrightnessDrag(e);
        startBrightnessDrag();
        
        // Re-enable blur after dragging ends
        const reenableBlur = () => {
            document.body.classList.remove("blur-temp-disabled");
            if (localStorage.getItem("wallpaperBlurred") === "true") {
                document.documentElement.classList.add("wallpaper-blurred-preload");
            }
            document.removeEventListener("mouseup", reenableBlur);
            document.removeEventListener("touchend", reenableBlur);
        };
        document.addEventListener("mouseup", reenableBlur);
        document.addEventListener("touchend", reenableBlur);
    };
    
    ["mousedown", "touchstart"].forEach(evt => {
        brightnessBar.addEventListener(evt, disableBlurWhileDragging, { passive: false });
    });

    // Initialize with saved brightness value or default to 100%
    const savedBrightness = localStorage.getItem("wallpaperBrightness") || 100;
    setBrightness(Number(savedBrightness));
}
// ------------------------ End of BG Image --------------------------

// Start image check on page load
checkAndUpdateImage();
