const sampleProfiles = [
  {
    alias: "Cynthia",
    descriptor: "Thumbs up mug",
    age: "33",
    vesselType: "mug",
    material: "ceramic",
    duration: "5+ years",
    origin: "hand made",
    memory: "I feel very motivated when I look at this mug",
    image: "mug1.jpg"
  },
  {
    alias: "Cindy",
    descriptor: "long handel mug",
    age: "22",
    vesselType: "mug",
    material: "ceramic",
    duration: "1 year",
    origin: "gift from a friend",
    drink: "ice water",
    image: "mug2.jpg"
  },
  {
    alias: "Celene",
    descriptor: "tea cups",
    age: "18",
    vesselType: "tea cups",
    material: "ceramics",
    duration: "a few months",
    origin: "home kitchen shelf",
    image: "mug3.jpg"
  },
  {
    alias: "Celeste",
    descriptor: "Cat Cup",
    age: "60",
    vesselType: "mug",
    material: "cermics",
    duration: "2-5 years",
    origin: "work event",
    lifePart: "work",
    image: "Mug4.jpg"
  }
];

const SAVED_MUGS_KEY = "my-favorite-mug-uploads";

const welcomeScreen = document.getElementById("welcome-screen");
const mainSite = document.getElementById("main-site");
const welcomePrompt = document.getElementById("welcome-prompt");
const welcomeNameStep = document.getElementById("welcome-name-step");
const welcomeNameInput = document.getElementById("welcome-name");
const welcomeContinueButton = document.getElementById("welcome-continue");
const welcomeQuestion = document.getElementById("welcome-question");
const welcomeYesButton = document.getElementById("welcome-yes");
const welcomeNoButton = document.getElementById("welcome-no");
const welcomeActions = document.getElementById("welcome-actions");
const welcomeFollowup = document.getElementById("welcome-followup");
const homeView = document.getElementById("home-view");
const uploadPage = document.getElementById("upload-page");
const filterOptions = Array.from(document.querySelectorAll(".filter-option"));
const archiveGrid = document.getElementById("archive-grid");
const openFormButton = document.getElementById("open-form");
const closeFormButton = document.getElementById("close-form");
const formBackdrop = document.getElementById("form-backdrop");
const vesselForm = document.getElementById("vessel-form");
const steps = Array.from(document.querySelectorAll(".step"));
const nextButton = document.getElementById("next-button");
const backButton = document.getElementById("back-button");
const skipButton = document.getElementById("skip-button");
const finalSubmitButton = document.getElementById("final-submit");
const submitBasicButton = document.getElementById("submit-basic");
const continueOptionalButton = document.getElementById("continue-optional");
const progressFill = document.getElementById("progress-fill");
const progressLabel = document.getElementById("progress-label");
const stageCopy = document.getElementById("stage-copy");
const imageInput = document.getElementById("vessel-image");
const ageSelect = document.getElementById("age");
const mugLoveInput = document.getElementById("mug-love");
const mugLoveValue = document.getElementById("mug-love-value");
const imagePreview = document.getElementById("image-preview");
const previewPlaceholder = document.getElementById("preview-placeholder");
const profileCard = document.getElementById("profile-card");
const profileModal = document.getElementById("profile-modal");
const profileModalBackdrop = document.getElementById("profile-modal-backdrop");
const closeProfileButton = document.getElementById("close-profile");
const startRecordingButton = document.getElementById("start-recording");
const stopRecordingButton = document.getElementById("stop-recording");
const audioPlayback = document.getElementById("audio-playback");
const recordStatus = document.getElementById("record-status");

const DECISION_STEP_INDEX = 7;
const OPTIONAL_STEP_INDEXES = [8, 9, 10, 11, 12, 13];
const basicStepIndexes = [0, 1, 2, 3, 4, 5, 6];

let currentStep = 0;
let reachedOptional = false;
let uploadedImageData = "";
let uploadedImageFile = null;
let mediaRecorder = null;
let audioChunks = [];
let audioDataUrl = "";
let savedMugs = loadSavedMugs();
let noHoverCount = 0;
let noClickEscapeCount = 0;
let noUnlocked = false;
let activeMaterialFilter = "";
let welcomeIntroActive = true;

renderArchive(getFilteredMugs());
populateAgeOptions();
updateStepUI();
if (mugLoveInput && mugLoveValue) {
  mugLoveInput.addEventListener("input", () => {
    mugLoveValue.textContent = mugLoveInput.value;
  });
}

