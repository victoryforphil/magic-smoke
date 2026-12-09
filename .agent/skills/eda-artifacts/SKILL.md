---
name: eda-artifacts
description: Save and link Magic Smoke diagrams, teaching demos, measurements, KiCad exports, and licensed external reference files.
---

# EDA artifacts

- Put original diagrams, screenshots, scope captures, demos, or retained exports under `docs/artifacts/<topic-or-board>/`. Put a redistributable external file under `docs/ext/<source>/artifacts/` and retain its license and provenance.
- Link each retained file from a note that answers what it shows and how to open it. For a measurement or export, also record the board revision, source file, date, tool and settings needed to reproduce it. For an external file, record its source URL and version. Use a direct source link when redistribution is unclear.
- Favor text sources and small, inspectable outputs. Keep KiCad board sources in `boards/`. An offline teaching demo should make its model assumptions and units visible and should open from a checkout.
- Use Git LFS selectively for large binary assets that should be versioned and fetched by collaborators. Keep small images, text formats, and reviewable KiCad files in ordinary Git. Track specific paths when introducing LFS so unrelated PDFs or captures are unaffected.
