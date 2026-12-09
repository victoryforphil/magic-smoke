# Magic Smoke

This is a learning repo for KiCad, STM32 and ESP32 boards, AM32 ESCs, ArduPilot hardware, and sensors. The user wants to make and understand design decisions while practicing schematic capture, layout, and bench verification. See the [project brief](docs/kickoff.prompt.md).

## Start here

- Read [project memory](docs/memory/project.memory.md) and the relevant [task](docs/todo.md) before resuming work.
- Read [docs/README.md](docs/README.md) for locations and load the matching [repo skill](.agent/README.md) by opening its `SKILL.md` directly.
- Use [topics.md](docs/topics.md) for independent research and write the resulting notes under `docs/research/`.
- For a board lesson, use [kicad-coaching](.agent/skills/kicad-coaching/SKILL.md). Give the learner one bounded KiCad or bench action, its circuit theory, and an observable check per step.
- Keep KiCad sources under `boards/<board>/` and design notes under `docs/projects/<board>/`. Capture the exact MCU and package, document revision, firmware target, and the evidence behind assumed compatibility before relying on them.
- When asked to `#grill` or `/grill-me`, open [grill-me](.agent/skills/grill-me/SKILL.md) and its [grilling dependency](.agent/skills/grilling/SKILL.md). Use the existing project notes to resolve factual questions before interviewing the user about choices.
- Close substantive sessions with a short [agent log](docs/logs/agent.log.md) entry. Promote recurring lessons into memory or the applicable skill, with links to supporting evidence.
