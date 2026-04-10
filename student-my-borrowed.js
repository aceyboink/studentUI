document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("borrowedList");
  const searchInput = document.getElementById("searchInput");
  const totalBorrowedCount = document.getElementById("totalBorrowedCount");
  const overdueCount = document.getElementById("overdueCount");

  const bellBtn = document.getElementById("bellBtn");
  const notifPopup = document.getElementById("notifPopup");
  const markAllReadBtn = document.getElementById("markAllReadBtn");
  const notifItems = document.querySelectorAll(".notif-item");
  const notifCount = document.getElementById("notifCount");

  const DB_KEY = "shelfsnapDB";

  function safeGetDB() {
    try {
      if (typeof getDB === "function") {
        const db = getDB();
        if (db && typeof db === "object") {
          db.borrowed = Array.isArray(db.borrowed) ? db.borrowed : [];
          return db;
        }
      }
    } catch (error) {
      console.warn("getDB() fallback used:", error);
    }

    let fallback = {};
    try {
      fallback = JSON.parse(localStorage.getItem(DB_KEY)) || {};
    } catch (error) {
      fallback = {};
    }

    fallback.borrowed = Array.isArray(fallback.borrowed) ? fallback.borrowed : [];
    return fallback;
  }

  function normalizeText(value) {
    return String(value || "").toLowerCase().trim();
  }

  function escapeHtml(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function seedInitialRowsIfNeeded() {
    const db = safeGetDB();

    if (db.borrowed.length > 0) return;

    const initialRows = [
      {
        id: "seed-1",
        title: "He's into Her",
        author: "Author Name",
        status: "borrowed",
        borrowedDate: "03/28/26",
        dueDate: "04/04/26",
        days: "5 Days"
      },
      {
        id: "seed-2",
        title: "Introduction to Algorithms",
        author: "Thomas H. Cormen",
        status: "overdue",
        borrowedDate: "03/23/26",
        dueDate: "03/28/26",
        days: "-1 Days",
        penalty: "PHP 10.00",
        totalPenalty: "PHP 10.00"
      },
      {
        id: "seed-3",
        title: "The Great Gatsby",
        author: "F. Scott Fitzgerald",
        status: "returned",
        borrowedDate: "03/18/26",
        dueDate: "03/24/26"
      }
    ];

    db.borrowed = initialRows;
    if (typeof saveDB === "function") {
      saveDB(db);
    } else {
      localStorage.setItem(DB_KEY, JSON.stringify(db));
    }
  }

  function getStatusMarkup(book) {
    const status = normalizeText(book.status);

    if (status === "overdue") {
      return `
        <span class="status overdue">Overdue</span>
        <small>Penalty: ${escapeHtml(book.penalty || "PHP 10.00")}</small>
        <small>Total: ${escapeHtml(book.totalPenalty || "PHP 10.00")}</small>
      `;
    }

    if (status === "returned") {
      return `
        <span class="status returned">Returned</span>
        <small>Completed return</small>
      `;
    }

    if (status === "pending") {
      return `
        <span class="status pending">Pending Approval</span>
        <small>Waiting for librarian approval</small>
      `;
    }

    if (status === "approved" || status === "ready for pickup") {
      return `
        <span class="status borrowed">Approved</span>
        <small>Ready for pickup</small>
      `;
    }

    return `
      <span class="status borrowed">Borrowed</span>
      <small>Days Remaining: ${escapeHtml(book.days || "—")}</small>
    `;
  }

  function getRowClass(book) {
    return normalizeText(book.status) === "overdue"
      ? "borrow-row overdue-highlight"
      : "borrow-row";
  }

  function render() {
    const db = safeGetDB();
    const query = normalizeText(searchInput?.value);

    const books = db.borrowed.filter((book) => {
      const searchable = [
        book.title,
        book.author,
        book.status,
        book.borrowedDate,
        book.dueDate,
        book.days
      ]
        .join(" ")
        .toLowerCase();

      return !query || searchable.includes(query);
    });

    container.innerHTML = "";

    if (books.length === 0) {
      container.innerHTML = `
        <div class="no-results-card">
          <h3>No borrowed materials found</h3>
          <p>Try another search or submit a new borrow request.</p>
        </div>
      `;
    } else {
      books.forEach((book) => {
        const row = document.createElement("div");
        row.className = getRowClass(book);

        row.innerHTML = `
          <div class="cover"></div>

          <div class="book-details">
            <h3>${escapeHtml(book.title)}</h3>
            <p class="author">${escapeHtml(book.author)}</p>

            <div class="meta-pills">
              <span>Date Borrowed: ${escapeHtml(book.borrowedDate || "—")}</span>
              <span>Due: ${escapeHtml(book.dueDate || "—")}</span>
            </div>
          </div>

          <div class="status-side">
            ${getStatusMarkup(book)}
          </div>
        `;

        container.appendChild(row);
      });
    }

    if (totalBorrowedCount) {
      totalBorrowedCount.textContent = db.borrowed.filter(
        (book) => normalizeText(book.status) !== "returned"
      ).length;
    }

    if (overdueCount) {
      overdueCount.textContent = db.borrowed.filter(
        (book) => normalizeText(book.status) === "overdue"
      ).length;
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", render);
  }

  if (bellBtn && notifPopup) {
    bellBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      notifPopup.classList.toggle("hidden");
    });

    document.addEventListener("click", (e) => {
      if (!notifPopup.contains(e.target) && !bellBtn.contains(e.target)) {
        notifPopup.classList.add("hidden");
      }
    });
  }

  if (markAllReadBtn) {
    markAllReadBtn.addEventListener("click", () => {
      notifItems.forEach((item) => item.classList.remove("unread"));
      if (notifCount) {
        notifCount.textContent = "0";
        notifCount.style.display = "none";
      }
    });
  }

  window.addEventListener("storage", () => {
    render();
  });

  seedInitialRowsIfNeeded();
  render();
});