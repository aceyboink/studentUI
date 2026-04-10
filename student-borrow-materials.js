document.addEventListener("DOMContentLoaded", function () {
  const DB_KEY = "shelfsnapDB";

  function getDB() {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) {
      return {
        borrowed: [],
        profile: {
          firstName: "Juan",
          surname: "Dela Cruz",
          middleName: "Santos",
          email: "juandelacruz@example.com",
          userType: "Student"
        }
      };
    }

    try {
      const parsed = JSON.parse(raw);
      return {
        borrowed: Array.isArray(parsed.borrowed) ? parsed.borrowed : [],
        profile: {
          firstName: parsed.profile?.firstName || "Juan",
          surname: parsed.profile?.surname || "Dela Cruz",
          middleName: parsed.profile?.middleName || "Santos",
          email: parsed.profile?.email || "juandelacruz@example.com",
          userType: parsed.profile?.userType || "Student"
        }
      };
    } catch (error) {
      return {
        borrowed: [],
        profile: {
          firstName: "Juan",
          surname: "Dela Cruz",
          middleName: "Santos",
          email: "juandelacruz@example.com",
          userType: "Student"
        }
      };
    }
  }

  function saveDB(db) {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  }

  function labelize(value) {
    return String(value || "")
      .split("-")
      .map(part => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");
  }

  const searchInput = document.getElementById("searchInput");
  const categoryFilter = document.getElementById("categoryFilter");
  const genreFilter = document.getElementById("genreFilter");
  const availableOnlyToggle = document.getElementById("availableOnlyToggle");
  const bookGrid = document.getElementById("bookGrid");
  const bookCards = Array.from(document.querySelectorAll(".book-card"));
  const emptyState = document.getElementById("emptyState");

  const bellBtn = document.getElementById("bellBtn");
  const notifPopup = document.getElementById("notifPopup");
  const markAllReadBtn = document.getElementById("markAllReadBtn");
  const notifItems = Array.from(document.querySelectorAll(".notif-item"));
  const notifCount = document.getElementById("notifCount");

  const selectedList = document.getElementById("selectedList");
  const selectedEmpty = document.getElementById("selectedEmpty");
  const selectedCountBadge = document.getElementById("selectedCountBadge");
  const requestCount = document.getElementById("requestCount");
  const processBtn = document.getElementById("processBtn");
  const requestNote = document.getElementById("requestNote");

  const detailsOverlay = document.getElementById("detailsOverlay");
  const detailsTitle = document.getElementById("detailsTitle");
  const detailsAuthor = document.getElementById("detailsAuthor");
  const detailsId = document.getElementById("detailsId");
  const detailsStatus = document.getElementById("detailsStatus");
  const detailsCategory = document.getElementById("detailsCategory");
  const detailsGenre = document.getElementById("detailsGenre");
  const detailsAddBtn = document.getElementById("detailsAddBtn");

  const requestSentOverlay = document.getElementById("requestSentOverlay");
  const approvedOverlay = document.getElementById("approvedOverlay");
  const qrOverlay = document.getElementById("qrOverlay");
  const openQrBtn = document.getElementById("openQrBtn");

  const approvalToast = document.getElementById("approvalToast");
  const closeToastBtn = document.getElementById("closeToastBtn");

  let selectedMaterials = [];
  let currentDetailsMaterial = null;

  function showElement(el, flexMode = false) {
    if (!el) return;
    el.classList.remove("hidden");
    el.style.display = flexMode ? "flex" : "block";
    el.style.visibility = "visible";
    el.style.opacity = "1";
    el.style.pointerEvents = "auto";
  }

  function hideElement(el) {
    if (!el) return;
    el.classList.add("hidden");
    el.style.display = "none";
    el.style.visibility = "";
    el.style.opacity = "";
    el.style.pointerEvents = "";
  }

  function openOverlay(overlay) {
    if (!overlay) return;
    showElement(overlay, true);
    document.body.style.overflow = "hidden";
  }

  function closeOverlay(overlay) {
    if (!overlay) return;
    hideElement(overlay);
    document.body.style.overflow = "";
  }

  function updateNotifBadge() {
    if (!notifCount) return;
    const unreadCount = notifItems.filter((item) => item.classList.contains("unread")).length;
    notifCount.textContent = unreadCount;
    notifCount.style.display = unreadCount > 0 ? "inline-flex" : "none";
  }

  function closeNotifPopup() {
    if (notifPopup) {
      notifPopup.classList.add("hidden");
    }
  }

  if (bellBtn) {
    bellBtn.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();

      if (!notifPopup) return;
      notifPopup.classList.toggle("hidden");
    });
  }

  if (markAllReadBtn) {
    markAllReadBtn.addEventListener("click", function () {
      notifItems.forEach((item) => item.classList.remove("unread"));
      updateNotifBadge();
    });
  }

  function applyFilters() {
    const searchValue = (searchInput?.value || "").trim().toLowerCase();
    const categoryValue = categoryFilter?.value || "all";
    const genreValue = genreFilter?.value || "all";
    const availableOnly = !!availableOnlyToggle?.checked;

    let visibleCount = 0;

    bookCards.forEach((card) => {
      const title = (card.dataset.title || "").toLowerCase();
      const author = (card.dataset.author || "").toLowerCase();
      const category = (card.dataset.category || "").toLowerCase();
      const genre = (card.dataset.genre || "").toLowerCase();
      const status = (card.dataset.status || "").toLowerCase();

      const matchesSearch =
        !searchValue ||
        title.includes(searchValue) ||
        author.includes(searchValue) ||
        category.includes(searchValue) ||
        genre.includes(searchValue);

      const matchesCategory = categoryValue === "all" || category === categoryValue;
      const matchesGenre = genreValue === "all" || genre === genreValue;
      const matchesAvailability = !availableOnly || status === "available";

      const shouldShow = matchesSearch && matchesCategory && matchesGenre && matchesAvailability;

      card.style.display = shouldShow ? "" : "none";
      if (shouldShow) visibleCount += 1;
    });

    if (emptyState) emptyState.classList.toggle("hidden", visibleCount !== 0);
    if (bookGrid) bookGrid.classList.toggle("hidden", visibleCount === 0);
  }

  if (searchInput) searchInput.addEventListener("input", applyFilters);
  if (categoryFilter) categoryFilter.addEventListener("change", applyFilters);
  if (genreFilter) genreFilter.addEventListener("change", applyFilters);
  if (availableOnlyToggle) availableOnlyToggle.addEventListener("change", applyFilters);

  function setDetailsFromCard(card) {
    currentDetailsMaterial = {
      id: card.dataset.id,
      title: card.dataset.title,
      author: card.dataset.author,
      category: card.dataset.category,
      genre: card.dataset.genre,
      status: card.dataset.status,
      due: card.dataset.due
    };

    if (detailsTitle) detailsTitle.textContent = currentDetailsMaterial.title || "Book Title";
    if (detailsAuthor) detailsAuthor.textContent = currentDetailsMaterial.author || "Author Name";
    if (detailsId) detailsId.textContent = currentDetailsMaterial.id || "mtrl-001";
    if (detailsStatus) detailsStatus.textContent = labelize(currentDetailsMaterial.status || "available");
    if (detailsCategory) detailsCategory.textContent = labelize(currentDetailsMaterial.category || "fiction");
    if (detailsGenre) detailsGenre.textContent = labelize(currentDetailsMaterial.genre || "young-adult");

    if (detailsAddBtn) {
      const unavailable = (currentDetailsMaterial.status || "").toLowerCase() !== "available";
      detailsAddBtn.disabled = unavailable;
      detailsAddBtn.textContent = unavailable ? "Unavailable" : "Add to Borrow";
    }
  }

  function updateSelectionSummary() {
    const count = selectedMaterials.length;
    if (selectedCountBadge) selectedCountBadge.textContent = `${count} selected`;
    if (requestCount) requestCount.textContent = String(count);
    if (processBtn) processBtn.disabled = count === 0;

    if (requestNote) {
      requestNote.textContent =
        count === 0
          ? "Select at least one material to continue with your borrowing request."
          : `You are requesting ${count} material${count > 1 ? "s" : ""}.`;
    }
  }

  function renderSelectedList() {
    if (!selectedList || !selectedEmpty) return;

    selectedList.innerHTML = "";

    if (selectedMaterials.length === 0) {
      selectedEmpty.classList.remove("hidden");
      selectedList.appendChild(selectedEmpty);
      updateSelectionSummary();
      return;
    }

    selectedEmpty.classList.add("hidden");

    selectedMaterials.forEach((item, index) => {
      const row = document.createElement("div");
      row.className = "selected-item";
      row.innerHTML = `
        <div class="selected-item-copy">
          <h4>${item.title}</h4>
          <p>${item.author}</p>
          <div class="selected-item-meta">
            <span>${labelize(item.category)}</span>
            <span>${labelize(item.genre)}</span>
            <span>Due: ${item.due}</span>
          </div>
        </div>
        <button class="selected-remove-btn" type="button" aria-label="Remove item">&times;</button>
      `;

      const removeBtn = row.querySelector(".selected-remove-btn");
      if (removeBtn) {
        removeBtn.addEventListener("click", function () {
          selectedMaterials.splice(index, 1);
          renderSelectedList();
        });
      }

      selectedList.appendChild(row);
    });

    updateSelectionSummary();
  }

  function addToSelected(material) {
    if (!material?.id) return;
    const exists = selectedMaterials.some((item) => item.id === material.id);
    if (exists) return;

    selectedMaterials.push(material);
    renderSelectedList();
  }

  bookCards.forEach((card) => {
    const addBtn = card.querySelector(".add-borrow-btn");
    const detailsBtn = card.querySelector(".view-details-btn");

    if (addBtn && !addBtn.disabled) {
      addBtn.addEventListener("click", function () {
        addToSelected({
          id: card.dataset.id,
          title: card.dataset.title,
          author: card.dataset.author,
          category: card.dataset.category,
          genre: card.dataset.genre,
          due: card.dataset.due,
          status: card.dataset.status
        });
      });
    }

    if (detailsBtn) {
      detailsBtn.addEventListener("click", function () {
        setDetailsFromCard(card);
        openOverlay(detailsOverlay);
      });
    }
  });

  if (detailsAddBtn) {
    detailsAddBtn.addEventListener("click", function () {
      if (!currentDetailsMaterial) return;
      if ((currentDetailsMaterial.status || "").toLowerCase() !== "available") return;

      addToSelected(currentDetailsMaterial);
      closeOverlay(detailsOverlay);
    });
  }

  if (processBtn) {
    processBtn.addEventListener("click", function () {
      if (selectedMaterials.length === 0) return;

      const db = getDB();
      const now = new Date().toISOString();

      selectedMaterials.forEach((item) => {
        db.borrowed.push({
          ...item,
          borrowedAt: now,
          dueDate: item.due,
          status: "pending"
        });
      });

      saveDB(db);
      selectedMaterials = [];
      renderSelectedList();
      openOverlay(requestSentOverlay);
    });
  }

  if (openQrBtn) {
    openQrBtn.addEventListener("click", function () {
      openOverlay(qrOverlay);
    });
  }

  document.querySelectorAll("[data-close]").forEach((button) => {
    button.addEventListener("click", function () {
      const overlayId = button.getAttribute("data-close");
      const overlay = document.getElementById(overlayId);
      closeOverlay(overlay);
    });
  });

  [detailsOverlay, requestSentOverlay, approvedOverlay, qrOverlay].forEach((overlay) => {
    if (!overlay) return;

    overlay.addEventListener("click", function (event) {
      if (event.target === overlay) {
        closeOverlay(overlay);
      }
    });
  });

  if (approvalToast) {
    approvalToast.addEventListener("click", function () {
      closeOverlay(requestSentOverlay);
      openOverlay(approvedOverlay);
    });
  }

  if (closeToastBtn) {
    closeToastBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      hideElement(approvalToast);
    });
  }

  document.addEventListener("click", function (event) {
    if (
      notifPopup &&
      bellBtn &&
      !notifPopup.contains(event.target) &&
      !bellBtn.contains(event.target)
    ) {
      closeNotifPopup();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      [detailsOverlay, requestSentOverlay, approvedOverlay, qrOverlay].forEach(closeOverlay);
      closeNotifPopup();
      hideElement(approvalToast);
    }
  });

  updateNotifBadge();
  renderSelectedList();
  applyFilters();
});