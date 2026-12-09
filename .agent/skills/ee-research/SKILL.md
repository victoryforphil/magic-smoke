---
name: ee-research
description: Research electronics, KiCad, and firmware questions for Magic Smoke and turn source evidence into reusable teaching notes.
---

# Electronics research

1. Scan [topics.md](../../../docs/topics.md) for an open question. Check existing notes and source captures before starting. For parallel work, agree on topic and output paths so each researcher writes their own note.
2. Pin the device, package, document revision, firmware target, or KiCad version as needed. Start with the device datasheet, reference schematic, application note, or official firmware source. Record the table, figure, file, or release that supports consequential claims.
3. Save the answer in `docs/research/<topic>.research.md` using the [research template](../../../docs/templates/topic.research.md). Lead with the answer, walk through the physical mechanism, and include one concrete prediction or exercise. Identify example values and unresolved questions.
4. For reusable external captures, write original notes in `docs/ext/<source>/<page>.ext.md` and link them in that source's `index.ext.md`. Record the canonical URL, version or page date when known, and date checked. Link redistributed artifacts through the [artifact skill](../eda-artifacts/SKILL.md).
5. Link the finished note from the topic's checkbox and check it off. Add focused follow-up questions as separate bullets. Send the learner-facing lesson the one or two findings that change the design.