filterOptions.forEach((option) => {
  option.addEventListener("click", () => {
    activeMaterialFilter = option.dataset.material || "";
    filterOptions.forEach((item) => {
      item.classList.toggle("active", item === option);
    });
    renderArchive(getFilteredMugs());
  });
});

function revealWelcomeNameStep() {
  if (!welcomeIntroActive) {
    return;
  }

  welcomeIntroActive = false;
  welcomePrompt.classList.add("hidden");
  welcomeNameStep.classList.remove("hidden");
  welcomeContinueButton.classList.remove("hidden");
  welcomeNameInput.focus();
}

function handleWelcomeIntroKey(event) {
  if (!welcomeIntroActive || welcomeScreen.classList.contains("hidden")) {
    return;
  }

  if (event.key === "Tab" || event.metaKey || event.ctrlKey || event.altKey) {
    return;
  }

  revealWelcomeNameStep();
}

window.addEventListener("keydown", handleWelcomeIntroKey, true);

welcomeContinueButton.addEventListener("click", () => {
  if (!welcomeNameInput.value.trim()) {
    welcomeNameInput.focus();
    return;
  }

  welcomeNameStep.classList.add("hidden");
  welcomeContinueButton.classList.add("hidden");
  welcomeQuestion.classList.remove("hidden");
});

welcomeNameInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    welcomeContinueButton.click();
  }
});

welcomeYesButton.addEventListener("click", () => {
  welcomeScreen.classList.add("hidden");
  mainSite.classList.remove("hidden");
  openUploadPage();
});

welcomeNoButton.addEventListener("click", () => {
  if (noHoverCount < 6) {
    return;
  }

  if (!noUnlocked) {
    if (noClickEscapeCount < 3) {
      noClickEscapeCount += 1;
      moveNoButton(true);

      if (noClickEscapeCount >= 3) {
        noUnlocked = true;
        welcomeNoButton.classList.add("is-free", "is-final");
        welcomeYesButton.classList.add("is-large");
      }
      return;
    }
  }

  if (noUnlocked) {
    welcomeYesButton.classList.remove("is-large");
    welcomeYesButton.classList.add("is-shrunk");
    welcomeFollowup.classList.remove("hidden");
  }
});

welcomeNoButton.addEventListener("mouseenter", () => {
  if (noHoverCount >= 6) {
    return;
  }

  noHoverCount += 1;
  moveNoButton(false);

  if (noHoverCount >= 6) {
    welcomeNoButton.classList.add("is-free");
  }
});

openFormButton.addEventListener("click", () => {
  openUploadPage();
});

closeFormButton.addEventListener("click", closeFormModal);
if (formBackdrop) {
  formBackdrop.addEventListener("click", closeFormModal);
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !uploadPage.classList.contains("hidden")) {
    closeFormModal();
  }
  if (event.key === "Escape" && !profileModal.classList.contains("hidden")) {
    closeProfileModal();
  }
});

nextButton.addEventListener("click", () => {
  if (!validateStep(currentStep)) {
    return;
  }

  if (currentStep === DECISION_STEP_INDEX) {
    currentStep = OPTIONAL_STEP_INDEXES[0];
    reachedOptional = true;
    updateStepUI();
  } else if (currentStep < steps.length - 1) {
    currentStep += 1;
    updateStepUI();
  }
});

skipButton.addEventListener("click", () => {
  if (currentStep < steps.length - 1 && currentStep !== DECISION_STEP_INDEX) {
    currentStep += 1;
    updateStepUI();
  }
});

backButton.addEventListener("click", () => {
  if (currentStep === OPTIONAL_STEP_INDEXES[0] && !reachedOptional) {
    currentStep = DECISION_STEP_INDEX;
  } else if (currentStep > 0) {
    currentStep -= 1;
  }
  updateStepUI();
});

submitBasicButton.addEventListener("click", () => {
  if (validateBasicSteps()) {
    handleSubmission({ includeOptional: false });
  }
});

continueOptionalButton.addEventListener("click", () => {
  if (!validateBasicSteps()) {
    return;
  }

  reachedOptional = true;
  currentStep = OPTIONAL_STEP_INDEXES[0];
  updateStepUI();
});

imageInput.addEventListener("change", handleImagePreview);

vesselForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (reachedOptional) {
    const invalidStep = OPTIONAL_STEP_INDEXES.find((index) => !validateStep(index, false));

    if (invalidStep !== undefined) {
      currentStep = invalidStep;
      updateStepUI();
      return;
    }
  }

  if (validateBasicSteps()) {
    handleSubmission({ includeOptional: reachedOptional });
  }
});

