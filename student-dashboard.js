document.addEventListener("DOMContentLoaded", () => {
  const bellBtn = document.getElementById("bellBtn");
  const notifPopup = document.getElementById("notifPopup");
  const markAllReadBtn = document.getElementById("markAllReadBtn");
  const notifItems = document.querySelectorAll(".notif-item");
  const notifCount = document.getElementById("notifCount");

  const searchInput = document.getElementById("searchInput");
  const bookCards = document.querySelectorAll(".book-card");

  const bookModalOverlay = document.getElementById("bookModalOverlay");
  const closeBookModalBtn = document.getElementById("closeBookModal");
  const modalCover = document.getElementById("modalCover");
  const modalTitle = document.getElementById("modalTitle");
  const modalAuthor = document.getElementById("modalAuthor");
  const modalGenre = document.getElementById("modalGenre");
  const modalDate = document.getElementById("modalDate");
  const modalStatus = document.getElementById("modalStatus");
  const modalSynopsis = document.getElementById("modalSynopsis");

  const analyticsSection = document.getElementById("analyticsSection");
  const analyticsTrigger = document.getElementById("analyticsTrigger");
  const contentArea = document.querySelector(".content-area");

  function closeNotifPopup() {
    if (notifPopup) {
      notifPopup.classList.add("hidden");
    }
  }

  function openBookModal(card) {
    if (!bookModalOverlay || !card) return;

    const title = card.dataset.title || "No Title";
    const author = card.dataset.author || "Unknown Author";
    const genre = card.dataset.genre || "Unknown Genre";
    const date = card.dataset.date || "Unknown Date";
    const status = card.dataset.status || "Available";
    const synopsis = card.dataset.synopsis || "No synopsis available.";

    if (modalTitle) modalTitle.textContent = title;
    if (modalAuthor) modalAuthor.textContent = author;
    if (modalGenre) modalGenre.textContent = genre;
    if (modalDate) modalDate.textContent = date;

    if (modalStatus) {
      modalStatus.textContent = status;
      modalStatus.classList.remove("checkedout");
      if (status.toLowerCase().includes("checked")) {
        modalStatus.classList.add("checkedout");
      }
    }

    if (modalSynopsis) modalSynopsis.textContent = synopsis;

    const cover = card.querySelector(".book-cover");
    if (modalCover && cover) {
      modalCover.style.background = window.getComputedStyle(cover).background;
    }

    closeNotifPopup();

    bookModalOverlay.classList.remove("hidden");
    requestAnimationFrame(() => {
      bookModalOverlay.classList.add("show");
    });
  }

  function closeBookModal() {
    if (!bookModalOverlay) return;

    bookModalOverlay.classList.remove("show");
    setTimeout(() => {
      bookModalOverlay.classList.add("hidden");
    }, 220);
  }

  if (bellBtn && notifPopup) {
    bellBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      notifPopup.classList.toggle("hidden");
    });

    document.addEventListener("click", (event) => {
      if (!notifPopup.contains(event.target) && !bellBtn.contains(event.target)) {
        closeNotifPopup();
      }
    });
  }

  if (markAllReadBtn && notifCount) {
    markAllReadBtn.addEventListener("click", () => {
      notifItems.forEach((item) => item.classList.remove("unread"));
      notifCount.textContent = "0";
      notifCount.style.display = "none";
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      const value = searchInput.value.trim().toLowerCase();

      bookCards.forEach((card) => {
        const title = (card.dataset.title || "").toLowerCase();
        const author = (card.dataset.author || "").toLowerCase();
        const genre = (card.dataset.genre || "").toLowerCase();

        const isMatch =
          value === "" ||
          title.includes(value) ||
          author.includes(value) ||
          genre.includes(value);

        card.style.display = isMatch ? "flex" : "none";
      });
    });
  }

  bookCards.forEach((card) => {
    card.addEventListener("click", () => {
      openBookModal(card);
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

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeBookModal();
      closeNotifPopup();
    }
  });

  if (analyticsSection && analyticsTrigger && contentArea) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            analyticsSection.classList.add("show");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        root: contentArea,
        threshold: 0.2
      }
    );

    observer.observe(analyticsTrigger);
  }
});