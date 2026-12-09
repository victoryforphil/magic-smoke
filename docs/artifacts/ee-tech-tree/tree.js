"use strict";

const STORAGE_KEY = "magic-smoke-tech-tree-v1";
const STAGES = ["Foundations", "Schematic", "Layout & integration", "Bench"];
const STATUS_LABELS = { done: "Complete", ready: "Ready", locked: "Locked" };
const conceptsById = new Map(CONCEPTS.map((concept) => [concept.id, concept]));
const tracksById = new Map(TRACKS.map((track) => [track.id, track]));
const cards = new Map();
const elements = Object.fromEntries(
  Array.from(document.querySelectorAll("[id]"), (element) => [element.id, element]),
);
const stacked = window.matchMedia("(max-width: 1120px)");

let selected = CONCEPTS[0];
let completed = loadProgress();

function pruneProgress(progress) {
  let previousSize;
  do {
    previousSize = progress.size;
    for (const concept of CONCEPTS) {
      if (concept.requires.some((id) => !progress.has(id))) {
        progress.delete(concept.id);
      }
    }
  } while (progress.size !== previousSize);
  return progress;
}

function loadProgress() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    const savedIds = Array.isArray(stored) ? stored.filter((id) => conceptsById.has(id)) : [];
    return pruneProgress(new Set(savedIds));
  } catch {
    elements["storage-note"].textContent = "Progress may be unavailable after closing this page";
    return new Set();
  }
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...completed]));
    elements["storage-note"].textContent = "Saved in this browser";
  } catch {
    elements["storage-note"].textContent = "Progress is available for this visit only";
  }
}

function statusFor(concept) {
  if (completed.has(concept.id)) return "done";
  return concept.requires.every((id) => completed.has(id)) ? "ready" : "locked";
}

function undoPreview(concept) {
  const remaining = new Set(completed);
  remaining.delete(concept.id);
  return pruneProgress(remaining);
}

function selectConcept(concept, showDetails = true) {
  selected = concept;
  render();
  if (showDetails && stacked.matches) {
    elements["detail-title"].focus({ preventScroll: true });
    elements["concept-detail"].scrollIntoView({ block: "start" });
  }
}

function toggleCompletion() {
  switch (statusFor(selected)) {
    case "ready":
      completed.add(selected.id);
      elements.announcement.textContent = `${selected.title} completed.`;
      break;
    case "done": {
      const remaining = undoPreview(selected);
      const reLocked = completed.size - remaining.size - 1;
      completed = remaining;
      elements.announcement.textContent = reLocked
        ? `Completion undone. ${reLocked} dependent concepts locked.`
        : `Completion undone for ${selected.title}.`;
      break;
    }
    default:
      return;
  }
  saveProgress();
  render();
}

function textElement(tag, content, className) {
  const element = document.createElement(tag);
  element.textContent = content;
  if (className) element.className = className;
  return element;
}

function buildMap() {
  for (const track of TRACKS) {
    const lane = document.createElement("section");
    lane.className = `lane track-${track.id}`;
    lane.append(textElement("h3", track.name, "lane-title label"));
    const nodes = document.createElement("div");
    nodes.className = "nodes";

    const trackConcepts = CONCEPTS.filter((concept) => concept.track === track.id);
    trackConcepts.forEach((concept, index) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "node";
      card.setAttribute("aria-controls", "concept-detail");
      const stage = textElement("span", STAGES[index], "node-stage label");
      const label = textElement("span", "");
      const indicator = textElement("span", "", "node-indicator");
      indicator.setAttribute("aria-hidden", "true");
      const status = textElement("span", "", "node-status");
      status.append(indicator, label);
      card.append(
        stage,
        status,
        textElement("strong", concept.title, "node-title"),
        textElement("span", concept.summary, "node-summary"),
      );
      card.addEventListener("click", () => selectConcept(concept));
      cards.set(concept.id, { card, label, indicator });
      nodes.append(card);
    });
    lane.append(nodes);
    elements.lanes.append(lane);
  }

  for (const concept of CONCEPTS) {
    elements["progress-marks"].append(document.createElement("span"));
  }
}

