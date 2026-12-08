// Replace with your actual API keys when deploying
const CHATGPT_API_KEY = "your_openai_api_key";
const GOOGLE_CLOUD_VISION_API_KEY = "your_google_cloud_vision_key";

// State management
let uploadedImage = null;
let userHistory = "";
let galleryItems = [];

// Sample responses for different species
const sampleResponses = {
    dog: {
        health: "Healthy coat detected. Mild tear staining noted near eyes.",
        deworming:
            "Deworming should be performed every 3 months. Praziquantel-based products recommended.",
        vaccination:
            "Core vaccines appear up to date. Schedule annual booster shots.",
        diet: "Current diet appears adequate. Consider adding omega-3 supplements for skin and coat health.",
        activity:
            "This breed requires 60 minutes of moderate exercise daily.",
        checkup: "Next comprehensive exam should be in 6 months.",
    },
    cat: {
        health:
            "Good weight and energy level reported. No immediate concerns noted.",
        deworming:
            "Implement monthly deworming protocol. Rotate dewormers to prevent resistance.",
        vaccination:
            "Ensure core vaccines are complete. Discuss optional vaccines based on lifestyle with your veterinarian.",
        diet: "High-protein diet recommended for this age and breed. Add fiber-rich foods for digestive health.",
        activity: "Provide interactive toys to encourage exercise.",
        checkup: "Annual checkup recommended unless issues arise.",
    },
};

// Handle image upload
document
    .getElementById("petImage")
    .addEventListener("change", function (e) {
        try {
            const file = e.target.files[0];
            if (file && file.type.startsWith("image/")) {
                const reader = new FileReader();
                reader.onload = function (event) {
                    uploadedImage = event.target.result;
                    document.getElementById("uploadedImage").src = uploadedImage;
                    document.querySelector(".image-preview").style.display =
                        "block";
                };
                reader.readAsDataURL(file);
            } else {
                alert("Please upload a valid image file.");
            }
        } catch (error) {
            console.error("Image upload failed:", error);
            alert("Failed to upload image.");
        }
    });

// Drag-and-drop handler
const uploadArea = document.querySelector(".upload-area");
if (uploadArea) {
    uploadArea.addEventListener("dragover", (e) => e.preventDefault());
    uploadArea.addEventListener("drop", (e) => {
        e.preventDefault();
        try {
            const file = e.dataTransfer.files[0];
            if (file && file.type.startsWith("image/")) {
                const reader = new FileReader();
                reader.onload = function (event) {
                    uploadedImage = event.target.result;
                    document.getElementById("uploadedImage").src = uploadedImage;
                    document.querySelector(".image-preview").style.display =
                        "block";
                };
                reader.readAsDataURL(file);
            } else {
                alert("Please drop a valid image file.");
            }
        } catch (error) {
            console.error("Image drop failed:", error);
            alert("Failed to drop image.");
        }
    });
}

