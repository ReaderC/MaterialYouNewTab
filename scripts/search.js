/*
 * Material You New Tab
 * Copyright (c) 2024-2026 Prem, 2023-2025 XengShi
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 * You should have received a copy of the GNU General Public License along with this program.
 * If not, see <https://www.gnu.org/licenses/>.
 */

const searchbar = document.getElementById("searchbar");
const searchInput = document.getElementById("searchQ");

const languageCode = (localStorage.getItem("selectedLanguage") || "en").slice(0, 2);
const searchQueryURLs = {
    engine1: "https://www.google.com/search?q=",
    engine2: "https://duckduckgo.com/?q=",
    engine3: "https://bing.com/?q=",
    engine4: "https://search.brave.com/search?q=",
    engine5: "https://www.youtube.com/results?search_query=",
    engine6: "https://www.google.com/search?tbm=isch&q=",
    engine7: "https://www.reddit.com/search/?q=",
    engine8: `https://${languageCode}.wikipedia.org/wiki/Special:Search?search=`,
    engine9: "https://www.quora.com/search?q="
};

// Showing border or outline when you click on the searchbar
searchbar.addEventListener("click", function (event) {
    event.stopPropagation();
    searchbar.classList.add("active");

    if (!event.target.closest(".dropdown-btn")) {
        searchInput.focus();
    }
});

document.addEventListener("click", function (event) {
    // Check if the clicked element is not the searchbar
    if (!searchbar.contains(event.target)) {
        searchbar.classList.remove("active");
    }
});

// Search mode function
const searchWith = document.getElementById("searchWithHint");
const searchEngines = document.querySelectorAll(".searchEnginesContainer .search-engine");
const searchEnginesContainer = document.querySelector(".searchEnginesContainer");
let activeSearchMode = localStorage.getItem("activeSearchMode") || "search-with";

searchWith.addEventListener("click", function (event) {
    activeSearchMode = (activeSearchMode === "search-with") ? "search-on" : "search-with";
    searchEnginesContainer.classList.toggle("show");
    toggleSearchEngines(activeSearchMode);

    event.stopPropagation();
    searchInput.focus();
    searchbar.classList.add("active");

    setTimeout(() => {
        searchEnginesContainer.classList.remove("show");
    }, 300);
});

function toggleSearchEngines(category) {
    const defaultItems = {
        "search-with": "engine0",
        "search-on": "engine5",
    };
    const checkeditem = localStorage.getItem(`selectedSearchEngine-${category}`) || defaultItems[category];
    const searchModeName = category === "search-with" ? "searchWithHint" : "searchOnHint";
    searchWith.innerText = translations[currentLanguage]?.[searchModeName] || translations["en"][searchModeName];

    searchEngines.forEach(engine => {
        const engineCategory = engine.getAttribute("data-category");
        const engineValue = engine.querySelector('input[type="radio"]').value;

        if (engineCategory === category) {
            // Check if this engine should be hidden based on settings
            const settingKey = getEngineSettingKey(engineValue);
            const showEngine = localStorage.getItem(settingKey);
            const shouldShow = showEngine !== "false";
            engine.style.display = shouldShow ? "flex" : "none";
        } else {
            engine.style.display = "none";
        }

        if (engine.lastElementChild.value === checkeditem) {
            const radioBtn = engine.querySelector('input[type="radio"]');
            radioBtn.checked = true;
            radioBtn.dispatchEvent(new Event("change"));
        }
    });
}

// Get the setting key for an engine value
function getEngineSettingKey(engineValue) {
    const mapping = {
        "engine1": "showGoogleEngine",
        "engine2": "showDuckEngine",
        "engine3": "showBingEngine",
        "engine4": "showBraveEngine",
        "engine5": "showYoutubeEngine",
        "engine6": "showImagesEngine",
        "engine7": "showRedditEngine",
        "engine8": "showWikipediaEngine",
        "engine9": "showQuoraEngine"
    };
    return mapping[engineValue] || null;
}

// Search function
const dropdown = document.querySelector(".dropdown-content");

dropdown.addEventListener("click", (event) => {
    if (dropdown.classList.contains("show")) {
        event.stopPropagation();
        dropdown.classList.remove("show");
        searchInput.focus();
    }
});

