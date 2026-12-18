import "../styles/admin.css";

const loginView = document.getElementById("login-view");
const dashView = document.getElementById("dashboard-view");
const loginForm = document.getElementById("login-form");
const passwordInput = document.getElementById("admin-password");
const loginSubmitBtn = document.getElementById("login-submit");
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
const dashError = document.getElementById("dash-error");
const dashErrorText = document.getElementById("dash-error-text");
const retryDashBtn = document.getElementById("btn-retry-dash");

let currentPage = 1;
let totalPages = 1;
let isSubmitting = false;
let isLoadingVisits = false;
let autoRefreshTimer = null;
const AUTO_REFRESH_MS = 30_000;

function startAutoRefresh() {
  stopAutoRefresh();
  autoRefreshTimer = window.setInterval(() => {
    if (!dashView.hidden && document.visibilityState === "visible" && !isLoadingVisits) {
      loadVisits(currentPage, { silentOn401: true });
    }
  }, AUTO_REFRESH_MS);
}

function stopAutoRefresh() {
  if (autoRefreshTimer !== null) {
    window.clearInterval(autoRefreshTimer);
    autoRefreshTimer = null;
  }
}

function showLoginError(message) {
  loginError.textContent = message;
  loginError.hidden = false;
}

function clearLoginError() {
  loginError.textContent = "";
  loginError.hidden = true;
}

function showDashError(message) {
  if (!dashError || !dashErrorText) return;
  dashErrorText.textContent = message;
  dashError.hidden = false;
  dashError.style.display = "flex";
}

function clearDashError() {
  if (!dashError || !dashErrorText) return;
  dashErrorText.textContent = "";
  dashError.hidden = true;
  dashError.style.display = "none";
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatDateTime(iso) {
  try {
    const formatted = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).format(new Date(iso));
    return `${formatted} IST`;
  } catch {
    return iso;
  }
}

function getDeviceIconSvg(deviceType) {
  if (deviceType === "Mobile") {
    return `<svg class="device-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>`;
  }
  if (deviceType === "Tablet") {
    return `<svg class="device-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>`;
  }
  return `<svg class="device-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="2" y1="20" x2="22" y2="20"/></svg>`;
}

function formatLocation(city, country) {
  const c = String(city || "").trim();
  const co = String(country || "").trim();
  const hasCity = c && c !== "Unknown";
  const hasCountry = co && co !== "Unknown";
  if (hasCity && hasCountry) return `${c}, ${co}`;
  if (hasCity) return c;
  if (hasCountry) return co;
  return "Unknown";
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

async function loadVisits(page = 1, { silentOn401 = false } = {}) {
  if (isLoadingVisits) return false;
  isLoadingVisits = true;
  if (refreshBtn) refreshBtn.disabled = true;
  if (retryDashBtn) retryDashBtn.disabled = true;
  currentPage = page;
  const params = new URLSearchParams({
    page: String(currentPage),
    limit: "20",
  });
  if (filterSearch.value.trim()) params.set("search", filterSearch.value.trim());
  if (filterDevice.value) params.set("device", filterDevice.value);
  if (filterFrom.value) params.set("from", filterFrom.value);
  if (filterTo.value) params.set("to", filterTo.value);

  try {
    const res = await fetch(`/api/admin/visits?${params.toString()}`, {
      credentials: "same-origin",
      cache: "no-store",
    });

    if (res.status === 401) {
      stopAutoRefresh();
      dashView.hidden = true;
      loginView.hidden = false;
      if (!silentOn401) {
        showLoginError("Session could not be established. Please check ADMIN_SESSION_SECRET and cookies.");
      }
      return false;
    }

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      loginView.hidden = true;
      dashView.hidden = false;
      const detail = err.code || err.upstreamStatus ? ` (${err.code || `upstream ${err.upstreamStatus}`})` : "";
      showDashError(`${err.error || `Unable to load analytics (HTTP ${res.status})`}${detail}.`);
      return false;
    }

    const data = await res.json();

    clearDashError();
    loginView.hidden = true;
    dashView.hidden = false;
    startAutoRefresh();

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
        <td><span class="badge-device">${getDeviceIconSvg(v.device_type)}${escapeHtml(v.device_type)}</span></td>
        <td class="device-model-cell">${escapeHtml(v.device_model || "Unknown Model")}</td>
        <td>${escapeHtml(v.browser)}</td>
        <td>${escapeHtml(v.os)}</td>
        <td>${escapeHtml(formatLocation(v.city, v.country))}</td>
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
  } catch {
    if (!dashView.hidden || !silentOn401) {
      loginView.hidden = true;
      dashView.hidden = false;
      showDashError("Network error while loading analytics. Please click Retry.");
    }
    return false;
  } finally {
    isLoadingVisits = false;
    if (refreshBtn) refreshBtn.disabled = false;
    if (retryDashBtn) retryDashBtn.disabled = false;
  }
}

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (isSubmitting) return;

  clearLoginError();
  const password = passwordInput.value;

  if (!password) {
    showLoginError("Please enter the admin password.");
    passwordInput.focus();
    return;
  }

  isSubmitting = true;
  loginSubmitBtn.disabled = true;
  const originalLabel = loginSubmitBtn.textContent;
  loginSubmitBtn.textContent = "Signing in…";

  try {
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      cache: "no-store",
      body: JSON.stringify({ password }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      showLoginError(err.error || `Sign in failed (HTTP ${res.status}).`);
      return;
    }

    const loaded = await loadVisits(1, { silentOn401: false });
    if (loaded) {
      passwordInput.value = "";
    }
  } catch {
    showLoginError("Unable to reach the login service. Please check your connection.");
  } finally {
    isSubmitting = false;
    loginSubmitBtn.disabled = false;
    loginSubmitBtn.textContent = originalLabel;
  }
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
retryDashBtn?.addEventListener("click", () => loadVisits(currentPage));
prevPageBtn.addEventListener("click", () => {
  if (currentPage > 1) loadVisits(currentPage - 1);
});
nextPageBtn.addEventListener("click", () => {
  if (currentPage < totalPages) loadVisits(currentPage + 1);
});

logoutBtn.addEventListener("click", async () => {
  stopAutoRefresh();
  await fetch("/api/admin/logout", {
    method: "POST",
    credentials: "same-origin",
    cache: "no-store",
  }).catch(() => {});
  dashView.hidden = true;
  loginView.hidden = false;
  clearLoginError();
  passwordInput.value = "";
});

// Check existing session on initial load
loadVisits(1, { silentOn401: true });
