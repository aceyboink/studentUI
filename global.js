/**
 * SHELFSNAP CORE ENGINE - global.js
 * Handles data persistence and shared utilities.
 */

const DB_KEY = "shelfsnapDB";

/* ================= DATABASE ================= */

function getDB() {
  const raw = localStorage.getItem(DB_KEY);

  if (!raw) {
    const initialDB = {
      books: [
        { id: "MTRL-001", title: "Atomic Habits", author: "James Clear", category: "self-help", material: "book", status: "available" },
        { id: "MTRL-002", title: "He's Into Her", author: "Maxinejiji", category: "romance", material: "book", status: "available" },
        { id: "MTRL-003", title: "Introduction to Computing", author: "John Smith", category: "technology", material: "book", status: "available" },
        { id: "MTRL-004", title: "The Great Gatsby", author: "F. Scott Fitzgerald", category: "fiction", material: "book", status: "available" }
      ],
      borrowed: [],
      history: [],
      profile: {
        firstName: "Aicel",
        surname: "Dela Cruz",
        middleName: "",
        email: "aicel.dc@example.edu",
        userType: "Student"
      }
    };

    localStorage.setItem(DB_KEY, JSON.stringify(initialDB));
    return initialDB;
  }

  try {
    const parsed = JSON.parse(raw);

    return {
      books: Array.isArray(parsed.books) ? parsed.books : [],
      borrowed: Array.isArray(parsed.borrowed) ? parsed.borrowed : [],
      history: Array.isArray(parsed.history) ? parsed.history : [],
      profile: {
        firstName: parsed.profile?.firstName || "Aicel",
        surname: parsed.profile?.surname || "Dela Cruz",
        middleName: parsed.profile?.middleName || "",
        email: parsed.profile?.email || "aicel.dc@example.edu",
        userType: parsed.profile?.userType || "Student"
      }
    };
  } catch (error) {
    const fallbackDB = {
      books: [],
      borrowed: [],
      history: [],
      profile: {
        firstName: "Aicel",
        surname: "Dela Cruz",
        middleName: "",
        email: "aicel.dc@example.edu",
        userType: "Student"
      }
    };

    localStorage.setItem(DB_KEY, JSON.stringify(fallbackDB));
    return fallbackDB;
  }
}

