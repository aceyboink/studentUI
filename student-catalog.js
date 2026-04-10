document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;

  const bellBtn = document.getElementById("bellBtn");
  const notifPopup = document.getElementById("notifPopup");
  const markAllReadBtn = document.getElementById("markAllReadBtn");
  const notifCount = document.getElementById("notifCount");

  const searchInput = document.getElementById("searchInput");
  const materialFilter = document.getElementById("materialFilter");
  const categoryFilter = document.getElementById("categoryFilter");
  const availabilityFilter = document.getElementById("availabilityFilter");
  const bookCards = Array.from(document.querySelectorAll(".book-card"));

  const bookModalOverlay = document.getElementById("bookModalOverlay");
  const bookModal = bookModalOverlay
    ? bookModalOverlay.querySelector(".book-modal")
    : null;
  const closeBookModalBtn = document.getElementById("closeBookModal");
  const borrowBtn = document.getElementById("borrowBtn");

  const modalTitle = document.getElementById("modalTitle");
  const modalAuthor = document.getElementById("modalAuthor");
  const modalCategory = document.getElementById("modalCategory");
  const modalMaterial = document.getElementById("modalMaterial");
  const modalDate = document.getElementById("modalDate");
  const modalDescription = document.getElementById("modalDescription");
  const modalStatus = document.getElementById("modalStatus");

  let activeBookCard = null;

  function closeNotifPopup() {
    if (notifPopup) {
      notifPopup.classList.add("hidden");
    }
  }

  function openNotifPopup() {
    if (notifPopup) {
      notifPopup.classList.remove("hidden");
    }
  }

  function toggleNotifPopup() {
    if (!notifPopup) return;

    if (notifPopup.classList.contains("hidden")) {
      openNotifPopup();
    } else {
      closeNotifPopup();
    }
  }

  function updateNotifCount() {
    if (!notifPopup || !notifCount) return;

    const unreadItems = notifPopup.querySelectorAll(".notif-item.unread");
    const unreadCount = unreadItems.length;

    notifCount.textContent = String(unreadCount);
    notifCount.style.display = unreadCount > 0 ? "flex" : "none";
  }

  function normalizeStatus(status) {
    return String(status || "").trim().toLowerCase();
  }

  function renderBookModal(card) {
    if (!card) return;

    const title = card.dataset.title || "Untitled";
    const author = card.dataset.author || "Unknown Author";
    const category = card.dataset.category || "Category";
    const material = card.dataset.material || "Material";
    const date = card.dataset.date || "N/A";
    const description = card.dataset.description || "No description available.";
    const status = normalizeStatus(card.dataset.status);

    if (modalTitle) modalTitle.textContent = title;
    if (modalAuthor) modalAuthor.textContent = author;
    if (modalCategory) modalCategory.textContent = category;
    if (modalMaterial) modalMaterial.textContent = material;
    if (modalDate) modalDate.textContent = date;
    if (modalDescription) modalDescription.textContent = description;

    if (modalStatus) {
      modalStatus.className = "book-modal-status";

      if (status === "available") {
        modalStatus.textContent = "Available";
      } else if (
        status === "checked out" ||
        status === "checkedout" ||
        status === "checked-out" ||
        status === "unavailable"
      ) {
        modalStatus.textContent = "Checked Out";
        modalStatus.classList.add("checkedout");
      } else if (status === "pending") {
        modalStatus.textContent = "Pending";
        modalStatus.classList.add("pending");
      } else {
        modalStatus.textContent = "Unknown";
      }
    }

    if (borrowBtn) {
      if (status === "available") {
        borrowBtn.disabled = false;
        borrowBtn.textContent = "Borrow";
      } else if (status === "pending") {
        borrowBtn.disabled = true;
        borrowBtn.textContent = "Pending Request";
      } else {
        borrowBtn.disabled = true;
        borrowBtn.textContent = "Unavailable";
      }
    }
  }

  function openBookModal(card) {
    if (!bookModalOverlay) return;

    activeBookCard = card;
    renderBookModal(card);
    bookModalOverlay.classList.remove("hidden");
    requestAnimationFrame(() => {
      bookModalOverlay.classList.add("show");
    });
    body.style.overflow = "hidden";
  }

  function closeBookModal() {
    if (!bookModalOverlay) return;

    bookModalOverlay.classList.remove("show");
    setTimeout(() => {
      bookModalOverlay.classList.add("hidden");
    }, 220);

    activeBookCard = null;
    body.style.overflow = "";
  }

  function applyFilters() {
    const searchValue = (searchInput?.value || "").trim().toLowerCase();
    const materialValue = (materialFilter?.value || "all").toLowerCase();
    const categoryValue = (categoryFilter?.value || "all").toLowerCase();
    const availableOnly = availabilityFilter?.checked || false;

    bookCards.forEach((card) => {
      const title = (card.dataset.title || "").toLowerCase();
      const author = (card.dataset.author || "").toLowerCase();
      const category = (card.dataset.category || "").toLowerCase();
      const material = (card.dataset.material || "").toLowerCase();
      const status = normalizeStatus(card.dataset.status);

      const matchesSearch =
        !searchValue ||
        title.includes(searchValue) ||
        author.includes(searchValue) ||
        category.includes(searchValue) ||
        material.includes(searchValue);

      const matchesMaterial =
        materialValue === "all" || material === materialValue;

      const matchesCategory =
        categoryValue === "all" || category === categoryValue;

      const matchesAvailability =
        !availableOnly || status === "available";

      const shouldShow =
        matchesSearch &&
        matchesMaterial &&
        matchesCategory &&
        matchesAvailability;

      card.style.display = shouldShow ? "" : "none";
    });
  }

  if (bellBtn) {
    bellBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleNotifPopup();
    });
  }

  if (notifPopup) {
    notifPopup.addEventListener("click", (event) => {
      event.stopPropagation();
    });
  }

  if (markAllReadBtn) {
    markAllReadBtn.addEventListener("click", () => {
      if (!notifPopup) return;

      notifPopup.querySelectorAll(".notif-item.unread").forEach((item) => {
        item.classList.remove("unread");
      });

      updateNotifCount();
    });
  }

  document.querySelectorAll(".details-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const card = button.closest(".book-card");
      if (card) {
        openBookModal(card);
      }
    });
  });

  if (closeBookModalBtn) {
    closeBookModalBtn.addEventListener("click", closeBookModal);
  }

  if (bookModalOverlay) {
    bookModalOverlay.addEventListener("click", (event) => {
      if (event.target === bookModalOverlay) {
        closeBookModal();
      }
    });
  }

  if (bookModal) {
    bookModal.addEventListener("click", (event) => {
      event.stopPropagation();
    });
  }

  if (borrowBtn) {
    borrowBtn.addEventListener("click", () => {
      if (!activeBookCard) return;

      activeBookCard.dataset.status = "pending";

      const badge = activeBookCard.querySelector(".status");
      if (badge) {
        badge.textContent = "Pending";
        badge.className = "status pending";
      }

      renderBookModal(activeBookCard);
      applyFilters();
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", applyFilters);
  }

  if (materialFilter) {
    materialFilter.addEventListener("change", applyFilters);
  }

  if (categoryFilter) {
    categoryFilter.addEventListener("change", applyFilters);
  }

  if (availabilityFilter) {
    availabilityFilter.addEventListener("change", applyFilters);
  }

  document.addEventListener("click", (event) => {
    const target = event.target;

    if (
      notifPopup &&
      !notifPopup.classList.contains("hidden") &&
      !notifPopup.contains(target) &&
      bellBtn &&
      !bellBtn.contains(target)
    ) {
      closeNotifPopup();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeNotifPopup();

      if (bookModalOverlay && !bookModalOverlay.classList.contains("hidden")) {
        closeBookModal();
      }
    }
  });

  updateNotifCount();
  applyFilters();
});