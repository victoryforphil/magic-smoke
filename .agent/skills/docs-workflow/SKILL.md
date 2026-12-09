---
name: docs-workflow
description: Name and format Magic Smoke Markdown, create kickoff tasks, and maintain the project todo queue.
---

# Documentation and tasks

Name most Markdown under `docs/` by type. Use lower-kebab-case stems. Keep dates in metadata and dated log entries.

| Example | YAML `type` | Location and purpose |
| --- | --- | --- |
| `motor-test.report.md` | `report` | Board project, findings and evidence |
| `rev-a.plan.md` | `plan` | Board project, ordered work and how to verify it |
| `agent.log.md` | `log` | `docs/logs/`, one newest-first list of session outcomes |
| `rev-a.handoff.md` | `handoff` | Board project, current state and where to resume |
| `motor-bench.task.md` | `task` | `docs/tasks/`, a short kickoff with sources and done criteria |
| `loop-inductance.research.md` | `research` | `docs/research/`, a self-contained answer to a question |
| `hardware-design.ext.md` | `external` | `docs/ext/<source>/`, an attributed source capture |
| `project.memory.md` | `memory` | `docs/memory/`, durable decisions and learning preferences |
| `kickoff.prompt.md` | `prompt` | A reusable, self-contained prompt |

`README.md`, `todo.md`, and `topics.md` are navigation entry points. A source index uses `index.ext.md`. Copy a [template](../../../docs/templates/README.md) and populate YAML `title`, `type`, `status`, and `updated` (ISO date). Include `sources` when using external references. Put evidence and document locators beside the claim they support.

```sh
rg --files docs -g '*.task.md' -g '!docs/templates/**'
rg -n 'VCAP' docs -g '*.research.md' -g '*.ext.md'
rg -n '^- \[ \]' docs/todo.md docs/topics.md
```

## Todo and tasks

Use [todo.md](../../../docs/todo.md) as the scan-first queue. Each checkbox links to one task. The task owns its state (`ready`, `in-progress`, `blocked`, or `done`) and any blocker or evidence. Update the checkbox when its done criteria are met.

A task should work as an agent kickoff in a fresh session. Give it one outcome, a short prompt, useful sources, and observable done criteria. Link a separate plan when work requires multiple detailed steps. Track free-standing technical questions in [topics.md](../../../docs/topics.md).
