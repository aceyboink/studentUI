document.addEventListener("DOMContentLoaded", () => {
  const returnList = document.getElementById("returnList");
  const returnBtn = document.getElementById("returnSelectedBtn");
  const modal = document.getElementById("successModal");
  const modalMessage = document.getElementById("modalMessage");
  const modalTitleText = document.getElementById("modalTitleText");
  const closeSuccessModal = document.getElementById("closeSuccessModal");
  const selectedCount = document.getElementById("selectedCount");
  const actionNote = document.getElementById("actionNote");
  const searchInput = document.getElementById("searchInput");

  const LEGACY_QUEUE_KEY = "catalogBorrowQueue";

  function safeParse(key) {
    try {
      return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
      return [];
    }
  }

  function generateId(book) {
    const raw = `${book.title || ""}-${book.author || ""}-${book.material || book.genre || ""}`;
    return raw.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  }

  function normalizeLegacyBook(book) {
    const rawStatus = String(book.status || "").toLowerCase();

    return {
      id: book.id || generateId(book),
      title: book.title || "Untitled Material",
      author: book.author || "Unknown Author",
      category: book.category || "",
      material: book.material || book.genre || "",
      subject: book.subject || book.category || "",
      description: book.description || "",
      dueDate: book.dueDate || book.due || "",
      borrowedAt: book.borrowedAt || book.borrowedDate || new Date().toISOString(),
      returnedAt: book.returnedAt || book.returnedDate || "",
      status:
        rawStatus === "returned"
          ? "returned"
          : rawStatus === "pending"
          ? "pending"
          : "borrowed"
    };
  }

  function migrateLegacyQueueToDB() {
    const db = getDB();
    const legacyQueue = safeParse(LEGACY_QUEUE_KEY);

    if (!Array.isArray(legacyQueue) || legacyQueue.length === 0) {
      return;
    }

    legacyQueue.forEach((item) => {
      const normalized = normalizeLegacyBook(item);

      const exists = (db.borrowed || []).some(
        (book) => String(book.id || generateId(book)) === String(normalized.id)
      );

      if (!exists && normalized.status === "borrowed") {
        db.borrowed.push(normalized);
      }
    });

    saveDB(db);
  }

  function normalizeDate(dateString) {
    if (!dateString) return null;
    const parsed = new Date(dateString);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  function formatDueDate(dateString) {
    const date = normalizeDate(dateString);
    if (!date) return "—";

    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  }

  function isOverdue(dateString) {
    const dueDate = normalizeDate(dateString);
    if (!dueDate) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dueDate.setHours(0, 0, 0, 0);

    return dueDate < today;
  }

  function getBorrowedBooks() {
    migrateLegacyQueueToDB();

    const db = getDB();
    const keyword = (searchInput?.value || "").trim().toLowerCase();

    let books = Array.isArray(db.borrowed) ? db.borrowed : [];

    books = books
      .map(normalizeLegacyBook)
      .filter((book) => book.status === "borrowed");

    if (keyword) {
      books = books.filter((book) => {
        const title = (book.title || "").toLowerCase();
        const author = (book.author || "").toLowerCase();
        const subject = (book.subject || "").toLowerCase();
        const material = (book.material || "").toLowerCase();

        return (
          title.includes(keyword) ||
          author.includes(keyword) ||
          subject.includes(keyword) ||
          material.includes(keyword)
        );
      });
    }

    return books;
  }

  function updateSelectionUI() {
    const checkedBooks = document.querySelectorAll(".book-check:checked");
    const allCards = document.querySelectorAll(".book-card");

    if (selectedCount) {
      selectedCount.textContent = checkedBooks.length;
    }

    if (returnBtn) {
      returnBtn.disabled = checkedBooks.length === 0;
    }

    allCards.forEach((card) => {
      const checkbox = card.querySelector(".book-check");
      card.classList.toggle("selected", checkbox?.checked);
    });

    if (!actionNote) return;

    if (checkedBooks.length === 0) {
      actionNote.textContent = "Select one or more books to return.";
    } else if (checkedBooks.length === 1) {
      actionNote.textContent = "1 material is ready to be returned.";
    } else {
      actionNote.textContent = `${checkedBooks.length} materials are ready to be returned.`;
    }
  }

  function render() {
    if (!returnList) return;

    const books = getBorrowedBooks();
    returnList.innerHTML = "";

    if (books.length === 0) {
      returnList.innerHTML = `<p class="empty-state">No books to return.</p>`;

      if (selectedCount) selectedCount.textContent = "0";
      if (returnBtn) returnBtn.disabled = true;
      if (actionNote) actionNote.textContent = "Select one or more books to return.";
      return;
    }

    books.forEach((book) => {
      const overdue = isOverdue(book.dueDate);
      const statusClass = overdue ? "overdue" : "on-time";
      const statusText = overdue ? "Overdue" : "Borrowed";

      const card = document.createElement("div");
      card.className = "book-card";
      card.dataset.id = book.id;

      card.innerHTML = `
        <label class="select-box">
          <input type="checkbox" class="book-check" data-id="${book.id}" />
          <span></span>
        </label>

        <div class="book-cover"></div>

        <div class="book-info">
          <h3>${book.title}</h3>
          <p>${book.author}</p>
          <div class="book-meta">
            <span class="meta-item">
              <i class="fa-regular fa-calendar"></i>
              Due Date: ${formatDueDate(book.dueDate)}
            </span>
            <span class="status ${statusClass}">${statusText}</span>
          </div>
        </div>
      `;

      returnList.appendChild(card);
    });

    document.querySelectorAll(".book-check").forEach((checkbox) => {
      checkbox.addEventListener("change", updateSelectionUI);
    });

    updateSelectionUI();
  }

  function showModal(message) {
    if (!modal || !modalMessage) return;

    if (modalTitleText) {
      modalTitleText.textContent = "Return Submitted Successfully!";
    }

    modalMessage.textContent = message;
    modal.classList.remove("hidden");
  }

  function hideModal() {
    if (!modal) return;
    modal.classList.add("hidden");
  }

  function returnSelectedBooks() {
    const checked = document.querySelectorAll(".book-check:checked");
    if (checked.length === 0) return;

    const idsToReturn = Array.from(checked).map((cb) => String(cb.dataset.id));
    const db = getDB();

    if (!Array.isArray(db.borrowed)) db.borrowed = [];
    if (!Array.isArray(db.history)) db.history = [];

    const returnedBooks = db.borrowed
      .map(normalizeLegacyBook)
      .filter((book) => idsToReturn.includes(String(book.id)));

    db.borrowed = db.borrowed.filter(
      (book) => !idsToReturn.includes(String(book.id || generateId(book)))
    );

    returnedBooks.forEach((book) => {
      db.history.unshift({
        ...book,
        status: "returned",
        returnedAt: new Date().toISOString()
      });
    });

    saveDB(db);
    render();

    if (returnedBooks.length === 1) {
      showModal("Your selected material has been successfully returned.");
    } else {
      showModal("Your selected materials have been successfully returned.");
    }
  }

  if (returnBtn) {
    returnBtn.addEventListener("click", returnSelectedBooks);
  }

  if (searchInput) {
    searchInput.addEventListener("input", render);
  }

  if (closeSuccessModal) {
    closeSuccessModal.addEventListener("click", hideModal);
  }

  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        hideModal();
      }
    });
  }

  render();
});