startRecordingButton.addEventListener("click", async () => {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    recordStatus.textContent = "Audio recording is not supported in this browser.";
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioChunks = [];
    mediaRecorder = new MediaRecorder(stream);

    mediaRecorder.addEventListener("dataavailable", (event) => {
      if (event.data.size > 0) {
        audioChunks.push(event.data);
      }
    });

    mediaRecorder.addEventListener("stop", () => {
      const blob = new Blob(audioChunks, { type: "audio/webm" });
      const reader = new FileReader();

      reader.addEventListener("load", () => {
        audioDataUrl = reader.result;
        audioPlayback.src = audioDataUrl;
        audioPlayback.hidden = false;
        recordStatus.textContent = "Voice note captured.";
        stopRecordingButton.disabled = true;
        startRecordingButton.disabled = false;
        stream.getTracks().forEach((track) => track.stop());
      });

      reader.readAsDataURL(blob);
    });

    mediaRecorder.start();
    recordStatus.textContent = "Recording...";
    startRecordingButton.disabled = true;
    stopRecordingButton.disabled = false;
  } catch (error) {
    recordStatus.textContent = "Microphone access was denied or unavailable.";
  }
});

stopRecordingButton.addEventListener("click", () => {
  if (mediaRecorder && mediaRecorder.state !== "inactive") {
    mediaRecorder.stop();
  }
});

function renderArchive(items) {
  archiveGrid.innerHTML = "";
  items.forEach((item) => {
    archiveGrid.appendChild(createArchiveCard(item));
  });
}

function createArchiveCard(item) {
  const card = document.createElement("article");
  card.className = "archive-card";
  const metaTitle = item.mugName || item.descriptor || "Untitled mug";
  const hoverText = item.hover || item.descriptor || item.mugName || "Click to open profile.";

  card.innerHTML = `
    <button class="archive-toggle" type="button" aria-expanded="false">
      <div class="archive-media">
        <img src="${item.image}" alt="${metaTitle}">
        <div class="archive-hover">
          <p>${hoverText}</p>
        </div>
      </div>
      <div class="archive-content">
        <h3>${item.alias}</h3>
        <p class="archive-meta">${metaTitle}</p>
      </div>
    </button>
  `;

  const toggle = card.querySelector(".archive-toggle");
  toggle.addEventListener("click", () => {
    toggle.setAttribute("aria-expanded", "true");
    openProfileModal(item);
  });

  return card;
}

function updateStepUI() {
  steps.forEach((step, index) => {
    step.classList.toggle("active", index === currentStep);
  });

  const activeStep = steps[currentStep];
  const activeNumber = currentStep + 1;
  const totalSteps = steps.length;

  if (progressFill) {
    progressFill.style.width = `${(activeNumber / totalSteps) * 100}%`;
  }
  if (progressLabel) {
    progressLabel.textContent = activeStep.dataset.label;
  }
  if (stageCopy) {
    stageCopy.textContent = activeStep.dataset.copy || "";
  }

  backButton.classList.toggle("hidden", currentStep === 0);

  const isDecisionStep = currentStep === DECISION_STEP_INDEX;
  const isLastStep = currentStep === steps.length - 1;

  nextButton.classList.toggle("hidden", isDecisionStep || isLastStep);
  skipButton.classList.toggle("hidden", isDecisionStep || isLastStep);
  finalSubmitButton.classList.toggle("hidden", !isLastStep);
}

function validateBasicSteps() {
  const invalidStep = basicStepIndexes.find((index) => !validateStep(index, true));

  if (invalidStep !== undefined) {
    currentStep = invalidStep;
    updateStepUI();
    return false;
  }

  return true;
}

function validateStep(stepIndex, focusInvalid = true) {
  const step = steps[stepIndex];
  const fields = Array.from(step.querySelectorAll("input, select, textarea"));
  let stepValid = true;
  let firstInvalidField = null;

  fields.forEach((field) => {
    field.classList.remove("is-invalid");

    if (field.type === "radio" || field.type === "checkbox") {
      const group = vesselForm.querySelectorAll(`input[name="${field.name}"]`);
      const isChecked = Array.from(group).some((input) => input.checked);

      if (field.required && !isChecked) {
        stepValid = false;
        group.forEach((input) => {
          input.nextElementSibling.classList.add("is-invalid");
        });
        if (!firstInvalidField) {
          firstInvalidField = field;
        }
      } else {
        group.forEach((input) => {
          input.nextElementSibling.classList.remove("is-invalid");
        });
      }
      return;
    }

    if (!field.checkValidity()) {
      stepValid = false;
      field.classList.add("is-invalid");
      if (!firstInvalidField) {
        firstInvalidField = field;
      }
    }
  });

  if (!stepValid && focusInvalid && firstInvalidField) {
    firstInvalidField.focus();
  }

  return stepValid;
}