function renderDetail() {
  const status = statusFor(selected);
  elements["concept-detail"].className = `detail-card track-${selected.track}`;
  elements["detail-track"].textContent = tracksById.get(selected.track).name;
  elements["detail-status"].className = `detail-status ${status}`;
  elements["detail-status"].textContent = STATUS_LABELS[status];
  elements["detail-title"].textContent = selected.title;
  elements["detail-description"].textContent = selected.description;
  elements["detail-practice"].textContent = selected.practice;

  elements.requirements.hidden = selected.requires.length === 0;
  elements["detail-requirements"].replaceChildren(...selected.requires.map((id) => {
    const requirement = conceptsById.get(id);
    const state = statusFor(requirement);
    const item = document.createElement("li");
    const button = textElement("button", requirement.title);
    button.type = "button";
    button.addEventListener("click", () => {
      selectConcept(requirement, false);
      elements["detail-title"].focus({ preventScroll: true });
    });
    item.append(button, textElement("span", STATUS_LABELS[state], `requirement-state ${state}`));
    return item;
  }));

  elements["detail-links"].replaceChildren(...selected.links.map(([label, url]) => {
    const item = document.createElement("li");
    const link = textElement("a", label);
    link.href = url;
    item.append(link);
    return item;
  }));

  elements.completion.disabled = status === "locked";
  if (status === "done") {
    const dependents = completed.size - undoPreview(selected).size - 1;
    elements.completion.textContent = dependents > 0
      ? `Undo and reset ${dependents} dependent ${dependents === 1 ? "concept" : "concepts"}`
      : "Undo completion";
  } else {
    elements.completion.textContent = status === "ready"
      ? "Mark practice complete"
      : "Complete prerequisites first";
  }
}

function drawTraces() {
  const canvas = elements.traces;
  if (canvas.getClientRects().length === 0) return;
  const context = canvas.getContext("2d");
  if (!context) return;

  const bounds = canvas.getBoundingClientRect();
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.round(bounds.width * scale);
  canvas.height = Math.round(bounds.height * scale);
  context.scale(scale, scale);
  context.lineWidth = 1.5;

  for (const concept of CONCEPTS) {
    const target = cards.get(concept.id).card.getBoundingClientRect();
    const targetY = target.top - bounds.top + target.height / 2;
    for (const id of concept.requires) {
      const start = cards.get(id).card.getBoundingClientRect();
      const startY = start.top - bounds.top + start.height / 2;
      context.strokeStyle = completed.has(id) ? "#6c987b" : "#405048";
      context.beginPath();
      if (Math.abs(start.left - target.left) < 1) {
        const x = start.left - bounds.left + start.width / 2;
        context.moveTo(x, startY);
        context.lineTo(x, targetY);
      } else {
        const from = start.right - bounds.left;
        const to = target.left - bounds.left;
        const mid = (from + to) / 2;
        context.moveTo(from, startY);
        context.lineTo(mid, startY);
        context.lineTo(mid, targetY);
        context.lineTo(to, targetY);
      }
      context.stroke();
    }
  }
}

function render() {
  for (const concept of CONCEPTS) {
    const { card, label, indicator } = cards.get(concept.id);
    const status = statusFor(concept);
    card.dataset.status = status;
    card.setAttribute("aria-pressed", String(selected === concept));
    card.setAttribute("aria-label", `${concept.title}, ${STATUS_LABELS[status]}`);
    label.textContent = STATUS_LABELS[status];
    indicator.textContent = status === "done" ? "✓" : "";
  }

  const progress = textElement("strong", String(completed.size));
  elements["progress-count"].replaceChildren(progress, ` / ${CONCEPTS.length} concepts`);
  Array.from(elements["progress-marks"].children).forEach((mark, index) => {
    mark.classList.toggle("filled", index < completed.size);
  });
  renderDetail();
  drawTraces();
}

buildMap();
render();
elements.completion.addEventListener("click", toggleCompletion);
new ResizeObserver(drawTraces).observe(elements.map);