document.addEventListener("click", (event) => {
    if (dropdown.classList.contains("show")) {
        event.stopPropagation();
        dropdown.classList.remove("show");
    }
});


document.querySelector(".dropdown-btn").addEventListener("click", function () {
    const resultBox = document.getElementById("resultBox");
    if (resultBox.classList.toString().includes("show")) return;

    // Clear selected state and reset index when dropdown opens
    dropdownItems.forEach(item => item.classList.remove("selected"));
    selectedIndex = -1;

    dropdown.classList.toggle("show");

});

const enterBTN = document.getElementById("enterBtn");
const searchEngineRadio = document.getElementsByName("search-engine");
const searchDropdowns = document.querySelectorAll('[id$="-dropdown"]:not(*[data-default])');
const defaultEngine = document.querySelector('#default-dropdown-item div[id$="-dropdown"]');

const sortDropdown = () => {
    // Change the elements to the array
    const elements = Array.from(searchDropdowns);

    // Sort the dropdown
    const sortedDropdowns = elements.sort((a, b) => {
        const engineA = parseInt(a.getAttribute("data-engine"), 10);
        const engineB = parseInt(b.getAttribute("data-engine"), 10);

        return engineA - engineB;
    })

    // get the parent
    const parent = sortedDropdowns[0]?.parentNode;

    // Append the items if parent exists.
    if (parent) {
        sortedDropdowns.forEach(item => parent.appendChild(item));
    }
}

// This will add event listener for click in the search bar
searchDropdowns.forEach(element => {
    element.addEventListener("click", () => {
        const engine = element.getAttribute("data-engine");
        const radioButton = document.querySelector(`input[type="radio"][value="engine${engine}"]`);
        const selector = `*[data-engine-name=${element.getAttribute("data-engine-name")}]`;

        radioButton.checked = true;
        updateAiModeIconVisibility();

        // Swap the dropdown and sort them
        swapDropdown(selector);
        sortDropdown()

        localStorage.setItem(`selectedSearchEngine-${radioButton.parentElement.dataset.category}`, radioButton.value);
        localStorage.setItem(`activeSearchMode`, radioButton.parentElement.dataset.category);
    });
});

// Make entire search-engine div clickable
document.querySelectorAll(".search-engine").forEach((engineDiv) => {
    engineDiv.addEventListener("click", (event) => {
        event.stopPropagation();
        const radioButton = engineDiv.querySelector('input[type="radio"]');

        radioButton.checked = true;
        updateAiModeIconVisibility();

        const radioButtonValue = radioButton.value.charAt(radioButton.value.length - 1);

        const selector = `[data-engine="${radioButtonValue}"]`;

        // Swap the dropdown
        swapDropdown(selector);
        sortDropdown();

        localStorage.setItem(`selectedSearchEngine-${radioButton.parentElement.dataset.category}`, radioButton.value);
        localStorage.setItem(`activeSearchMode`, radioButton.parentElement.dataset.category);

        searchInput.focus();
        searchbar.classList.add("active");
    });
});

/**
 * Swap attributes and contents between the default engine and a selected element.
 * @param {HTMLElement} defaultEngine - The current default engine element.
 * @param {HTMLElement} selectedElement - The clicked or selected element.
 */
function swapDropdown(selectedElement) {
    // Swap innerHTML
    const element = document.querySelector(selectedElement);
    const tempHTML = defaultEngine.innerHTML;
    defaultEngine.innerHTML = element.innerHTML;
    element.innerHTML = tempHTML;

    // Swap attributes
    ["data-engine", "data-engine-name", "id"].forEach(attr => {
        const tempAttr = defaultEngine.getAttribute(attr);
        defaultEngine.setAttribute(attr, element.getAttribute(attr));
        element.setAttribute(attr, tempAttr);
    });
}

// Validates strict URLs so they bypass the search engine
function getValidUrl(text) {
    if (!text || text.includes(" ")) return null;

    const lowerText = text.toLowerCase();
    let candidate = null;

    if (lowerText.startsWith("http://") || lowerText.startsWith("https://")) {
        candidate = text;
    } else if (lowerText.startsWith("www.")) {
        candidate = "https://" + text;
    } else {
        return null;
    }

    try {
        const parsed = new URL(candidate);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
            return null;
        }
        return parsed.href;
    } catch (error) {
        return null;
    }
}