function saveDB(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

/* ================= DATE HELPERS ================= */

function formatNowISO() {
  return new Date().toISOString();
}

function addDaysISO(days = 7) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

/* ================= COMMON HELPERS ================= */

function labelize(text = "") {
  return String(text)
    .split("-")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function logoutToLanding() {
  window.location.href = "index.html";
}

function formatFullName(profile = {}) {
  const firstName = (profile.firstName || "").trim();
  const surname = (profile.surname || "").trim();
  const middleName = (profile.middleName || "").trim();
  const middleInitial = middleName ? `${middleName.charAt(0).toUpperCase()}.` : "";

  return `${surname}, ${firstName}${middleInitial ? " " + middleInitial : ""}`.trim();
}

/* ================= PROFILE LOGIC ================= */

function updateProfileUI() {
  const db = getDB();
  const profile = db.profile || {};
  const fullName = formatFullName(profile);
  const email = profile.email || "";

  const miniName = document.querySelector(".profile-card-mini h4");
  const miniEmail = document.querySelector(".profile-card-mini p");

  const profileFullName = document.getElementById("profileFullName");
  const profileEmailText = document.getElementById("profileEmailText");

  const firstNameInput = document.getElementById("firstName");
  const surnameInput = document.getElementById("surname");
  const middleNameInput = document.getElementById("middleName");
  const emailInput = document.getElementById("email");

  if (miniName) miniName.textContent = fullName;
  if (miniEmail) miniEmail.textContent = email;

  if (profileFullName) profileFullName.textContent = fullName;
  if (profileEmailText) profileEmailText.textContent = email;

  if (firstNameInput) firstNameInput.value = profile.firstName || "";
  if (surnameInput) surnameInput.value = profile.surname || "";
  if (middleNameInput) middleNameInput.value = profile.middleName || "";
  if (emailInput) emailInput.value = profile.email || "";
}

function saveProfileChanges() {
  const db = getDB();

  const firstNameInput = document.getElementById("firstName");
  const surnameInput = document.getElementById("surname");
  const middleNameInput = document.getElementById("middleName");
  const emailInput = document.getElementById("email");

  db.profile = {
    ...db.profile,
    firstName: firstNameInput ? firstNameInput.value.trim() : db.profile.firstName,
    surname: surnameInput ? surnameInput.value.trim() : db.profile.surname,
    middleName: middleNameInput ? middleNameInput.value.trim() : db.profile.middleName,
    email: emailInput ? emailInput.value.trim() : db.profile.email,
    userType: db.profile?.userType || "Student"
  };

  saveDB(db);
  updateProfileUI();
  closeProfileModal();
}

function openProfilePopup() {
  const profilePopup = document.getElementById("profilePopup");
  if (profilePopup) {
    profilePopup.classList.remove("hidden");
  }
}

function closeProfilePopup() {
  const profilePopup = document.getElementById("profilePopup");
  if (profilePopup) {
    profilePopup.classList.add("hidden");
  }
}

function toggleProfilePopup() {
  const profilePopup = document.getElementById("profilePopup");
  if (!profilePopup) return;

  const isHidden = profilePopup.classList.contains("hidden");

  if (isHidden) {
    openProfilePopup();
  } else {
    closeProfilePopup();
  }
}

function openProfileModal() {
  const profileModalOverlay = document.getElementById("profileModalOverlay");
  if (!profileModalOverlay) return;

  profileModalOverlay.classList.remove("hidden");

  requestAnimationFrame(() => {
    profileModalOverlay.classList.add("show");
  });

  document.body.style.overflow = "hidden";
}

function closeProfileModal() {
  const profileModalOverlay = document.getElementById("profileModalOverlay");
  if (!profileModalOverlay) return;

  profileModalOverlay.classList.remove("show");

  setTimeout(() => {
    profileModalOverlay.classList.add("hidden");
  }, 220);

  document.body.style.overflow = "";
}

/* ================= PROFILE INIT ================= */

function initGlobalProfile() {
  const profileBtn = document.getElementById("profileBtn");
  const profilePopup = document.getElementById("profilePopup");
  const viewProfileBtn = document.getElementById("viewProfileBtn");
  const logoutBtn = document.getElementById("logoutBtn");

  const profileModalOverlay = document.getElementById("profileModalOverlay");
  const closeProfileModalBtn = document.getElementById("closeProfileModal");
  const cancelProfileBtn = document.getElementById("cancelProfileBtn");
  const saveProfileBtn = document.getElementById("saveProfileBtn");

  const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));
  const personalTab = document.getElementById("personalTab");
  const accountTab = document.getElementById("accountTab");

  if (profilePopup) {
    profilePopup.classList.add("hidden");
  }

  if (profileModalOverlay) {
    profileModalOverlay.classList.add("hidden");
    profileModalOverlay.classList.remove("show");
  }

  updateProfileUI();

  if (profileBtn) {
    profileBtn.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      toggleProfilePopup();
    });
  }

  if (viewProfileBtn) {
    viewProfileBtn.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      closeProfilePopup();
      updateProfileUI();
      openProfileModal();
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", function (event) {
      event.preventDefault();
      logoutToLanding();
    });
  }

  if (closeProfileModalBtn) {
    closeProfileModalBtn.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      closeProfileModal();
    });
  }

  if (cancelProfileBtn) {
    cancelProfileBtn.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      closeProfileModal();
    });
  }

  if (saveProfileBtn) {
    saveProfileBtn.addEventListener("click", function (event) {
      event.preventDefault();
      saveProfileChanges();
    });
  }

  if (profileModalOverlay) {
    profileModalOverlay.addEventListener("click", function (event) {
      if (event.target === profileModalOverlay) {
        closeProfileModal();
      }
    });
  }

  if (tabButtons.length) {
    tabButtons.forEach((button) => {
      button.addEventListener("click", function () {
        tabButtons.forEach((btn) => btn.classList.remove("active"));
        button.classList.add("active");

        const tab = button.dataset.tab;

        if (personalTab) personalTab.classList.remove("active");
        if (accountTab) accountTab.classList.remove("active");

        if (tab === "personal" && personalTab) {
          personalTab.classList.add("active");
        }

        if (tab === "account" && accountTab) {
          accountTab.classList.add("active");
        }
      });
    });
  }

  document.addEventListener("click", function (event) {
    if (profilePopup && profileBtn) {
      const clickedInsidePopup = profilePopup.contains(event.target);
      const clickedProfileBtn = profileBtn.contains(event.target);

      if (!clickedInsidePopup && !clickedProfileBtn) {
        closeProfilePopup();
      }
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeProfilePopup();
      closeProfileModal();
    }
  });
}

/* ================= AUTO INIT ================= */

document.addEventListener("DOMContentLoaded", function () {
  initGlobalProfile();
});