// Analyze button click handler
document
    .getElementById("analyzeBtn")
    .addEventListener("click", async function () {
        try {
            userHistory = document.getElementById("userHistory").value.trim();

            if (!uploadedImage && !userHistory) {
                alert("Please upload an image OR describe your pet’s condition.");
                return;
            }

            // Show loading indicator
            document.getElementById("loadingIndicator").style.display = "block";
            document.getElementById("resultsSection").style.display = "none";

            // Simulate AI analysis
            setTimeout(async () => {
                let result;

                if (uploadedImage) {
                    // Use sample data for image analysis
                    result = sampleResponses.dog;
                } else {
                    // Call backend API for history analysis
                    try {
                        const response = await fetch(
                            `/api/ai/analyze`,
                            {
                                method: "POST",
                                headers: {
                                    "Content-Type": "application/json",
                                },
                                body: JSON.stringify({
                                    prompt: `You are a veterinary assistant AI. Analyze this animal condition: "${userHistory}". Return structured output in this format: Health Status:, Deworming:, Vaccinations:, Dietary Notes:, Activity Level:, Next Checkup:`,
                                    model: "gpt-4o-mini"
                                }),
                            }
                        );

                        const data = await response.json();
                        result = parseChatGptResponse(data.message || "");
                    } catch (error) {
                        console.error("Backend API call failed:", error);
                        alert(
                            "Failed to connect to AI service. Please try again later."
                        );
                        return;
                    }
                }

                // Hide loading indicator
                document.getElementById("loadingIndicator").style.display =
                    "none";

                // Update results section
                document.getElementById("healthText").textContent =
                    result["Health Status"] || "No information available.";
                document.getElementById("dewormingText").textContent =
                    result["Deworming"] || "No recommendation available.";
                document.getElementById("vaccinationText").textContent =
                    result["Vaccinations"] || "No recommendation available.";
                document.getElementById("dietText").textContent =
                    result["Dietary Notes"] || "No dietary notes available.";
                document.getElementById("activityText").textContent =
                    result["Activity Level"] || "No activity level suggested.";
                document.getElementById("checkupText").textContent =
                    result["Next Checkup"] || "Checkup schedule not determined.";

                // Add to gallery
                galleryItems.push({
                    species: uploadedImage ? "unknown" : "history",
                    image:
                        uploadedImage ||
                        "https://placehold.co/600x400?text=History+Analysis ",
                    name: uploadedImage ? "Uploaded Pet" : "History Analysis",
                    userNotes: userHistory,
                    analysis: result,
                });
                updateGallery();

                // Show results
                document.getElementById("resultsSection").style.display = "block";

                // Scroll to results
                document
                    .getElementById("resultsSection")
                    .scrollIntoView({ behavior: "smooth" });
            }, 2000);
        } catch (error) {
            console.error("Analysis failed:", error);
            alert("Failed to analyze pet.");
        }
    });

// Parse ChatGPT response into sections
function parseChatGptResponse(text) {
    const result = {};
    const lines = text.split("\n");
    lines.forEach((line) => {
        if (line.includes(":")) {
            const [key, ...rest] = line.split(":");
            result[key.trim()] = rest.join(":").trim();
        }
    });
    return result;
}

// Update gallery
function updateGallery() {
    const filter = document.getElementById("galleryFilter")?.value;
    const search =
        document.getElementById("gallerySearch")?.value.toLowerCase() || "";
    const galleryGrid = document.getElementById("galleryGrid");
    galleryGrid.innerHTML = "";

    const filteredItems = galleryItems.filter(
        (item) =>
            (!filter || item.species === filter) &&
            (!search || item.name.toLowerCase().includes(search))
    );

    if (filteredItems.length === 0) {
        galleryGrid.innerHTML =
            '<p class="text-gray-600 text-center">No pets in gallery yet.</p>';
        return;
    }

    filteredItems.forEach((item) => {
        const card = document.createElement("div");
        card.className = "gallery-card";
        card.innerHTML = `
          <img src="${item.image}" alt="${item.name}">
          <h3>${item.name}</h3>
          <p><strong>User Notes:</strong> ${item.userNotes || "None"}</p>
          <p><strong>Health:</strong> ${item.analysis["Health Status"] || "N/A"
            }</p>
          <button class="share-btn" data-name="${item.name}">
              <i class="fas fa-share-alt"></i> Share
          </button>
      `;
        galleryGrid.appendChild(card);
    });

    // Add share button listeners
    document.querySelectorAll(".gallery-card .share-btn").forEach((btn) => {
        btn.addEventListener("click", function () {
            const name = this.getAttribute("data-name");
            const shareText = `Check out ${name}'s analysis on Vet Doctor AI!`;
            if (navigator.share) {
                navigator
                    .share({
                        title: "Vet Doctor AI",
                        text: shareText,
                        url: window.location.href,
                    })
                    .catch(() => alert(shareText));
            } else {
                alert(shareText);
            }
        });
    });
}

// Gallery filter and search
document
    .getElementById("galleryFilter")
    ?.addEventListener("change", updateGallery);
document
    .getElementById("gallerySearch")
    ?.addEventListener("input", updateGallery);

// Share results
document
    .getElementById("shareResultsBtn")
    .addEventListener("click", function () {
        const shareText = `Check out this pet analysis on Vet Doctor AI!`;
        if (navigator.share) {
            navigator
                .share({
                    title: "Vet Doctor AI",
                    text: shareText,
                    url: window.location.href,
                })
                .catch(() => alert(shareText));
        } else {
            alert(shareText);
        }
    });