// Function to perform search
function performSearch(query) {
    const selectedOption = document.querySelector('input[name="search-engine"]:checked').value;
    const searchTerm = (query || searchInput.value).trim();

    if (searchTerm !== "") {
        const directUrl = getValidUrl(searchTerm);
        if (directUrl) {
            window.location.href = directUrl;
            return;
        }

        if (selectedOption === "engine0") {
            try {
                if (isFirefox) {
                    browser.search.query({ text: searchTerm });
                } else {
                    chrome.search.query({ text: searchTerm });
                }
            } catch (error) {
                // Fallback to Google if an error occurs
                var fallbackUrl = searchQueryURLs.engine1 + encodeURIComponent(searchTerm);
                window.location.href = fallbackUrl;
            }
        } else {
            var searchUrl = searchQueryURLs[selectedOption] + encodeURIComponent(searchTerm);
            window.location.href = searchUrl;
        }
    }
}

// Event listeners
enterBTN.addEventListener("click", () => performSearch());
// Enter key handling is managed in the search suggestions keydown listener

// Function to perform Google AI Mode search
function performAISearch() {
    const searchTerm = searchInput.value.trim();
    if (searchTerm !== "") {
        window.location.href = "https://www.google.com/ai?q=" + encodeURIComponent(searchTerm);
    } else {
        window.location.href = "https://www.google.com/ai";
    }
}

// AI Mode Button setup
const aiModeIcon = document.getElementById("aiModeIcon");
const aiModeIconCheckbox = document.getElementById("aiModeIconCheckbox");

if (aiModeIcon) {
    aiModeIcon.addEventListener("click", (event) => {
        event.stopPropagation();
        performAISearch();
    });
    aiModeIcon.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            event.stopPropagation();
            performAISearch();
        }
    });
}

// AI Mode Icon visibility control
function isGoogleSelected() {
    const selectedRadio = document.querySelector('input[name="search-engine"]:checked');
    if (!selectedRadio) return false;
    const value = selectedRadio.value;
    return value === "engine1";
}

function updateAiModeIconVisibility() {
    const savedAiModeState = localStorage.getItem("aiModeIconVisible");
    const isUserAllowed = savedAiModeState !== null ? savedAiModeState === "true" : true;
    const isGoogle = isGoogleSelected();
    const shouldShow = isUserAllowed && isGoogle;

    if (aiModeIcon) {
        aiModeIcon.classList.toggle("hidden", !shouldShow);
        aiModeIcon.style.display = "";

        if (!shouldShow) {
            aiModeIcon.setAttribute("tabindex", "-1");
        } else {
            aiModeIcon.removeAttribute("tabindex");
        }
    }
}

const savedAiModeState = localStorage.getItem("aiModeIconVisible");
let isAiModeIconVisible = savedAiModeState !== null ? savedAiModeState === "true" : true;

if (aiModeIconCheckbox) {
    aiModeIconCheckbox.checked = !isAiModeIconVisible; // Checked hides the AI mode icon
    aiModeIconCheckbox.addEventListener("change", () => {
        const isChecked = aiModeIconCheckbox.checked;
        localStorage.setItem("aiModeIconVisible", (!isChecked).toString());
        updateAiModeIconVisibility();
    });
}

document.querySelectorAll('input[name="search-engine"]').forEach(radio => {
    radio.addEventListener("change", updateAiModeIconVisibility);
});

// Set selected search engine from local storage
const storedSearchEngine = localStorage.getItem(`selectedSearchEngine-${activeSearchMode}`);

toggleSearchEngines(activeSearchMode);

if (storedSearchEngine) {
    // Find Serial Number - SN with the help of charAt.
    const storedSearchEngineSN = storedSearchEngine.charAt(storedSearchEngine.length - 1);
    const defaultDropdownSN = document.querySelector("*[data-default]").getAttribute("data-engine");

    // check if the default selected search engine is same as the stored one.
    if (storedSearchEngineSN !== defaultDropdownSN) {
        // The following line will find out the appropriate dropdown for the selected search engine.
        const selector = `*[data-engine="${storedSearchEngineSN}"]`;

        swapDropdown(selector);
        sortDropdown();
    }

    const selectedRadioButton = document.querySelector(`input[name="search-engine"][value="${storedSearchEngine}"]`);
    if (selectedRadioButton) {
        selectedRadioButton.checked = true;
    }
}
updateAiModeIconVisibility();

