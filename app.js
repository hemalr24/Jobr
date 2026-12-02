const main = document.querySelector("#main");
const dialog = document.querySelector("#dialog");
const notice = document.querySelector("#notice");
const nav = document.querySelector(".nav");
const defaults = { title: "", city: "", work: "", posted: "" };
const storageKey = "jobr-demo-v1";
let state = {
  profile: { ...demoProfile },
  saved: [],
  skipped: [],
  applications: [assessmentJob]
};
try {
  const stored = JSON.parse(localStorage.getItem(storageKey));
  if (stored) state = { ...state, ...stored };
} catch {
  // The demo works in memory when browser storage is unavailable.
}

let tab = "discover";
let filters = { ...defaults };
let applicationFilter = "";
let noticeTimer;
let drag;
let lastMove;

const icon = (name) => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const html = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

function saveState() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // Browser storage can be disabled even when the page is usable.
  }
}

function clearNotice() {
  clearTimeout(noticeTimer);
  notice.textContent = "";
}

function announce(message) {
  clearNotice();
  notice.textContent = message;
  noticeTimer = setTimeout(clearNotice, 3200);
}

function matchingJobs() {
  return jobs.filter((job) =>
    job.title.toLowerCase().includes(filters.title.toLowerCase())
    && (!filters.city || job.city === filters.city)
    && (!filters.work || job.work === filters.work)
    && (!filters.posted || job.posted <= Number(filters.posted)));
}

function available(job) {
  return !state.skipped.includes(job.id) && !state.saved.includes(job.id)
    && !state.applications.some((application) => application.id === job.id);
}

function options(items, value) {
  return items.map(([key, label]) => `<option value="${key}" ${key === value ? "selected" : ""}>${label}</option>`).join("");
}

function heading(title, button = "") {
  return `<header class="page-heading"><h1 tabindex="-1">${title}</h1>${button}</header>`;
}

function action(name, label, symbol, id) {
  const variant = name === "apply" ? "primary" : "secondary";
  return `<button type="button" class="${variant}" data-action="${name}" data-id="${id}">${icon(symbol)}${label}</button>`;
}

function facts(job) {
  return `<ul class="facts">
    <li class="salary">${icon("cash")}${job.pay}</li>
    <li>${icon("pin")}${job.city} (${job.work})</li>
    <li>${icon("clock")}${job.type}</li>
  </ul>`;
}

function mark(job) {
  return `<span class="company-mark" style="--mark-color:${job.color}" aria-hidden="true">${job.mark}</span>`;
}

function postedText(job) {
  return `Posted ${job.posted} ${job.posted === 1 ? "day" : "days"} ago`;
}

function empty(title, text, button = "") {
  return `<section class="empty"><h2>${title}</h2><p>${text}</p>${button}</section>`;
}

function discover() {
  const matches = matchingJobs();
  const remaining = matches.filter(available);
  const job = remaining[0];
  const count = Object.values(filters).filter(Boolean).length;
  const intro = heading("Discover jobs",
    `<button type="button" class="secondary" data-action="filters">${icon("filter")} Filters${count ? ` (${count})` : ""}</button>`);
  const undo = lastMove
    ? `<button type="button" class="text-button" data-action="undo" title="${lastMove.job.title}">Undo ${lastMove.action}</button>`
    : "";
  const deckMeta = `<div class="deck-meta"><p>${remaining.length} sample ${remaining.length === 1 ? "job" : "jobs"} left</p>${undo}</div>`;
  if (!job) {
    const canRestore = matches.some((match) => state.skipped.includes(match.id));
    if (!matches.length) {
      return intro + empty("No matching jobs", "Clear your filters to see available jobs again.",
        '<button type="button" class="secondary" data-action="clear-filters">Clear filters</button>');
    }
    return intro + (undo ? deckMeta : "") + empty("You’re all caught up",
      canRestore ? "You can revisit jobs you skipped." : "Revisit jobs in Saved or Applications.",
      canRestore ? '<button type="button" class="secondary" data-action="restore">Review skipped jobs</button>' : "");
  }
  return intro + deckMeta + `
    <div class="deck ${remaining.length > 1 ? "stacked" : ""}">
      <article class="job" data-id="${job.id}" aria-labelledby="job-title">
        <span class="gesture" aria-hidden="true"></span>
        <div class="job-body">
          <div class="job-meta">
            <p class="company">${mark(job)}${job.company}</p>
            <p class="posted">${postedText(job)}</p>
          </div>
          <h2 id="job-title">${job.title}</h2>
          ${facts(job)}
          <p class="summary">${job.summary}</p>
          <ul class="skills" aria-label="Key skills">${job.skills.map((skill) => `<li>${skill}</li>`).join("")}</ul>
          <button type="button" class="details-button" data-action="details" data-id="${job.id}">View job details ${icon("chevron")}</button>
        </div>
      </article>
    </div>
    <div class="actions" role="group" aria-label="Job actions">
      ${action("skip", "Skip", "x", job.id)}
      ${action("save", "Save", "bookmark", job.id)}
      ${action("apply", "Review", "file", job.id)}
    </div>
    <p class="hint">Swipe left to skip, right to review.</p>`;
}

