import { useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Background, Controls, Handle, MarkerType, MiniMap, Position, ReactFlow } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import "./tree.css";
import { CONCEPTS, POSITIONS, TRACKS } from "./concepts.js";

const STORAGE_KEY = "magic-smoke-tech-tree-v1";
const START = { id: "start", title: "Start here", summary: "Choose a first exercise", track: "start" };
const TOPICS = [START, ...CONCEPTS];
const BY_ID = new Map(TOPICS.map((topic) => [topic.id, topic]));
const TRACK_NAMES = new Map(TRACKS.map((track) => [track.id, track.name]));
const STATUS_LABELS = { start: "Start", done: "Complete", ready: "Ready", locked: "Locked" };
const ROOTS = CONCEPTS.filter((concept) => concept.requires.length === 0);
const MOBILE = "(max-width: 820px)";

function pruneProgress(progress) {
  let previousSize;
  do {
    previousSize = progress.size;
    for (const concept of CONCEPTS) {
      if (concept.requires.some((id) => !progress.has(id))) progress.delete(concept.id);
    }
  } while (progress.size !== previousSize);
  return progress;
}

function loadProgress() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    const ids = Array.isArray(stored) ? stored.filter((id) => BY_ID.has(id) && id !== START.id) : [];
    return { completed: pruneProgress(new Set(ids)), storageAvailable: true };
  } catch {
    return { completed: new Set(), storageAvailable: false };
  }
}

function getStatus(topic, completed) {
  if (topic === START) return "start";
  if (completed.has(topic.id)) return "done";
  return topic.requires.every((id) => completed.has(id)) ? "ready" : "locked";
}

function TreeNode({ data }) {
  const { topic, active, status, select } = data;
  return (
    <>
      {topic !== START && <Handle type="target" position={Position.Top} />}
      <button
        className={`node nodrag track-${topic.track}`}
        data-status={status}
        type="button"
        aria-label={`${topic.title}, ${STATUS_LABELS[status]}`}
        aria-pressed={active}
        aria-controls="concept-detail"
        onClick={() => select(topic)}
      >
        <span className="node-status">
          <span className="node-indicator" aria-hidden="true">{status === "done" ? "✓" : ""}</span>
          {STATUS_LABELS[status]}
        </span>
        <strong className="node-title">{topic.title}</strong>
        <span className="node-summary">{topic.summary}</span>
      </button>
      <Handle type="source" position={Position.Bottom} />
    </>
  );
}

const nodeTypes = { concept: TreeNode };

