// Demo wiring for nasheto-tour. The tour itself is obikolka.js (window.Обиколка).
const show = id => {
  for (const s of ["today", "notes", "archive"]) document.getElementById(s).hidden = !(id === "archive" ? s === "archive" : s !== "archive");
  document.querySelectorAll(".tabs button").forEach(b => b.toggleAttribute("aria-current", b.dataset.tab === id));
};
const search = document.getElementById("search");
search.addEventListener("input", () => { const q = search.value.trim().toLowerCase();
  document.querySelectorAll("#notes li").forEach(li => { li.hidden = !!q && !li.textContent.toLowerCase().includes(q); }); });
document.querySelector(".tabs").addEventListener("click", e => { const b = e.target.closest("[data-tab]"); if (b && b.dataset.tab !== "settings") show(b.dataset.tab); });

const steps = () => [
  { to: null, title: "Welcome to Pocket Notes", text: "A 30-second tour of what does what. You can close it any time with × or Esc." },
  { to: "#search", title: "Search", text: "Type a word and only matching notes stay.",
    go: async () => { const s = document.getElementById("search"); s.value = ""; for (const ch of "bank") { s.value += ch; s.dispatchEvent(new Event("input")); await new Promise(r => setTimeout(r, 120)); } } },
  { to: "#today", title: "Today", text: "What is due today, at a glance.", go: async () => { search.value = ""; search.dispatchEvent(new Event("input")); } },
  { to: "#notes", title: "Your notes", text: "Everything you wrote, newest first." },
  { to: "#tab-archive", click: true, title: "Archive", text: "Press Next — the little finger will open the archive for you (navigation only, nothing is saved)." },
  { to: "#archive", title: "The archive", text: "Older notes live here." },
  { to: "#tour", go: async () => show("today"), title: "The tour is always here", text: "Press “i” whenever you want to see it again." },
];
// the module uses Bulgarian field names; map the demo's English ones
const bg = s => s.map(x => ({ към: x.to, заглавие: x.title, текст: x.text, отиди: x.go, цъкни: x.click, място: x.place === "above" ? "горе" : undefined }));
const run = () => window.Обиколка.пусни(bg(steps()), { език: "en" });
document.getElementById("tour").addEventListener("click", run);
document.getElementById("reset").addEventListener("click", () => { localStorage.removeItem("обиколка:demo-1"); location.reload(); });
window.Обиколка.първиПът("demo-1", () => bg(steps()), { език: "en" });
