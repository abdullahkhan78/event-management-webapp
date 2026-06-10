// ─────────────────────────────────────────
//  EVENT HORIZON — script.js
// ─────────────────────────────────────────

// ── Initial event data ──
let events = [
  {
    id: 1,
    name: "Annual Tech Summit 2025",
    date: "2025-08-15",
    description: "A premier gathering of tech innovators, engineers, and entrepreneurs to discuss the future of AI and software development."
  },
  {
    id: 2,
    name: "Startup Pitch Night",
    date: "2025-07-20",
    description: "Promising startups pitch their ideas to a panel of investors and industry leaders. Open to the public for networking."
  },
  {
    id: 3,
    name: "UX Design Workshop",
    date: "2025-06-05",
    description: "An intensive one-day hands-on workshop covering user research, wireframing, and prototyping with industry-grade tools."
  },
  {
    id: 4,
    name: "Cloud Computing Bootcamp",
    date: "2025-09-10",
    description: "A three-day deep-dive into AWS, Azure, and Google Cloud with real-world deployment projects and certifications."
  },
  {
    id: 5,
    name: "Open Source Hackathon",
    date: "2025-05-18",
    description: "Collaborate with developers worldwide to build and contribute to open-source projects over 48 hours. Prizes for top teams."
  }
];

let nextId = 6;

// ── Helpers ──

function isToday(dateStr) {
  const today = new Date();
  const d = new Date(dateStr + "T00:00:00");
  return d.toDateString() === today.toDateString();
}

function isPast(dateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(dateStr + "T00:00:00");
  return d < today;
}

function formatDate(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

function sortEvents(arr) {
  return [...arr].sort((a, b) => new Date(a.date) - new Date(b.date));
}

function showWarning(msg) {
  const box = document.getElementById("warningBox");
  const text = document.getElementById("warningText");
  text.textContent = msg;
  box.classList.remove("hidden");
  setTimeout(() => box.classList.add("hidden"), 3500);
}

// ── Render ──

function renderEvents(list) {
  const container = document.getElementById("eventList");
  const empty = document.getElementById("emptyState");
  const total = document.getElementById("eventTotal");

  container.innerHTML = "";

  if (list.length === 0) {
    empty.classList.remove("hidden");
    total.textContent = "0 events";
    return;
  }

  empty.classList.add("hidden");
  total.textContent = `${list.length} event${list.length !== 1 ? "s" : ""}`;

  list.forEach(ev => {
    const past = isPast(ev.date);
    const card = document.createElement("div");
    card.className = `event-card${past ? " past" : ""}`;
    card.setAttribute("data-id", ev.id);

    card.innerHTML = `
      <div class="card-top">
        <span class="event-name">${escapeHTML(ev.name)}</span>
        <span class="event-badge ${past ? "badge-past" : "badge-upcoming"}">
          ${past ? "Past" : "Upcoming"}
        </span>
      </div>
      <div class="event-date">
        <span class="date-icon">📅</span>
        ${formatDate(ev.date)}
      </div>
      <p class="event-desc">${escapeHTML(ev.description)}</p>
      <button class="btn-delete" onclick="deleteEvent(${ev.id})">Delete</button>
    `;

    container.appendChild(card);
  });
}

// ── Escape HTML to prevent XSS ──
function escapeHTML(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// ── Add Event ──
function addEvent() {
  const name = document.getElementById("eventName").value.trim();
  const date = document.getElementById("eventDate").value;
  const desc = document.getElementById("eventDesc").value.trim();

  if (!name && !date && !desc) {
    showWarning("All fields are required — please fill in the event name, date, and description.");
    return;
  }
  if (!name) { showWarning("Event name is required."); return; }
  if (!date) { showWarning("Event date is required."); return; }
  if (!desc) { showWarning("Event description is required."); return; }

  const newEvent = { id: nextId++, name, date, description: desc };
  events.push(newEvent);
  events = sortEvents(events);

  // Clear form
  document.getElementById("eventName").value = "";
  document.getElementById("eventDate").value = "";
  document.getElementById("eventDesc").value = "";
  document.getElementById("warningBox").classList.add("hidden");

  // Re-apply current search filter
  filterEvents();

  // Scroll to newly added card after render
  setTimeout(() => {
    const card = document.querySelector(`.event-card[data-id="${newEvent.id}"]`);
    if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
  }, 100);
}

// ── Delete Event ──
function deleteEvent(id) {
  events = events.filter(ev => ev.id !== id);
  filterEvents();
}

// ── Search / Filter ──
function filterEvents() {
  const query = document.getElementById("searchInput").value.toLowerCase().trim();
  const countEl = document.getElementById("searchCount");

  let filtered = sortEvents(events);

  if (query) {
    filtered = filtered.filter(ev =>
      ev.name.toLowerCase().includes(query) ||
      ev.date.includes(query) ||
      formatDate(ev.date).toLowerCase().includes(query)
    );
    countEl.textContent = `${filtered.length} result${filtered.length !== 1 ? "s" : ""}`;
  } else {
    countEl.textContent = "";
  }

  renderEvents(filtered);
}

// ── Init ──
document.addEventListener("DOMContentLoaded", () => {
  // Set footer year
  document.getElementById("footerYear").textContent = new Date().getFullYear();

  // Allow Enter key on form inputs
  ["eventName", "eventDate", "eventDesc"].forEach(id => {
    document.getElementById(id).addEventListener("keydown", e => {
      if (e.key === "Enter" && id !== "eventDesc") addEvent();
    });
  });

  // Initial render (sorted)
  events = sortEvents(events);
  filterEvents();
});