function ConceptDetails({ topic, completed, showTopic, toggle, remaining, titleRef, detailRef }) {
  const status = getStatus(topic, completed);
  const dependents = completed.size - remaining.size - 1;
  const completionLabel = {
    locked: "Complete prerequisites first",
    ready: "Mark practice complete",
    done: dependents > 0
      ? `Undo and reset ${dependents} dependent ${dependents === 1 ? "concept" : "concepts"}`
      : "Undo completion",
  };

  return (
    <aside className={`detail-card track-${topic.track}`} id="concept-detail" aria-labelledby="detail-title" ref={detailRef}>
      <div className="detail-header">
        <p className="label">{TRACK_NAMES.get(topic.track) || "Practice guide"}</p>
        <span className={`detail-status ${status}`}>{STATUS_LABELS[status]}</span>
      </div>
      <h2 ref={titleRef} id="detail-title" tabIndex="-1">{topic.title}</h2>
      {topic === START ? (
        <>
          <p>Choose any foundation to start. Complete its exercise and follow the connections to the next concept.</p>
          <ul className="requirements">
            {ROOTS.map((root) => (
              <li key={root.id}>
                <button type="button" onClick={() => showTopic(root)}>{root.title} <span aria-hidden="true">↗</span></button>
                <span className={`requirement-state ${getStatus(root, completed)}`}>{STATUS_LABELS[getStatus(root, completed)]}</span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <p>{topic.description}</p>
          <section className="exercise">
            <h3 className="label">Practice</h3>
            <p>{topic.practice}</p>
          </section>
          {topic.requires.length > 0 && (
            <section>
              <h3 className="label detail-heading">Prerequisites</h3>
              <ul className="requirements">
                {topic.requires.map((id) => {
                  const requirement = BY_ID.get(id);
                  const state = getStatus(requirement, completed);
                  return (
                    <li key={id}>
                      <button type="button" onClick={() => showTopic(requirement)}>{requirement.title}</button>
                      <span className={`requirement-state ${state}`}>{STATUS_LABELS[state]}</span>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
          <ul className="detail-links" aria-label="Resources for this concept">
            {topic.links.map(([label, url]) => <li key={label}><a href={url}>{label}</a></li>)}
          </ul>
          <button type="button" className="completion" disabled={status === "locked"} onClick={toggle}>
            {completionLabel[status]}
          </button>
        </>
      )}
      <a className="back" href="#concept-map">↑ Back to the concept map</a>
    </aside>
  );
}

function makeEdges(selected, completed) {
  return CONCEPTS.flatMap((topic) => {
    const sources = topic.requires.length > 0 ? topic.requires : [START.id];
    return sources.map((source) => {
      const nearby = selected.id === source || selected.id === topic.id;
      const guide = source === START.id;
      const color = nearby ? "#c7dd93" : completed.has(source) ? "#7bb09a" : "#647b6e";
      return {
        id: `${source}-${topic.id}`,
        source,
        target: topic.id,
        type: "smoothstep",
        style: { stroke: color, strokeWidth: nearby ? 2.4 : 1.7, strokeDasharray: guide ? "5 5" : undefined },
        markerEnd: { type: MarkerType.ArrowClosed, width: 12, height: 12, color },
      };
    });
  });
}

function App() {
  const [progress, setProgress] = useState(loadProgress);
  const [selected, setSelected] = useState(START);
  const [announcement, setAnnouncement] = useState("");
  const flow = useRef(null);
  const detailRef = useRef(null);
  const titleRef = useRef(null);
  const { completed, storageAvailable } = progress;
  const remaining = new Set(completed);
  remaining.delete(selected.id);
  pruneProgress(remaining);

  function chooseTopic(topic) {
    setSelected(topic);
    if (window.matchMedia(MOBILE).matches) {
      requestAnimationFrame(() => {
        titleRef.current.focus({ preventScroll: true });
        detailRef.current.scrollIntoView({ block: "start" });
      });
    }
  }

  function locateTopic(topic) {
    setSelected(topic);
    flow.current?.fitView({ nodes: [{ id: topic.id }], maxZoom: 1, duration: 200 });
    requestAnimationFrame(() => titleRef.current.focus({ preventScroll: true }));
  }

  function toggleCompletion() {
    const status = getStatus(selected, completed);
    if (status !== "done" && status !== "ready") return;
    const next = status === "done" ? remaining : new Set([...completed, selected.id]);
    let canSave = true;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
    } catch {
      canSave = false;
    }
    setProgress({ completed: next, storageAvailable: canSave });
    const changed = completed.size - next.size - 1;
    setAnnouncement(status === "ready" ? `${selected.title} completed.`
      : changed > 0 ? `Completion undone. ${changed} dependent concepts locked.`
        : `Completion undone for ${selected.title}.`);
  }

  const nodes = TOPICS.map((topic) => {
    const [x, y] = POSITIONS[topic.id];
    return {
      id: topic.id,
      type: "concept",
      position: { x, y },
      data: { topic, active: selected === topic, status: getStatus(topic, completed), select: chooseTopic },
    };
  });

  return (
    <>
      <section className="intro" aria-labelledby="page-title">
        <div>
          <h1 id="page-title">Electronics <em>tech tree.</em></h1>
          <p>Follow the paths from current loops to a USB-controlled AM32 motor.</p>
        </div>
        <div className="progress-card">
          <p id="progress-count"><strong>{completed.size}</strong> / {CONCEPTS.length} concepts</p>
          <progress value={completed.size} max={CONCEPTS.length} aria-label="Concepts completed" />
          <small>{storageAvailable ? "Saved in this browser" : "Progress is available for this visit only"}</small>
        </div>
      </section>

      <div className="workbench">
        <section className="map-card" id="concept-map" aria-labelledby="map-title">
          <header className="map-header">
            <h2 id="map-title">Concept map</h2>
            <ul className="legend" aria-label="Concept status key">
              <li className="ready">Ready</li><li className="done">Complete</li><li className="locked">Locked</li>
            </ul>
          </header>
          <div className="map">
            <ReactFlow
              nodes={nodes} edges={makeEdges(selected, completed)} nodeTypes={nodeTypes}
              nodesDraggable={false} nodesConnectable={false} nodesFocusable={false}
              edgesFocusable={false} elementsSelectable={false} zoomOnDoubleClick={false}
              minZoom={0.18} maxZoom={1.65} fitView fitViewOptions={{ padding: "22px" }}
              onInit={(instance) => {
                flow.current = instance;
                if (window.matchMedia(MOBILE).matches) {
                  instance.fitView({ nodes: [{ id: START.id }, { id: "kicad" }], maxZoom: 0.95, padding: "20px" });
                }
              }}
              colorMode="dark"
            >
              <Background gap={16} color="#395247" />
              <Controls showInteractive={false} />
              <MiniMap pannable zoomable nodeColor={({ data }) => ({
                start: "#d7eb9f", ready: "#b7e58e", done: "#a0dad1", locked: "#506258",
              })[data.status]} />
            </ReactFlow>
          </div>
        </section>

        <ConceptDetails topic={selected} completed={completed} showTopic={locateTopic} toggle={toggleCompletion}
          remaining={remaining} titleRef={titleRef} detailRef={detailRef} />
      </div>
      <p className="visually-hidden" role="status">{announcement}</p>
    </>
  );
}

createRoot(document.getElementById("app")).render(<App />);
