
const form = document.getElementById("complaintForm");
const list = document.getElementById("complaintList");
const search = document.getElementById("searchInput");

let complaints = JSON.parse(
  localStorage.getItem("campusloopReports") || "[]"
);

// SAVE REPORTS
function saveReports() {
  localStorage.setItem(
    "campusloopReports",
    JSON.stringify(complaints)
  );
}

// UPDATE DASHBOARD COUNTS
function updateStats() {
  document.getElementById("totalCount").textContent =
    complaints.length;

  document.getElementById("pendingCount").textContent =
    complaints.filter(c => c.status === "Pending").length;

  document.getElementById("progressCount").textContent =
    complaints.filter(c => c.status === "In Progress").length;

  document.getElementById("resolvedCount").textContent =
    complaints.filter(c => c.status === "Resolved").length;
}

// SAFE HTML TEXT
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

// RENDER STUDENT TRACKING
function renderComplaints(query = "") {
  const filtered = complaints.filter(c =>
    `${c.name} ${c.category} ${c.location} ${c.description}`
      .toLowerCase()
      .includes(query.toLowerCase())
  );

  if (!filtered.length) {
    list.innerHTML = `
      <div class="empty-state">
        <div>▤</div>
        <h3>${complaints.length ? "No matching reports" : "No reports yet"}</h3>
        <p>${complaints.length ? "Try another search." : "New campus reports will appear here."}</p>
      </div>`;
    return;
  }

  list.innerHTML = filtered.map(c => {
    const statusClass =
      c.status === "Resolved"
        ? "status-resolved"
        : c.status === "In Progress"
        ? "status-progress"
        : "status-pending";

    return `
      <article class="complaint-item">
        <div>
          <h3>${escapeHTML(c.category)} · ${escapeHTML(c.location)}</h3>
          <p>${escapeHTML(c.description)}</p>
          <p>
            By ${escapeHTML(c.name)} ·
            ${escapeHTML(c.department)} ·
            ${escapeHTML(c.date)}
          </p>
          <small>Report ID: CL-${c.id}</small>
        </div>

        <span class="status ${statusClass}">
          ${escapeHTML(c.status)}
        </span>
      </article>
    `;
  }).join("");
}

// TOAST MESSAGE
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = "✓ " + message;
  toast.classList.add("show");

  setTimeout(() => toast.classList.remove("show"), 2600);
}

// SUBMIT COMPLAINT
form.addEventListener("submit", function(event) {
  event.preventDefault();

  const complaint = {
    id: Date.now(),
    name: document.getElementById("studentName").value.trim(),
    department: document.getElementById("department").value,
    category: document.getElementById("category").value,
    location: document.getElementById("location").value.trim(),
    description: document.getElementById("description").value.trim(),
    status: "Pending",
    date: new Date().toLocaleDateString()
  };

  if (
    !complaint.name ||
    !complaint.location ||
    !complaint.description
  ) {
    showToast("Please complete all fields.");
    return;
  }

  complaints.unshift(complaint);

  saveReports();
  updateStats();
  renderComplaints(search.value);
  renderAdminReports();

  form.reset();
  showToast("Report submitted successfully!");

  document.getElementById("tracking")
    .scrollIntoView({ behavior: "smooth" });
});

// SEARCH
search.addEventListener("input", () => {
  renderComplaints(search.value);
});

// ----------------------------------
// CAMPUSLOOP ADMIN PANEL
// ----------------------------------

// CREATE ADMIN BUTTON
const adminButton = document.createElement("button");

adminButton.textContent = "⚙ Admin Panel";
adminButton.id = "adminOpenButton";

adminButton.style.cssText = `
  position:fixed;
  right:22px;
  bottom:22px;
  z-index:999;
  padding:14px 22px;
  border:0;
  border-radius:30px;
  background:linear-gradient(120deg,#9b72e8,#ed83b5);
  color:white;
  font-size:14px;
  font-weight:bold;
  cursor:pointer;
  box-shadow:0 8px 25px #a58bd955;
`;

document.body.appendChild(adminButton);

// CREATE ADMIN MODAL
const adminModal = document.createElement("div");

adminModal.id = "adminModal";

adminModal.style.cssText = `
  display:none;
  position:fixed;
  inset:0;
  z-index:1000;
  background:#25203a88;
  padding:20px;
  overflow-y:auto;
`;

