// =========================================
// IMAGE VIEWER
// =========================================
function addImageViewer() {

const viewer = document.getElementById("imageViewer");
const viewerImage = document.getElementById("viewerImage");

let imageLoadID = 0;

// Open fullscreen viewer when clicking a thumbnail
document.querySelectorAll(".thumbnail").forEach(thumbnail => {
    thumbnail.addEventListener("click", () => {

        const fullImageURL = thumbnail.dataset.full || thumbnail.src;

        // Reset viewer state
        viewer.classList.remove("loaded", "error");
        viewerImage.classList.remove("loaded");
        viewerImage.src = "";
        viewerImage.alt = thumbnail.alt;

        // Unique ID prevents an older image request from
        // interfering if another thumbnail is clicked
        const currentID = ++imageLoadID;

        // Open viewer immediately (spinner is visible)
        viewer.showModal();

        // Preload full-size image
        const preloadImage = new Image();

        preloadImage.onload = () => {
            // Ignore outdated requests
            if (currentID !== imageLoadID || !viewer.open) return;

            // Image is now loaded; display it
            viewerImage.src = fullImageURL;

            // Remove loader and fade in image
            viewer.classList.add("loaded");
            viewerImage.classList.add("loaded");
        };

        preloadImage.onerror = () => {
            // Ignore outdated requests
            if (currentID !== imageLoadID || !viewer.open) return;

            // Display error message
            viewer.classList.add("error");
        };

        // Start loading the full image
        preloadImage.src = fullImageURL;
    });
});

// Close button
document.querySelector(".viewer-close").addEventListener("click", () => {
    viewer.close();
});

// Clicking the image closes it
viewerImage.addEventListener("click", () => {
    viewer.close();
});

// Clicking the dark backdrop closes it
viewer.addEventListener("click", event => {
    if (event.target === viewer) {
        viewer.close();
    }
});

// Invalidate any ongoing loading requests when closed
viewer.addEventListener("close", () => {
    imageLoadID++;
});

}