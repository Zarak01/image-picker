
/* ==================== ELEMENTS ==================== */

const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const imageGallery = document.getElementById("image-gallery");
const statusMessage = document.getElementById("status");
const loadingSpinner = document.getElementById("loading-spinner");
const loadMoreButton = document.getElementById("load-more");

const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightbox-image");
const lightboxCaption = document.getElementById("lightbox-caption");
const closeLightboxButton = document.getElementById("close-lightbox");
const lightboxSource = document.getElementById("lightbox-source");

/* ==================== CONFIGURATION ==================== */
const imagesPerPage = 12;

const homepageCategories = [
  "nature", "food", "technology",
  "architecture", "fashion", "wildlife",
  "travel", "art", "animals", "sports"
];

/* ==================== STATE ==================== */

let currentQuery = "";
let currentPage = 1;
let totalPages = 0;
let currentMode = "home";
let isLoading = false;
let requestId = 0;
let seenImages = new Set();

/* ==================== HELPERS ==================== */

function randomNumber(max) {
  return Math.floor(Math.random() * max);
}

function setLoading(loading) {
  isLoading = loading;
  loadingSpinner.hidden = !loading;
  loadMoreButton.disabled = loading;
}

function formatNumber(number) {
  return Number(number).toLocaleString("en-US");
}


async function apiRequest(path, params = {}) {
  const url = new URL("/api/unsplash", window.location.origin);

  url.searchParams.set(
    "type",
    path.includes("random") ? "random" : "search"
  );

  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  return response.json();
}


function fetchImages(query, page = 1) {
  return apiRequest("/search/photos", {
    query,
    page,
    per_page: imagesPerPage
  });
}

function fetchRandomImages() {
  const shuffled = [...homepageCategories].sort(
    () => Math.random() - 0.5
  );

  return apiRequest("/photos/random", {
    count: imagesPerPage,
    query: shuffled.slice(0, 3).join(",")
  });
}

/* ==================== GALLERY ==================== */

function displayImages(images, append = false) {
  if (!append) {
    imageGallery.innerHTML = "";
    seenImages.clear();
  }

  let added = 0;

  images.forEach((image) => {
    if (seenImages.has(image.id)) return;

    seenImages.add(image.id);
    added++;

    const imageCard = document.createElement("div");
    imageCard.className = "image-card";

    const imageButton = document.createElement("button");
    imageButton.type = "button";
    imageButton.className = "image-preview-button";

    imageButton.setAttribute(
      "aria-label",
      `Preview ${image.alt_description || "photograph"}`
    );

    const img = document.createElement("img");
    img.src = image.urls.small;
    img.alt = image.alt_description || "Unsplash photograph";
    img.loading = "lazy";

    const attribution = document.createElement("p");
    attribution.className = "image-attribution";

    const photographerLink = document.createElement("a");
    const profileURL = new URL(image.user.links.html);

    profileURL.searchParams.set("utm_source", "ImagePicker");
    profileURL.searchParams.set("utm_medium", "referral");

    photographerLink.href = profileURL.toString();
    photographerLink.textContent = image.user.name;
    photographerLink.target = "_blank";
    photographerLink.rel = "noopener noreferrer";

    attribution.appendChild(photographerLink);
    imageButton.appendChild(img);
    imageCard.appendChild(imageButton);
    imageCard.appendChild(attribution);
    imageGallery.appendChild(imageCard);

    imageButton.addEventListener("click", () => {
      openLightbox(image);
    });
  });

  return added;
}

/* ==================== HOMEPAGE ==================== */

async function loadHomepageImages(append = false) {
  const thisRequest = ++requestId;

  currentMode = "home";
  setLoading(true);
  loadMoreButton.hidden = true;

  statusMessage.textContent = append
    ? "Discovering more photographs..."
    : "Discovering beautiful photographs...";

  try {
    const images = await fetchRandomImages();

    if (thisRequest !== requestId) return;

    displayImages(images, append);

    statusMessage.textContent =
      "Explore the collection or search for something specific.";

    loadMoreButton.hidden = false;

  } catch (error) {
    if (thisRequest !== requestId) return;

    console.error(error);
    statusMessage.textContent =
      "Unable to load photographs. Please try again.";

    loadMoreButton.hidden = !append &&
      imageGallery.children.length === 0;

  } finally {
    if (thisRequest === requestId) setLoading(false);
  }
}