const dropdownItems = document.querySelectorAll(".dropdown-item:not(*[data-default])");
let selectedIndex = -1;

// Function to update the selected item
function updateSelection() {
    // let hasSelected = [];
    dropdownItems.forEach((item, index) => {

        item.addEventListener("mouseenter", () => {
            item.classList.add("selected");
        })
        item.addEventListener("mouseleave", () => {
            item.classList.remove("selected");
        })

        if (index === selectedIndex) {
            item.focus()
            item.classList.add("selected");
        } else {
            item.focus()
            item.classList.remove("selected");
        }
    });
}

// Event listener for keydown events to navigate up/down
document.querySelector(".dropdown").addEventListener("keydown", function (event) {
    if (dropdown.classList.contains("show")) {
        if (event.key === "ArrowDown") {
            event.preventDefault();  // Prevent the page from scrolling
            selectedIndex = (selectedIndex + 1) % dropdownItems.length; // Move down, loop around

            // Scroll the newly selected item into view
            const activeElement = dropdownItems[selectedIndex];
            activeElement.scrollIntoView({ behavior: "smooth", block: "nearest" });
        } else if (event.key === "ArrowUp") {
            event.preventDefault();  // Prevent the page from scrolling
            selectedIndex = (selectedIndex - 1 + dropdownItems.length) % dropdownItems.length; // Move up, loop around

            // Scroll the newly selected item into view
            const activeElement = dropdownItems[selectedIndex];
            activeElement.scrollIntoView({ behavior: "smooth", block: "nearest" });
        } else if (event.key === "Enter") {
            const selectedItem = document.querySelector(".dropdown-content .selected");
            if (!selectedItem) return;

            const engine = selectedItem.getAttribute("data-engine");
            const radioButton = document.querySelector(`input[type="radio"][value="engine${engine}"]`);
            radioButton.checked = true;

            // Swap the dropdown and sort them
            swapDropdown(`*[data-engine="${engine}"]`);
            sortDropdown();

            localStorage.setItem("selectedSearchEngine", radioButton.value);

            // Close the dropdown after selection
            dropdown.classList.remove("show");
            searchInput.focus();
        }
        updateSelection();
    }
});

// Initial setup for highlighting
updateSelection();

// Event listener for search engine radio buttons
searchEngineRadio.forEach((radio) => {
    radio.addEventListener("change", () => {
        const selectedOption = document.querySelector('input[name="search-engine"]:checked');
        localStorage.setItem(`selectedSearchEngine-${selectedOption.parentElement.dataset.category}`, selectedOption.value);
        localStorage.setItem(`activeSearchMode`, selectedOption.parentElement.dataset.category);
    });
});

/* ------ Event Listeners for Searchbar dropdown ------ */
const searchIconContainer = document.querySelectorAll(".searchIcon");

const showEngineContainer = () => {
    searchIconContainer[1].style.display = "none";
    searchIconContainer[0].style.display = "block";
    document.getElementById("search-with-container").style.visibility = "visible";
}

const hideEngineContainer = () => {
    searchIconContainer[0].style.display = "none";
    searchIconContainer[1].style.display = "block";
    document.getElementById("search-with-container").style.visibility = "hidden";
}

const initShortCutSwitch = (element) => {
    if (element.checked) {
        hideEngineContainer();
        localStorage.setItem("showShortcutSwitch", true)
    } else {
        showEngineContainer();
        localStorage.setItem("showShortcutSwitch", false)
    }
}

// Hiding Search Icon And Search With Options for Search switch shortcut
const hideSearchWith = document.getElementById("shortcut_switchcheckbox");
hideSearchWith.addEventListener("change", (e) => {
    initShortCutSwitch(e.target);

    // Fetch active search mode from storage
    let activeSearchMode = localStorage.getItem("activeSearchMode") || "search-with";
    toggleSearchEngines(activeSearchMode);

    // Get the selected search engine from localStorage
    const storedSearchEngine = localStorage.getItem(`selectedSearchEngine-${activeSearchMode}`);

    // Find the corresponding radio button
    const selectedRadioButton = document.querySelector(`input[name="search-engine"][value="${storedSearchEngine}"]`);
    selectedRadioButton.checked = true;

    // Ensure UI is updated properly
    const storedSearchEngineSN = storedSearchEngine.charAt(storedSearchEngine.length - 1);
    const selector = `*[data-engine="${storedSearchEngineSN}"]`;

    swapDropdown(selector);
    sortDropdown();
});