function handleImagePreview(event) {
  const [file] = event.target.files;

  if (!file) {
    uploadedImageData = "";
    uploadedImageFile = null;
    imagePreview.removeAttribute("src");
    previewPlaceholder.classList.remove("hidden");
    return;
  }

  uploadedImageFile = file;

  const reader = new FileReader();
  reader.addEventListener("load", () => {
    uploadedImageData = reader.result;
    imagePreview.src = uploadedImageData;
    previewPlaceholder.classList.add("hidden");
  });
  reader.readAsDataURL(file);
}

function handleSubmission({ includeOptional }) {
  const formData = new FormData(vesselForm);
  const recordedAudioUrl = includeOptional ? audioDataUrl : "";
  const selectedMaterials = formData.getAll("material");
  const originChoice = formData.get("originChoice");
  const originOther = formData.get("originOther")?.trim();
  const drinkChoice = includeOptional ? formData.get("drinkChoice") : "";
  const profile = {
    alias: welcomeNameInput.value.trim(),
    age: formData.get("age"),
    vesselType: formData.get("vesselType"),
    material: selectedMaterials.join(", "),
    uploadDate: formData.get("uploadDate"),
    duration: formData.get("duration"),
    origin: originChoice === "Other" ? originOther : originChoice,
    routine: includeOptional ? formData.get("routine") : "",
    mugLove: includeOptional ? formData.get("mugLove") : "",
    drink: includeOptional ? drinkChoice : "",
    memory: includeOptional ? formData.get("memory") : "",
    mugName: includeOptional ? formData.get("mugName") : "",
    spotifyLink: includeOptional ? formData.get("spotifyLink") : "",
    audioUrl: recordedAudioUrl,
    image: uploadedImageData || createPlaceholderSvg("#ece7df", "#b7b2a8", "Favorite Mug")
  };

  const galleryItem = { ...profile };

  savedMugs.unshift(galleryItem);
  saveMugs(savedMugs);
  renderArchive(getFilteredMugs());
  closeFormModal();
  homeView.classList.remove("hidden");

  vesselForm.reset();
  currentStep = 0;
  reachedOptional = false;
  uploadedImageData = "";
  uploadedImageFile = null;
  audioPlayback.hidden = true;
  audioPlayback.removeAttribute("src");
  recordStatus.textContent = "Microphone idle.";
  previewPlaceholder.classList.remove("hidden");
  imagePreview.removeAttribute("src");
  audioDataUrl = "";
  startRecordingButton.disabled = false;
  stopRecordingButton.disabled = true;
  updateStepUI();
}

function renderProfile(profile) {
  const optionalBlocks = [];

  if (profile.routine) {
    optionalBlocks.push(profileItem("Reached for", profile.routine));
  }
  if (profile.mugLove) {
    optionalBlocks.push(profileItem("Love level", `${profile.mugLove}/10`));
  }
  if (profile.drink) {
    optionalBlocks.push(profileItem("Usual drink", profile.drink));
  }
  if (profile.lifePart) {
    optionalBlocks.push(profileItem("Belongs to", profile.lifePart));
  }
  if (profile.mugName) {
    optionalBlocks.push(profileItem("Mug name", profile.mugName));
  }
  if (profile.spotifyLink) {
    optionalBlocks.push(profileLinkItem("Spotify", profile.spotifyLink));
  }
  if (profile.descriptor) {
    optionalBlocks.unshift(profileItem("Descriptor", profile.descriptor));
  }

  const memoryMarkup = profile.memory
    ? `<p>${profile.memory}</p>`
    : `<p class="empty-note">No reflective note was added to this entry.</p>`;

  const audioMarkup = profile.audioUrl
    ? `<audio controls src="${profile.audioUrl}"></audio>`
    : `<p class="empty-note">No voice note recorded.</p>`;

  profileCard.innerHTML = `
    <div class="profile-image">
      <img src="${profile.image}" alt="${profile.mugName || profile.descriptor || "Mug profile"}">
    </div>
    <div class="profile-body">
      <div class="profile-header">
        <h3>${profile.alias}</h3>
        ${profile.mugName ? `<p class="profile-meta">${profile.mugName}</p>` : ""}
      </div>

      <div class="profile-grid">
        ${profileItem("Age", profile.age)}
        ${profileItem("Mug type", profile.vesselType)}
        ${profileItem("Material", profile.material)}
        ${profileItem("Upload date", profile.uploadDate)}
        ${profileItem("Origin", profile.origin)}
        ${profileItem("Duration", profile.duration)}
        ${optionalBlocks.join("")}
      </div>

      <div class="profile-story">
        ${memoryMarkup}
      </div>

      <div class="profile-story">
        <p class="profile-line">Voice note</p>
        ${audioMarkup}
      </div>
    </div>
  `;
}

