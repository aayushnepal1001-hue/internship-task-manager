const STORAGE_KEY = "internship-hub-applications";

const seedApplications = [
  { id: crypto.randomUUID(), company: "GitHub", role: "Software Engineering Intern", status: "Interview", deadline: "2026-12-18", url: "https://github.com/careers", updatedAt: "2026-12-10" },
  { id: crypto.randomUUID(), company: "Microsoft", role: "Explore Intern", status: "Applied", deadline: "2026-12-21", url: "https://careers.microsoft.com", updatedAt: "2026-12-09" },
  { id: crypto.randomUUID(), company: "Spotify", role: "Backend Engineering Intern", status: "Saved", deadline: "2027-01-08", url: "https://www.lifeatspotify.com", updatedAt: "2026-12-08" },
  { id: crypto.randomUUID(), company: "Notion", role: "Frontend Engineering Intern", status: "Offer", deadline: "2026-12-15", url: "https://www.notion.com/careers", updatedAt: "2026-12-07" },
  { id: crypto.randomUUID(), company: "Stripe", role: "Software Engineer Intern", status: "Rejected", deadline: "2026-12-12", url: "https://stripe.com/jobs", updatedAt: "2026-12-06" }
];

const list = document.querySelector("#applicationList");
const emptyState = document.querySelector("#emptyState");
const modal = document.querySelector("#applicationModal");
const form = document.querySelector("#applicationForm");
const searchInput = document.querySelector("#searchInput");
const statusFilter = document.querySelector("#statusFilter");

let applications = loadApplications();
let currentView = "all";

function loadApplications() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : seedApplications;
  } catch {
    return seedApplications;
  }
}

function saveApplications() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
}

function formatDate(value) {
  if (!value) return "No date";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(`${value}T12:00:00`));
}

function initials(company) {
  return company.split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
}

function updateStats() {
  document.querySelector("#totalCount").textContent = applications.length;
  document.querySelector("#appliedCount").textContent = applications.filter(item => item.status === "Applied").length;
  document.querySelector("#interviewCount").textContent = applications.filter(item => item.status === "Interview").length;
  document.querySelector("#offerCount").textContent = applications.filter(item => item.status === "Offer").length;
}

function render() {
  const query = searchInput.value.trim().toLowerCase();
  const status = statusFilter.value;

  const filtered = applications.filter(application => {
    const matchesSearch = `${application.company} ${application.role}`.toLowerCase().includes(query);
    const matchesStatus = status === "all" || application.status === status;
    const matchesView = currentView === "all"
      || (currentView === "saved" && application.status === "Saved")
      || (currentView === "applied" && application.status === "Applied");
    return matchesSearch && matchesStatus && matchesView;
  });

  list.innerHTML = filtered.map(application => `
    <article class="application-row">
      <div class="company-role">
        <span class="company-logo">${initials(application.company)}</span>
        <div>
          <strong>${escapeHtml(application.company)}</strong>
          <span>${escapeHtml(application.role)}</span>
        </div>
      </div>
      <span class="status ${application.status.toLowerCase()}">${application.status}</span>
      <time class="date-cell" datetime="${application.deadline}">${formatDate(application.deadline)}</time>
      <span class="date-cell">${formatDate(application.updatedAt)}</span>
      <div class="row-actions">
        ${application.url ? `<a class="icon-button" href="${escapeAttribute(application.url)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${escapeAttribute(application.company)} application">↗</a>` : ""}
        <button class="icon-button delete-button" type="button" data-id="${application.id}" aria-label="Delete ${escapeAttribute(application.company)} application">×</button>
      </div>
    </article>
  `).join("");

  emptyState.hidden = filtered.length !== 0;
  list.hidden = filtered.length === 0;
  updateStats();
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character]);
}

function escapeAttribute(value) {
  return escapeHtml(value);
}

form.addEventListener("submit", event => {
  event.preventMessage?.();
  event.preventDefault();
  const data = new FormData(form);
  applications.unshift({
    id: crypto.randomUUID(),
    company: data.get("company").trim(),
    role: data.get("role").trim(),
    status: data.get("status"),
    deadline: data.get("deadline"),
    url: data.get("url").trim(),
    updatedAt: new Date().toISOString().slice(0, 10)
  });
  saveApplications();
  form.reset();
  modal.close();
  render();
});

list.addEventListener("click", event => {
  const button = event.target.closest(".delete-button");
  if (!button) return;
  applications = applications.filter(application => application.id !== button.dataset.id);
  saveApplications();
  render();
});

document.querySelector("#openModal").addEventListener("click", () => modal.showModal());
document.querySelector("#closeModal").addEventListener("click", () => modal.close());
document.querySelector("#cancelModal").addEvent("close", () => form.reset());
document.querySelector("#cancelModal").addEventListener("click", () => modal.close());

searchInput.addEventListener("input", render);
statusFilter.addEventListener("change", render);

document.querySelectorAll(".nav-item").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    currentView = button.dataset.view;
    render();
  });
});

render();
