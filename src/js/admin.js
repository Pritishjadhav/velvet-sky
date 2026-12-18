import "../styles/admin.css";

const loginView = document.getElementById("login-view");
const dashView = document.getElementById("dashboard-view");
const loginForm = document.getElementById("login-form");
const passwordInput = document.getElementById("admin-password");
const loginError = document.getElementById("login-error");

const kpiTotal = document.getElementById("kpi-total");
const kpiToday = document.getElementById("kpi-today");
const kpiSessions = document.getElementById("kpi-sessions");
const deviceBreakdownEl = document.getElementById("device-breakdown");

const filterForm = document.getElementById("filter-form");
const filterSearch = document.getElementById("filter-search");
const filterDevice = document.getElementById("filter-device");
const filterFrom = document.getElementById("filter-from");
const filterTo = document.getElementById("filter-to");
const clearBtn = document.getElementById("btn-clear-filters");

const tbody = document.getElementById("visits-tbody");
const emptyState = document.getElementById("empty-state");
const pageInfo = document.getElementById("page-info");
const prevPageBtn = document.getElementById("btn-prev-page");
const nextPageBtn = document.getElementById("btn-next-page");

const refreshBtn = document.getElementById("btn-refresh");
const logoutBtn = document.getElementById("btn-logout");

let currentPage = 1;
let totalPages = 1;

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatDateTime(iso) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function renderDeviceBreakdown(breakdown = {}) {
  const total =
    (breakdown.Mobile || 0) + (breakdown.Desktop || 0) + (breakdown.Tablet || 0) || 1;
  const rows = ["Mobile", "Desktop", "Tablet"].map((type) => {
    const count = breakdown[type] || 0;
    const pct = Math.round((count / total) * 100);
    return `
      <div class="dev-row">
        <span>${type}</span>
        <div class="dev-track"><div class="dev-fill" style="width:${pct}%"></div></div>
        <span>${count} (${pct}%)</span>
      </div>`;
  });
  deviceBreakdownEl.innerHTML = rows.join("");
}

async function loadVisits(page = 1) {
  currentPage = page;
  const params = new URLSearchParams({
    page: String(currentPage),
    limit: "20",
  });
  if (filterSearch.value.trim()) params.set("search", filterSearch.value.trim());
  if (filterDevice.value) params.set("device", filterDevice.value);
  if (filterFrom.value) params.set("from", filterFrom.value);
  if (filterTo.value) params.set("to", filterTo.value);

  const res = await fetch(`/api/admin/visits?${params.toString()}`, {
    credentials: "same-origin",
  });

  if (res.status === 401) {
    dashView.hidden = true;
    loginView.hidden = false;
    return false;
  }

  if (!res.ok) return false;
  const data = await res.json();

  loginView.hidden = true;
  dashView.hidden = false;

  kpiTotal.textContent = String(data.summary?.totalVisitors ?? 0);
  kpiToday.textContent = String(data.summary?.todayVisitors ?? 0);
  kpiSessions.textContent = String(data.summary?.uniqueSessions ?? 0);
  renderDeviceBreakdown(data.summary?.deviceBreakdown);

  const visits = data.visits || [];
  emptyState.hidden = visits.length > 0;
  tbody.innerHTML = visits
    .map(
      (v) => `
      <tr>
        <td>${escapeHtml(formatDateTime(v.visited_at))}</td>
        <td><span class="badge-device">${escapeHtml(v.device_type)}</span></td>
        <td>${escapeHtml(v.browser)} · ${escapeHtml(v.os)}</td>
        <td>${escapeHtml(v.city)}, ${escapeHtml(v.country)}</td>
        <td>${escapeHtml(v.page_path)}</td>
        <td>${escapeHtml(v.referrer)}</td>
      </tr>`
    )
    .join("");

  totalPages = data.pagination?.totalPages || 1;
  pageInfo.textContent = `Page ${currentPage} of ${totalPages} (${data.pagination?.total ?? 0} records)`;
  prevPageBtn.disabled = currentPage <= 1;
  nextPageBtn.disabled = currentPage >= totalPages;
  return true;
}

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginError.hidden = true;

  const res = await fetch("/api/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({ password: passwordInput.value }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    loginError.textContent = err.error || "Invalid password";
    loginError.hidden = false;
    return;
  }

  passwordInput.value = "";
  await loadVisits(1);
});

filterForm.addEventListener("submit", (e) => {
  e.preventDefault();
  loadVisits(1);
});

clearBtn.addEventListener("click", () => {
  filterSearch.value = "";
  filterDevice.value = "";
  filterFrom.value = "";
  filterTo.value = "";
  loadVisits(1);
});

refreshBtn.addEventListener("click", () => loadVisits(currentPage));
prevPageBtn.addEventListener("click", () => {
  if (currentPage > 1) loadVisits(currentPage - 1);
});
nextPageBtn.addEventListener("click", () => {
  if (currentPage < totalPages) loadVisits(currentPage + 1);
});

logoutBtn.addEventListener("click", async () => {
  await fetch("/api/admin/logout", { method: "POST", credentials: "same-origin" });
  dashView.hidden = true;
  loginView.hidden = false;
});

// Check existing session on load
loadVisits(1);