// Intialize shortcut switch
if (localStorage.getItem("showShortcutSwitch")) {
    const isShortCutSwitchEnabled = localStorage.getItem("showShortcutSwitch").toString() === "true";
    document.getElementById("shortcut_switchcheckbox").checked = isShortCutSwitchEnabled;

    if (isShortCutSwitchEnabled) {
        hideEngineContainer();
    } else if (!isShortCutSwitchEnabled) {
        showEngineContainer()
    }
} else {
    localStorage.setItem("showShortcutSwitch", false);
}

initShortCutSwitch(hideSearchWith);

// Swipe/Scroll to change search engines
let engineSwipeStartY = 0;
let engineSwipeEndY = 0;
let isEngineSwiping = false;
let isEngineSwitching = false;
let engineSwitchTimeout = null;
let currentSearchEngineIndex = 0;
const dropdownBtn = document.querySelector('.dropdown-btn');

// Get all search engines from both modes combined
function getAllEngines() {
    return Array.from(searchEngines);
}

// Get current selected engine index from all engines
function getCurrentSearchEngineIndex() {
    const allEngines = getAllEngines();
    const selectedOption = document.querySelector('input[name="search-engine"]:checked');
    return allEngines.findIndex(engine =>
        engine.querySelector('input[type="radio"]').value === selectedOption.value
    );
}

// Switch to next or previous engine
function switchEngine(direction) {
    if (isEngineSwitching) return;

    const allEngines = getAllEngines();
    if (allEngines.length <= 1) return;

    currentSearchEngineIndex = getCurrentSearchEngineIndex();
    let newIndex;

    if (direction === 'next') {
        newIndex = (currentSearchEngineIndex + 1) % allEngines.length;
    } else {
        newIndex = (currentSearchEngineIndex - 1 + allEngines.length) % allEngines.length;
    }

    const newEngine = allEngines[newIndex];
    const radioButton = newEngine.querySelector('input[type="radio"]');

    // Store direction for CSS animation
    searchbar.setAttribute('data-switch-direction', direction);

    // Add transition class to searchbar
    searchbar.classList.add('engine-switching');

    // Delay the actual swap until fade-out completes (45% of 400ms = 180ms)
    setTimeout(() => {
        radioButton.checked = true;

        const radioButtonValue = radioButton.value.charAt(radioButton.value.length - 1);
        const selector = `[data-engine="${radioButtonValue}"]`;

        swapDropdown(selector);
        sortDropdown();

        localStorage.setItem(`selectedSearchEngine-${radioButton.parentElement.dataset.category}`, radioButton.value);
        localStorage.setItem(`activeSearchMode`, radioButton.parentElement.dataset.category);

        // Update the search mode hint text
        const newCategory = radioButton.parentElement.dataset.category;
        toggleSearchEngines(newCategory);
    }, 180);

    // Remove transition class after animation
    setTimeout(() => {
        searchbar.classList.remove('engine-switching');
        searchbar.removeAttribute('data-switch-direction');
    }, 400);

    // Prevent rapid scrolling
    isEngineSwitching = true;
    clearTimeout(engineSwitchTimeout);
    engineSwitchTimeout = setTimeout(() => {
        isEngineSwitching = false;
    }, 400);
}

// Touch event handlers for swipe
dropdownBtn?.addEventListener('touchstart', (e) => {
    if (!hideSearchWith.checked || dropdown.classList.contains("show")) return;
    e.stopPropagation();
    engineSwipeStartY = e.changedTouches[0].screenY;
    isEngineSwiping = false;
}, { passive: true });

dropdownBtn?.addEventListener('touchmove', (e) => {
    if (!hideSearchWith.checked || dropdown.classList.contains("show")) return;
    e.preventDefault();
    isEngineSwiping = true;
}, { passive: false });