function saved() {
  const intro = heading("Saved jobs");
  if (!state.saved.length) {
    return intro + empty("No saved jobs yet", "Save a job from Discover to see it here.",
      '<button type="button" class="primary" data-action="discover">Discover jobs</button>');
  }
  return intro + `<div class="list">${state.saved.map((id) => {
    const job = jobs.find((item) => item.id === id);
    return `<article class="list-item">
      <div class="list-head">${mark(job)}<div><h2>${job.title}</h2><p>${job.company}</p></div></div>
      ${facts(job)}
      <div class="list-actions">
        <button type="button" class="secondary" data-action="details" data-id="${id}">View details</button>
        <button type="button" class="primary" data-action="apply" data-id="${id}">Review application</button>
        <button type="button" class="secondary" data-action="remove" data-id="${id}">Remove</button>
      </div></article>`;
  }).join("")}</div>`;
}

function applications() {
  const list = state.applications
    .filter((item) => !applicationFilter || item.status === applicationFilter)
    .sort((a, b) => Number(b.status === "Assessment") - Number(a.status === "Assessment"));
  return heading("Applications") + `
    <label class="tracker-filter">Status
      <select id="application-filter">${options([["", "All statuses"], ["Submitted", "Submitted"], ["Assessment", "Assessment"]], applicationFilter)}</select>
    </label>
    ${list.length ? `<div class="list">${list.map((item) => {
      const job = item.id === assessmentJob.id ? assessmentJob : jobs.find((listing) => listing.id === item.id) || item;
      const assessment = item.status === "Assessment";
      const nextStep = item.id === assessmentJob.id ? assessmentJob.next : item.next;
      return `<article class="list-item application">
        <div class="application-meta">
          <p class="company">${html(job.company)}</p>
          <span class="status ${assessment ? "assessment" : ""}">${html(item.status)}</span>
        </div>
        <h2>${html(job.title)}</h2>
        ${assessment && nextStep ? `<p class="next-step">${html(nextStep)}</p>` : ""}
      </article>`;
    }).join("")}</div>` : empty("No applications at this stage", "Choose a different status to see more.")}`;
}

function profile() {
  const fields = [["name", "Full name"], ["city", "Preferred location"], ["email", "Email"], ["headline", "Career headline"]];
  return heading("Your profile") + `
    <form id="profile-form">
      ${fields.map(([key, label], index) => `<label ${index < 2 ? 'class="profile-paired"' : ""}>${label}<input name="${key}" required maxlength="100" value="${html(state.profile[key])}" ${key === "email" ? 'type="email"' : ""}></label>`).join("")}
      <label>Resume summary<textarea name="summary" rows="3" maxlength="600" required>${html(state.profile.summary)}</textarea></label>
      ${resumeRow()}
      <div class="form-actions"><button type="submit" class="primary">Save profile</button></div>
    </form>`;
}

function resumeRow() {
  return `<div class="file-row">${icon("file")}<div><strong>${html(state.profile.resume)}</strong><p>Sample resume</p></div></div>`;
}

