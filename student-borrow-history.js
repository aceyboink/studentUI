document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("historyTableBody");
  const searchInput = document.getElementById("searchInput");
  const emptyState = document.getElementById("emptyState");

  function normalizeStatus(status) {
    return String(status || "pending").toLowerCase();
  }

  function formatDate(dateString) {
    if (!dateString) return "—";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  }

  function getStatusBadge(status) {
    const normalized = normalizeStatus(status);

    if (normalized === "pending") {
      return `<span class="status-badge pending">Pending</span>`;
    }

    if (normalized === "borrowed") {
      return `<span class="status-badge borrowed">Borrowed</span>`;
    }

    if (normalized === "returned") {
      return `<span class="status-badge returned">Returned</span>`;
    }

    if (normalized === "returned-late") {
      return `<span class="status-badge returned-late">Returned Late</span>`;
    }

    return `<span class="status-badge">${status}</span>`;
  }

  function normalizeRecord(item) {
    return {
      id: item.id || "",
      title: item.title || "Untitled",
      author: item.author || "Unknown Author",
      category: item.category || "",
      material: item.material || "",
      dueDate: item.dueDate || "",
      borrowedDate: item.borrowedAt || item.borrowedDate || "",
      returnedDate: item.returnedAt || item.returnedDate || "",
      status: normalizeStatus(item.status)
    };
  }

  function buildRecords() {
    const db = getDB(); // ✅ USE GLOBAL

    const borrowedRecords = (db.borrowed || []).map(normalizeRecord);
    const historyRecords = (db.history || []).map(normalizeRecord);

    const combined = [...borrowedRecords, ...historyRecords];
    const unique = new Map();

    combined.forEach((item) => {
      const key = [
        item.id,
        item.title,
        item.borrowedDate,
        item.status,
        item.returnedDate
      ].join("|");

      if (!unique.has(key)) {
        unique.set(key, item);
      }
    });

    return Array.from(unique.values()).sort((a, b) => {
      return new Date(b.borrowedDate) - new Date(a.borrowedDate);
    });
  }

  function render() {
    if (!container) return;

    const keyword = (searchInput?.value || "").toLowerCase();
    let records = buildRecords();

    if (keyword) {
      records = records.filter((item) =>
        item.title.toLowerCase().includes(keyword) ||
        item.author.toLowerCase().includes(keyword) ||
        formatDate(item.borrowedDate).toLowerCase().includes(keyword) ||
        formatDate(item.returnedDate).toLowerCase().includes(keyword) ||
        item.status.toLowerCase().includes(keyword)
      );
    }

    container.innerHTML = "";

    if (records.length === 0) {
      emptyState?.classList.remove("hidden");
      return;
    }

    emptyState?.classList.add("hidden");

    records.forEach((item) => {
      const status = normalizeStatus(item.status);
      const canReborrow = status === "returned" || status === "returned-late";

      const row = document.createElement("tr");

      row.innerHTML = `
        <td>${item.title}</td>
        <td>${formatDate(item.borrowedDate)}</td>
        <td>${canReborrow ? formatDate(item.returnedDate) : "—"}</td>
        <td>${getStatusBadge(item.status)}</td>
        <td>
          ${
            canReborrow
              ? `<button class="reborrow-btn" data-id="${item.id}">Re-borrow</button>`
              : `<span class="action-placeholder">—</span>`
          }
        </td>
      `;

      container.appendChild(row);
    });

    bindReborrowButtons();
  }

  function bindReborrowButtons() {
    document.querySelectorAll(".reborrow-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        const db = getDB();

        const sourceItem = db.history.find(
          (item) => String(item.id) === String(id)
        );

        if (!sourceItem) return;

        const alreadyActive = db.borrowed.some(
          (item) =>
            String(item.id) === String(id) &&
            ["pending", "borrowed"].includes(normalizeStatus(item.status))
        );

        if (alreadyActive) {
          alert("Already requested or borrowed.");
          return;
        }

        const newRequest = {
          ...sourceItem,
          borrowedAt: new Date().toISOString(),
          status: "pending"
        };

        db.borrowed.push(newRequest);
        db.history.unshift({ ...newRequest, returnedAt: "" });

        saveDB(db);
        render();
      });
    });
  }

  searchInput?.addEventListener("input", render);

  render();
});