dropdownBtn?.addEventListener('touchend', (e) => {
    if (!hideSearchWith.checked || dropdown.classList.contains("show")) return;
    e.stopPropagation();
    engineSwipeEndY = e.changedTouches[0].screenY;

    const swipeDistance = engineSwipeStartY - engineSwipeEndY;
    const swipeThreshold = 50; // Minimum distance for swipe
    if (isEngineSwiping && Math.abs(swipeDistance) >= swipeThreshold) {
        switchEngine(swipeDistance > 0 ? 'next' : 'prev');
    }
}, { passive: true });

// Mouse wheel event handler for scroll
dropdownBtn?.addEventListener('wheel', (e) => {
    if (!hideSearchWith.checked || dropdown.classList.contains("show")) return;
    e.preventDefault();
    e.stopPropagation();
    switchEngine(e.deltaY > 0 ? 'next' : 'prev'); // Scroll down = next, Scroll up = previous
}, { passive: false });

document.addEventListener("keydown", function (event) {
    // Prevent shortcut if modal, menu, or bookmarks sidebar is open
    const modalContainer = document.getElementById("prompt-modal-container");
    if (
        modalContainer?.style.display === "flex" ||
        menuBar.style.display !== "none" ||
        bookmarkSidebar.classList.contains("open")
    ) {
        return;
    }

    if (event.key === "/" && event.target.tagName !== "INPUT" && event.target.tagName !== "TEXTAREA" && event.target.isContentEditable !== true) {
        event.preventDefault();
        searchInput.focus();
        searchbar.classList.add("active");
    }
});

/* ---------- Image Search by SauceNAO ---------- */
const imageSearchIcon = document.getElementById("imageSearchIcon");
const imageSearchInput = document.getElementById("imageSearchInput");

if (imageSearchIcon && imageSearchInput) {
    // Click on image search icon to trigger file input
    imageSearchIcon.addEventListener("click", () => {
        imageSearchInput.click();
    });

    // Handle file selection
    imageSearchInput.addEventListener("change", async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        // Check if it's an image file
        if (!file.type.startsWith("image/")) {
            alert("Please select an image file.");
            return;
        }

        // Show loading state
        imageSearchIcon.style.opacity = "0.5";
        imageSearchIcon.style.pointerEvents = "none";

        try {
            // Convert image to base64
            const base64Image = await fileToBase64(file);

            // Submit to SauceNAO
            await searchOnSauceNAO(base64Image, file.name);
        } catch (error) {
            console.error("Image search error:", error);
            alert("Failed to search image. Please try again.");
        } finally {
            // Reset loading state
            imageSearchIcon.style.opacity = "1";
            imageSearchIcon.style.pointerEvents = "auto";
            // Clear input so same file can be selected again
            imageSearchInput.value = "";
        }
    });
}

// Convert file to base64
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// Search on SauceNAO using their form submission
async function searchOnSauceNAO(base64Image, fileName) {
    // SauceNAO uses a form-based upload, we'll create a form and submit it
    // The database parameter (db=999) means all databases
    // Hideframe=1 hides the frame around results
    
    // Create a form with the image data
    const form = document.createElement("form");
    form.method = "POST";
    form.action = "https://saucenao.com/search.php";
    form.target = "_blank"; // Open in new tab
    form.enctype = "multipart/form-data";
    form.style.display = "none";

    // Add database parameter (999 = all databases)
    const dbParam = document.createElement("input");
    dbParam.type = "hidden";
    dbParam.name = "db";
    dbParam.value = "999";
    form.appendChild(dbParam);

    // Add hide parameter
    const hideParam = document.createElement("input");
    hideParam.type = "hidden";
    hideParam.name = "hide";
    hideParam.value = "1";
    form.appendChild(hideParam);

    // Add the image file
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.name = "file";
    
    // Convert base64 to blob for file input
    const response = await fetch(base64Image);
    const blob = await response.blob();
    const file = new File([blob], fileName, { type: blob.type });
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(file);
    fileInput.files = dataTransfer.files;
    
    form.appendChild(fileInput);

    // Add form to document and submit
    document.body.appendChild(form);
    form.submit();
    
    // Clean up
    document.body.removeChild(form);
}

/* ------ Hide/Show Search Engines and Image Search ------ */