function render(focus = "") {
  main.innerHTML = { discover, saved, applications, profile }[tab]();
  for (const button of nav.querySelectorAll("button")) {
    if (button.dataset.tab === tab) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  }
  if (focus) (main.querySelector(focus) || main.querySelector("h1")).focus({ preventScroll: true });
}

function openTab(next) {
  clearNotice();
  tab = next;
  render("h1");
  main.scrollTop = 0;
}

function showDialog(title, body, focus = ".icon-button") {
  clearNotice();
  dialog.innerHTML = `<header class="dialog-head"><h2 id="dialog-title" tabindex="-1">${title}</h2>
    <button type="button" class="icon-button" data-action="close" aria-label="Close">${icon("x")}</button></header>${body}`;
  if (!dialog.open) dialog.showModal();
  dialog.querySelector(focus).focus();
}

function showFilters() {
  const cities = [...new Set(jobs.map((job) => job.city))].sort();
  showDialog("Filter jobs", `
    <form id="filter-form">
      <label>Job title<input name="title" value="${html(filters.title)}" placeholder="e.g. Software Engineer" maxlength="80"></label>
      <label>Location<select name="city">${options([["", "Any location"], ...cities.map((city) =>
        [city, city === state.profile.city ? `${city} (profile preference)` : city])], filters.city)}</select></label>
      <label>Work arrangement<select name="work">${options([["", "Any arrangement"], ["Hybrid", "Hybrid"], ["Remote", "Remote"], ["On-site", "On-site"]], filters.work)}</select></label>
      <label>Posted<select name="posted">${options([["", "Any time"], ["3", "Past 3 days"], ["7", "Past week"]], filters.posted)}</select></label>
      <div class="form-actions">
        <button type="button" class="secondary" data-action="reset-filter-fields">Clear fields</button>
        <button type="button" class="secondary" data-action="close">Cancel</button>
        <button type="submit" class="primary">Apply filters</button>
      </div>
    </form>`);
}

function showDetails(job) {
  showDialog(job.title, `<p class="company">${job.company}</p><p class="posted">${postedText(job)}</p>
    <div class="list-actions">${facts(job)}</div>
    <p class="dialog-copy">${job.details}</p>
    <div class="form-actions">
      <button type="button" class="secondary" data-action="close">Back</button>
      <button type="button" class="primary" data-action="apply" data-id="${job.id}">Review application</button>
    </div>`);
}

function review(job) {
  const fromDetails = dialog.open;
  showDialog("Review application", `
    <p class="dialog-copy"><strong>${job.title}</strong><br>${job.company}</p>
    <form id="review-form" data-id="${job.id}">
      ${resumeRow()}
      <p class="applicant">Applying as <strong>${html(state.profile.name)}</strong><br>${html(state.profile.email)}</p>
      <label>Application summary<textarea name="summary" maxlength="600" required>${html(state.profile.summary)}</textarea></label>
      <p class="posted">Sample applications are saved in this browser.</p>
      <div class="form-actions">
        <button type="button" class="secondary" data-action="${fromDetails ? "details" : "close"}" data-id="${job.id}">Back</button>
        <button type="submit" class="primary">Submit application</button>
      </div>
    </form>`);
}

function advance(job, actionName) {
  if (actionName === "apply") {
    review(job);
    return;
  }
  if (actionName === "save") state.saved.push(job.id);
  else state.skipped.push(job.id);
  lastMove = { job, action: actionName };
  saveState();
  announce(actionName === "save" ? "Job added to Saved" : "Job skipped");
  render(`[data-action="${actionName}"]`);
}