function openProfileModal(profile) {
  renderProfile(profile);
  profileModal.classList.remove("hidden");
  profileModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
}

function closeProfileModal() {
  profileModal.classList.add("hidden");
  profileModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

function closeFormModal() {
  uploadPage.classList.add("hidden");
  homeView.classList.remove("hidden");
}

function profileItem(label, value) {
  return `
    <div class="profile-item">
      <span>${label}</span>
      <strong>${value || "Not provided"}</strong>
    </div>
  `;
}

function profileLinkItem(label, value) {
  return `
    <div class="profile-item">
      <span>${label}</span>
      <strong><a href="${value}" target="_blank" rel="noreferrer">Open link</a></strong>
    </div>
  `;
}

function archiveDetail(label, value) {
  if (!value) {
    return "";
  }

  return `
    <div class="archive-expand-item">
      <span>${label}</span>
      <strong>${value}</strong>
    </div>
  `;
}

function archiveLinkDetail(label, value) {
  if (!value) {
    return "";
  }

  return `
    <div class="archive-expand-item">
      <span>${label}</span>
      <strong><a href="${value}" target="_blank" rel="noreferrer">Open link</a></strong>
    </div>
  `;
}

function createPlaceholderSvg(bg, tone, label) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000">
      <rect width="800" height="1000" fill="${bg}"/>
      <rect x="84" y="96" width="632" height="808" rx="34" fill="rgba(255,255,255,0.32)" stroke="rgba(17,17,17,0.12)"/>
      <path d="M285 308h204c18 0 33 15 33 33v248c0 66-54 120-120 120h-30c-66 0-120-54-120-120V341c0-18 15-33 33-33Z" fill="${tone}" opacity="0.94"/>
      <path d="M522 380h54c39 0 71 32 71 71v52c0 39-32 71-71 71h-39" fill="none" stroke="${tone}" stroke-width="34" stroke-linecap="round"/>
      <text x="400" y="854" text-anchor="middle" font-family="Arial, sans-serif" font-size="34" fill="#343434" letter-spacing="6">${label}</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function populateAgeOptions() {
  for (let age = 1; age <= 100; age += 1) {
    const option = document.createElement("option");
    option.value = String(age);
    option.textContent = String(age);
    ageSelect.appendChild(option);
  }
}

function loadSavedMugs() {
  try {
    const raw = localStorage.getItem(SAVED_MUGS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function saveMugs(items) {
  try {
    localStorage.setItem(SAVED_MUGS_KEY, JSON.stringify(items));
  } catch (error) {
    // Ignore storage failures so the rest of the site still works.
  }
}

function getFilteredMugs() {
  const allMugs = [...savedMugs, ...sampleProfiles];

  if (!activeMaterialFilter) {
    return allMugs;
  }

  return allMugs.filter((item) =>
    (item.material || "").toLowerCase().includes(activeMaterialFilter.toLowerCase())
  );
}

function moveNoButton(useFullRightSide) {
  const containerRect = welcomeActions.getBoundingClientRect();
  const buttonRect = welcomeNoButton.getBoundingClientRect();
  const leftBoundary = useFullRightSide ? containerRect.width * 0.56 : containerRect.width * 0.62;
  const minX = Math.min(leftBoundary, Math.max(containerRect.width - buttonRect.width, 0));
  const maxX = Math.max(containerRect.width - buttonRect.width, minX);
  const maxY = Math.max(containerRect.height - buttonRect.height, 0);
  const nextLeft = minX + (Math.random() * Math.max(maxX - minX, 0));
  const nextTop = Math.random() * maxY;

  welcomeNoButton.style.left = `${nextLeft}px`;
  welcomeNoButton.style.right = "auto";
  welcomeNoButton.style.top = `${nextTop}px`;
  welcomeNoButton.style.transform = noUnlocked ? "scale(0.72)" : "none";
}

function openUploadPage() {
  homeView.classList.add("hidden");
  uploadPage.classList.remove("hidden");
}

if (closeProfileButton) {
  closeProfileButton.addEventListener("click", closeProfileModal);
}
if (profileModalBackdrop) {
  profileModalBackdrop.addEventListener("click", closeProfileModal);
}
