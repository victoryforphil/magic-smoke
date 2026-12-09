---
title: Magic Smoke project brief
type: prompt
status: active
updated: "2026-12-08"
---

# Magic Smoke project brief

I want this repo to be my workspace for learning electrical engineering and PCB design in KiCad. I usually practice with drone electronics: AM32 brushless ESCs, ArduPilot-compatible flight controllers, and sensor boards based on STM32 or ESP32.

Set up concise READMEs, agent instructions, repo-local skills, and reusable Markdown templates with YAML frontmatter. Use document-type suffixes so agents can find plans, research, tasks, logs, reports, and handoffs with ripgrep. Keep a todo queue linking short kickoff tasks, a research topic backlog, and durable notes and artifacts under `docs/`.

Study AM32's hardware design tutorial and reference designs, ArduPilot board design and porting, and practical KiCad workflows. Save useful source notes under `docs/ext/<source>/` and retain useful datasheets and reference artifacts when redistribution permits. Scout a single-channel AM32 ESC paired with a USB-C STM32F4 or STM32F7 controller. Check which MCU runs each firmware and what the first bench revision needs to demonstrate.

The main loop is hands-on. Rough out a board and guide me through one step at a time. Explain the electrical theory behind each choice and show how to check it. Use diagrams, plots, and small interactive demos where they help. Start by following the STM32F4 datasheet and reference hardware into the theory behind its supply capacitors. Add an interactive learning tree where completing exercises unlocks concepts and project milestones. Keep research questions easy to pick up independently so background work can feed the next lesson.