// Migrate old settings to new format
function migrateEngineSettings() {
    const oldKeys = [
        { oldKey: "hideGoogleEngine", newKey: "showGoogleEngine" },
        { oldKey: "hideDuckEngine", newKey: "showDuckEngine" },
        { oldKey: "hideBingEngine", newKey: "showBingEngine" },
        { oldKey: "hideBraveEngine", newKey: "showBraveEngine" },
        { oldKey: "hideYoutubeEngine", newKey: "showYoutubeEngine" },
        { oldKey: "hideImagesEngine", newKey: "showImagesEngine" },
        { oldKey: "hideRedditEngine", newKey: "showRedditEngine" },
        { oldKey: "hideWikipediaEngine", newKey: "showWikipediaEngine" },
        { oldKey: "hideQuoraEngine", newKey: "showQuoraEngine" }
    ];

    oldKeys.forEach(({ oldKey, newKey }) => {
        const oldValue = localStorage.getItem(oldKey);
        if (oldValue !== null) {
            // Migrate: old "true" means hide, so new "false" = hide
            const newValue = oldValue === "false" ? "true" : "false";
            localStorage.setItem(newKey, newValue);
            localStorage.removeItem(oldKey);
        }
    });
}

function initSearchEngineVisibility() {
    // Migrate old settings if any
    migrateEngineSettings();

    const imageSearchIcon = document.getElementById("imageSearchIcon");
    const imageSearchCheckbox = document.getElementById("imageSearchCheckbox");

    // Collapsible search engines section
    const searchEnginesHeader = document.getElementById("searchEnginesHeader");
    const searchEnginesContent = document.getElementById("searchEnginesContent");
    const searchEnginesContainer = searchEnginesHeader?.closest(".sectionInnerCollapsible");

    if (searchEnginesHeader && searchEnginesContainer) {
        searchEnginesHeader.addEventListener("click", () => {
            searchEnginesContainer.classList.toggle("expanded");
        });
    }

    // Image Search toggle
    if (imageSearchIcon && imageSearchCheckbox) {
        const storedImageSearch = localStorage.getItem("showImageSearch");
        if (storedImageSearch === "false") {
            imageSearchIcon.style.display = "none";
            imageSearchCheckbox.checked = false;
        } else {
            imageSearchIcon.style.display = "flex";
            imageSearchCheckbox.checked = true;
            localStorage.setItem("showImageSearch", "true");
        }

        imageSearchCheckbox.addEventListener("change", (e) => {
            if (e.target.checked) {
                imageSearchIcon.style.display = "flex";
                localStorage.setItem("showImageSearch", "true");
            } else {
                imageSearchIcon.style.display = "none";
                localStorage.setItem("showImageSearch", "false");
            }
        });
    }

    // All search engines toggles - using "show" semantics
    const engineConfigs = [
        { id: "hideGoogleEngineCheckbox", key: "showGoogleEngine", value: "engine1" },
        { id: "hideDuckEngineCheckbox", key: "showDuckEngine", value: "engine2" },
        { id: "hideBingEngineCheckbox", key: "showBingEngine", value: "engine3" },
        { id: "hideBraveEngineCheckbox", key: "showBraveEngine", value: "engine4" },
        { id: "hideYoutubeEngineCheckbox", key: "showYoutubeEngine", value: "engine5" },
        { id: "hideImagesEngineCheckbox", key: "showImagesEngine", value: "engine6" },
        { id: "hideRedditEngineCheckbox", key: "showRedditEngine", value: "engine7" },
        { id: "hideWikipediaEngineCheckbox", key: "showWikipediaEngine", value: "engine8" },
        { id: "hideQuoraEngineCheckbox", key: "showQuoraEngine", value: "engine9" }
    ];

    engineConfigs.forEach(config => {
        const checkbox = document.getElementById(config.id);
        if (checkbox) {
            const storedValue = localStorage.getItem(config.key);
            const shouldShow = storedValue !== "false";
            checkbox.checked = shouldShow;

            checkbox.addEventListener("change", (e) => {
                localStorage.setItem(config.key, e.target.checked);
                // Re-toggle search engines to apply the visibility change
                const currentMode = localStorage.getItem("activeSearchMode") || "search-with";
                toggleSearchEngines(currentMode);
            });
        }
    });
}

// Initialize on load
document.addEventListener("DOMContentLoaded", initSearchEngineVisibility);