/* ==================== SEARCH ==================== */

searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (isLoading) return;

  const query = searchInput.value.trim();

  if (!query) {
    statusMessage.textContent = "Please enter a search term.";
    return;
  }

  const thisRequest = ++requestId;

  currentMode = "search";
  currentQuery = query;
  currentPage = 1;
  totalPages = 0;

  imageGallery.innerHTML = "";
  seenImages.clear();
  loadMoreButton.hidden = true;
  setLoading(true);

  statusMessage.textContent = `Searching for "${query}"...`;

  try {
    const firstData = await fetchImages(query, 1);

    if (thisRequest !== requestId) return;

    totalPages = firstData.total_pages;

    const maxStartPage = Math.min(totalPages, 83);

    const randomPage = maxStartPage > 0
      ? randomNumber(maxStartPage) + 1
      : 1;

    const data = randomPage === 1
      ? firstData
      : await fetchImages(query, randomPage);

    if (thisRequest !== requestId) return;

    currentPage = randomPage;

    displayImages(data.results);

    if (data.results.length === 0) {
      statusMessage.textContent =
        `No images found for "${query}". Try another term.`;
      loadMoreButton.hidden = true;
    } else {
      statusMessage.textContent =
        `Showing ${formatNumber(imageGallery.children.length)} of ${formatNumber(data.total)} images for "${query}".`;

      loadMoreButton.hidden = currentPage >= totalPages ||
        currentPage >= 84;
    }

  } catch (error) {
    if (thisRequest !== requestId) return;

    console.error(error);
    statusMessage.textContent =
      "Unable to search images. Please try again.";
  } finally {
    if (thisRequest === requestId) setLoading(false);
  }
});

/* ==================== LOAD MORE ==================== */

loadMoreButton.addEventListener("click", async () => {
  if (isLoading) return;

  if (currentMode === "home") {
    await loadHomepageImages(true);
    return;
  }

  if (currentPage >= totalPages || currentPage >= 84) {
    loadMoreButton.hidden = true;
    return;
  }

  const thisRequest = ++requestId;

  setLoading(true);
  statusMessage.textContent = "Loading more images...";

  try {
    const nextPage = currentPage + 1;
    const data = await fetchImages(currentQuery, nextPage);

    if (thisRequest !== requestId) return;

    displayImages(data.results, true);
    currentPage = nextPage;

    statusMessage.textContent =
      `Showing ${formatNumber(imageGallery.children.length)} of ${formatNumber(data.total)} images for "${currentQuery}".`;

    loadMoreButton.hidden =
      currentPage >= totalPages ||
      currentPage >= 84 ||
      data.results.length === 0;

  } catch (error) {
    if (thisRequest !== requestId) return;

    console.error(error);
    statusMessage.textContent =
      "Unable to load more images. Please try again.";
  } finally {
    if (thisRequest === requestId) setLoading(false);
  }
});

/* ==================== LIGHTBOX ==================== */

function openLightbox(image) {
  lightboxImage.src = image.urls.regular;
  lightboxImage.alt =
    image.alt_description || "Unsplash photograph";

  lightboxCaption.textContent =
    image.description ||
    image.alt_description ||
    "Image preview";

  const photoURL = new URL(image.links.html);

  photoURL.searchParams.set("utm_source", "ImagePicker");
  photoURL.searchParams.set("utm_medium", "referral");

  lightboxSource.href = photoURL.toString();
  lightbox.showModal();
}

function closeLightbox() {
  lightbox.close();
}

closeLightboxButton.addEventListener("click", closeLightbox);

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    closeLightbox();
  }
});

/* ==================== INITIALIZATION ==================== */

loadHomepageImages();