adminModal.innerHTML = `
  <div style="
    max-width:850px;
    margin:35px auto;
    padding:25px;
    border-radius:22px;
    background:#fffaff;
    color:#39334b;
    box-shadow:0 15px 50px #0003;
  ">

    <div style="
      display:flex;
      justify-content:space-between;
      align-items:center;
      gap:12px;
    ">
      <div>
        <h2 style="margin:0;">⚙ CampusLoop Admin</h2>
        <p style="color:#888;">Manage campus complaints</p>
      </div>

      <button id="adminCloseButton" style="
        border:0;
        background:#f5e9fa;
        padding:10px 15px;
        border-radius:12px;
        cursor:pointer;
      ">✕ Close</button>
    </div>

    <div id="adminReports"></div>

  </div>
`;

document.body.appendChild(adminModal);

// ADMIN REPORT LIST
function renderAdminReports() {
  const adminList = document.getElementById("adminReports");

  if (!adminList) return;

  if (complaints.length === 0) {
    adminList.innerHTML = `
      <p style="padding:25px;text-align:center;">
        No complaints submitted yet.
      </p>`;
    return;
  }

  adminList.innerHTML = complaints.map(c => `
    <div style="
      margin:15px 0;
      padding:17px;
      border:1px solid #eee1f4;
      border-radius:15px;
      background:white;
    ">

      <h3>${escapeHTML(c.category)} · ${escapeHTML(c.location)}</h3>

      <p>${escapeHTML(c.description)}</p>

      <p>
        <b>Student:</b> ${escapeHTML(c.name)}
        <br>
        <b>Department:</b> ${escapeHTML(c.department)}
        <br>
        <b>Date:</b> ${escapeHTML(c.date)}
        <br>
        <b>Report ID:</b> CL-${c.id}
      </p>

      <label for="status-${c.id}">
        <b>Update Status:</b>
      </label>

      <select
        id="status-${c.id}"
        class="admin-status-select"
        data-id="${c.id}"
        style="
          display:block;
          width:100%;
          margin-top:8px;
          padding:11px;
          border:1px solid #d9c6ec;
          border-radius:10px;
          background:#faf6ff;
        "
      >
        <option value="Pending" ${c.status === "Pending" ? "selected" : ""}>
          Pending
        </option>

        <option value="In Progress" ${c.status === "In Progress" ? "selected" : ""}>
          In Progress
        </option>

        <option value="Resolved" ${c.status === "Resolved" ? "selected" : ""}>
          Resolved
        </option>
      </select>

    </div>
  `).join("");
}

// OPEN ADMIN PANEL
adminButton.addEventListener("click", () => {
  renderAdminReports();
  adminModal.style.display = "block";
});

// CLOSE ADMIN PANEL
document.getElementById("adminCloseButton")
  .addEventListener("click", () => {
    adminModal.style.display = "none";
  });

// UPDATE COMPLAINT STATUS
adminModal.addEventListener("change", function(event) {
  if (!event.target.classList.contains("admin-status-select")) {
    return;
  }

  const id = Number(event.target.dataset.id);
  const newStatus = event.target.value;

  const complaint = complaints.find(c => c.id === id);

  if (!complaint) return;

  complaint.status = newStatus;

  saveReports();
  updateStats();
  renderComplaints(search.value);

  showToast("Complaint status updated!");
});

// CLOSE WHEN CLICKING OUTSIDE
adminModal.addEventListener("click", function(event) {
  if (event.target === adminModal) {
    adminModal.style.display = "none";
  }
});

// ----------------------------------
// AURORA INTERACTIONS
// ----------------------------------

const aurora = document.createElement("div");
aurora.className = "aurora-glow";
document.body.prepend(aurora);

const revealItems = document.querySelectorAll(
  ".welcome, .stat-card, .panel"
);

revealItems.forEach((item, index) => {
  item.classList.add("reveal-item");
  item.style.animationDelay = `${index * 100}ms`;
});

const greeting = document.querySelector(".topbar .eyebrow");

if (greeting) {
  const hour = new Date().getHours();

  if (hour < 12) {
    greeting.textContent = "GOOD MORNING · YOUR CAMPUS, YOUR VOICE";
  } else if (hour < 17) {
    greeting.textContent = "GOOD AFTERNOON · YOUR CAMPUS, YOUR VOICE";
  } else {
    greeting.textContent = "GOOD EVENING · YOUR CAMPUS, YOUR VOICE";
  }
}

// INITIAL LOAD
updateStats();
renderComplaints();
renderAdminReports();



