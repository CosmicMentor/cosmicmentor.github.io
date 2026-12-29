const map = document.querySelector(".skill-map");
const nodes = Array.from(map.querySelectorAll("[data-skill]"));
const skillAnnouncement = document.getElementById("skill-announcement");
const stack = document.querySelector(".systems-stack");
const layers = Array.from(stack.querySelectorAll(".stack-layer"));
const stackTitle = document.getElementById("stack-skill-title");
const stackSummary = document.getElementById("stack-skill-summary");

function selectSkill(skill, source) {
  let title;
  for (const node of nodes) {
    const selected = node.dataset.skill === skill;
    const panel = document.getElementById(node.getAttribute("aria-controls"));
    node.setAttribute("aria-pressed", String(selected));
    map.querySelector(`[data-edge="${node.dataset.skill}"]`).classList.toggle("active", selected);
    panel.hidden = !selected;

    if (selected) {
      title = panel.querySelector("h3").textContent;
    }
  }

  for (const layer of layers) {
    const selected = layer.dataset.skill === skill;
    layer.setAttribute("aria-pressed", String(selected));
    if (selected) {
      stackTitle.textContent = title;
      stackSummary.textContent = layer.dataset.summary;
    }
  }

  if (source === map) skillAnnouncement.textContent = `${title} details displayed.`;
}

for (const control of [...nodes, ...layers]) {
  control.addEventListener("click", () => selectSkill(control.dataset.skill, control.closest(".skill-map")));
}
selectSkill(nodes[0].dataset.skill);
stack.hidden = false;
map.hidden = false;
document.documentElement.classList.add("has-map");

const localTime = document.getElementById("local-time");
const timeOptions = { timeZone: "Asia/Karachi", hour: "2-digit", minute: "2-digit", hour12: false };
const gujratTime = new Intl.DateTimeFormat("en-GB", timeOptions);

function updateClock() {
  const now = new Date();
  const time = gujratTime.format(now);
  localTime.dateTime = time;
  localTime.textContent = `${time} PKT`;
}
updateClock();
document.getElementById("clock").hidden = false;
setInterval(updateClock, 1000);

const profileUrl = "https://api.github.com/users/CosmicMentor";
const liveCard = document.querySelector(".github-live");
const refresh = document.getElementById("github-refresh");
const status = document.getElementById("github-status");
const repos = document.getElementById("public-repos");
const followers = document.getElementById("followers");
const stackGitHub = document.querySelector(".stack-github");
const stackGitHubStatus = document.getElementById("stack-github-status");
const count = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
let lastUpdated = "";

async function refreshStats() {
  refresh.disabled = true;
  status.dataset.live = "false";
  status.textContent = "Fetching public stats…";
  stackGitHub.dataset.live = "false";
  stackGitHubStatus.textContent = "GitHub · connecting";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(profileUrl, {
      headers: { Accept: "application/vnd.github+json" },
      signal: controller.signal,
      cache: "no-cache"
    });
    if (!response.ok) throw new Error("GitHub response unavailable");
    const profile = await response.json();
    if (!Number.isInteger(profile.public_repos) || !Number.isInteger(profile.followers)) {
      throw new Error("GitHub stats missing");
    }
    repos.textContent = count.format(profile.public_repos);
    followers.textContent = count.format(profile.followers);
    lastUpdated = gujratTime.format(new Date());
    status.dataset.live = "true";
    status.textContent = `Live from GitHub · ${lastUpdated} PKT`;
    stackGitHub.dataset.live = "true";
    stackGitHubStatus.textContent = `GitHub · ${repos.textContent} public repos`;
  } catch {
    status.textContent = lastUpdated
      ? `Refresh unavailable · Last fetched ${lastUpdated} PKT`
      : "Stats unavailable. Try refreshing.";
    stackGitHubStatus.textContent = lastUpdated ? "GitHub · last fetched stats" : "GitHub · stats unavailable";
  } finally {
    clearTimeout(timeout);
    refresh.disabled = false;
  }
}

refresh.addEventListener("click", refreshStats);
liveCard.hidden = false;
refreshStats();