function updateFilters(next) {
  clearNotice();
  filters = next;
  lastMove = undefined;
  if (dialog.open) dialog.close();
  render('[data-action="filters"]');
  main.scrollTop = 0;
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const { tab: next, action: command, id } = button.dataset;
  const job = jobs.find((item) => item.id === id);
  if (next) openTab(next);
  if (["skip", "save", "apply"].includes(command) && job) advance(job, command);
  if (command === "details") showDetails(job);
  if (command === "filters") showFilters();
  if (command === "close") dialog.close();
  if (command === "clear-filters") updateFilters({ ...defaults });
  if (command === "reset-filter-fields") {
    for (const [name, value] of Object.entries(defaults)) button.form.elements.namedItem(name).value = value;
  }
  if (command === "undo" && lastMove) {
    const key = lastMove.action === "skip" ? "skipped" : "saved";
    state[key] = state[key].filter((item) => item !== lastMove.job.id);
    lastMove = undefined;
    saveState();
    render('[data-action="details"]');
    announce("Job returned to Discover");
  }
  if (command === "keep-browsing" || command === "view-applications") {
    dialog.close();
    if (command === "view-applications") applicationFilter = "";
    openTab(command === "view-applications" ? "applications" : "discover");
  }
  if (command === "discover") openTab("discover");
  if (command === "restore") {
    state.skipped = state.skipped.filter((skipped) => !matchingJobs().some((item) => item.id === skipped));
    if (lastMove?.action === "skip") lastMove = undefined;
    saveState();
    render("h1");
  }
  if (command === "remove") {
    state.saved = state.saved.filter((savedId) => savedId !== id);
    if (lastMove?.job.id === id) lastMove = undefined;
    saveState();
    render("h1");
    announce("Job removed from Saved");
  }
});

document.addEventListener("change", (event) => {
  if (event.target.id !== "application-filter") return;
  applicationFilter = event.target.value;
  render("#application-filter");
});

dialog.addEventListener("close", () => {
  if (document.activeElement === document.body && dialog.querySelector('[data-action="view-applications"]')) {
    main.querySelector("h1").focus();
  }
});

document.addEventListener("submit", (event) => {
  const form = event.target;
  event.preventDefault();
  const values = Object.fromEntries(new FormData(form));
  if (form.id === "filter-form") {
    updateFilters({ ...values, title: values.title.trim() });
  }
  if (form.id === "profile-form") {
    state.profile = { ...state.profile, ...values };
    saveState();
    announce("Profile saved");
  }
  if (form.id === "review-form") {
    const job = jobs.find((item) => item.id === form.dataset.id);
    if (!job || state.applications.some((item) => item.id === job.id)) return;
    state.applications.unshift({
      id: job.id, title: job.title, company: job.company, summary: values.summary,
      status: "Submitted"
    });
    state.saved = state.saved.filter((savedId) => savedId !== job.id);
    lastMove = undefined;
    saveState();
    showDialog("Application submitted", `
      <p class="dialog-copy"><strong>${job.title}</strong><br>${job.company}</p>
      <div class="form-actions">
        <button type="button" class="secondary" data-action="keep-browsing">Keep browsing</button>
        <button type="button" class="primary" data-action="view-applications">View applications</button>
      </div>`, "#dialog-title");
    render();
  }
});

main.addEventListener("pointerdown", (event) => {
  const card = event.target.closest(".job");
  if (!card || event.button !== 0 || !event.isPrimary || event.target.closest("button")) return;
  drag = { card, pointer: event.pointerId, x: event.clientX, y: event.clientY, active: false };
});

main.addEventListener("pointermove", (event) => {
  if (drag?.pointer !== event.pointerId) return;
  const distance = event.clientX - drag.x;
  if (!drag.active) {
    if (Math.abs(distance) < 9 || Math.abs(distance) < Math.abs(event.clientY - drag.y)) return;
    drag.active = true;
    drag.card.setPointerCapture(event.pointerId);
    drag.card.classList.add("dragging");
  }
  const direction = distance > 0 ? "apply" : "skip";
  drag.card.dataset.direction = Math.abs(distance) > 28 ? direction : "";
  drag.card.querySelector(".gesture").textContent = direction === "apply" ? "Review" : "Skip";
  drag.card.style.transform = `translateX(${distance}px) rotate(${distance / 24}deg)`;
});

function finishDrag(event) {
  if (drag?.pointer !== event.pointerId) return;
  const { card, x, active } = drag;
  drag = undefined;
  card.classList.remove("dragging");
  card.style.transform = "";
  delete card.dataset.direction;
  const distance = event.clientX - x;
  if (event.type === "pointerup" && active && Math.abs(distance) >= 72) {
    advance(jobs.find((job) => job.id === card.dataset.id), distance > 0 ? "apply" : "skip");
  }
}

window.addEventListener("pointerup", finishDrag);
main.addEventListener("pointercancel", finishDrag);
render();
