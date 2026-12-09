---
title: First single-channel AM32 bench prototype plan
type: plan
status: draft
updated: 2026-12-08
---

# First single-channel AM32 bench prototype plan

## Kickoff prompt

Open `docs/projects/am32-single-channel/scout.report.md` in the Magic Smoke repo. Work through the first incomplete phase with the learner. State the theory as a concrete design decision, walk through the KiCad or bench task, and ask the learner to predict the expected reading before checking it. Save the design constraints, pin map and verification evidence alongside the design. Iterate until the phase has evidence or needs a decision or instrument from the learner.

## Phases

| Phase | Learner action | Evidence before advancing |
| --- | --- | --- |
| 0. Establish a baseline | Use an existing AM32 ESC and its documented configurator. Connect a known DShot source. Secure the small motor by its mount and leave the shaft bare. Review emergency power removal. | Record board target, supply limits, low-throttle behavior and command-loss response. |
| 1. Prove USB and command logic | On an F405 development board, get USB CDC enumeration and generate DShot300. Inspect signaling with the ESC disconnected. Test normal command, malformed input, reset, unplug and timeout. | Logic capture of valid output and stop behavior. Verify the idle state before attaching any ESC. |
| 2. Draw the control board | In KiCad, draw and annotate the MCU power/decoupling, clock, SWD, reset/boot, USB-C and ESC interfaces. Match the documentation to the exact package. | Annotated schematic review, clean ERC or documented exceptions, pin map and USB power-state table. |
| 3. Draw the ESC board | Set the intended bench envelope. Start with the reference MCU and sense network. Size driver rail, MOSFETs, input capacitance and debug access from that envelope. Trace each major current loop. | Group B pin-by-pin check, candidate firmware pair, calculations, fail-safe input review, and test-point map. |
| 4. Place, route and inspect | Agree on stack-up. Place the ESC power loops before signal routing. Review USB reference and clearance, gate loops, shunt sensing, copper paths, footprint pin numbering and exposed pads. | ERC/DRC reports, peer review, output files and dimensions opened in a Gerber viewer. |
| 5. Bring up logic and bridge separately | Inspect for shorts and check connector polarity. Power logic first with a current limit and the bridge supply disconnected. Measure rails and current, verify SWD, validate the AM32 application and its settings, and verify reset and gate idle states. Then bring up the bridge with no motor and the lowest validated bus voltage for the chosen circuitry. | Rail readings, SWD and configurator results, verified gate off behavior, return-path review and appropriately probed gate timing. |
| 6. Demonstrate one motor | Fit a mounted, bare-shaft small BLDC. Use a current-limited source and keep an independent power cut-off in reach. Start at the first controlled speed and record bus current, ripple, temperature and stop behavior. | Repeatable spin and stop, command-loss and unplug results, and an issues list with waveforms. |
| 7. Verify ArduPilot interoperability | On a known compatible flight controller, select one DShot-capable output, secure the motor, connect signal/ground and follow the ArduPilot DShot setup. | One documented bench test with observed response and restart/failsafe behavior. |

Stop a powered test on unexpected current, heating, loss of command, abnormal rail excursions or excessive ringing. Remove power and inspect the likely current path before retrying. Use a suitable differential probe for floating gate and phase measurements. A bench supply can current-limit while remaining unable to absorb braking energy. Confirm the bus voltage remains inside the chosen design envelope during stop tests.

## First design conversation

1. Pick the available F405 development board, AM32 ESC, motor, bench supply and oscilloscope or logic analyzer.
2. Draw how USB logic power, motor power and signal ground interact with either side switched off.
3. Choose a single USB command and its timeout. Sketch timing expectations, then observe the result on the isolated output.
4. Redraw the F405 power pins from the data sheet and explain the placement of each nearby capacitor before moving on to USB.

Read the [AM32 hardware walkthrough](../../ext/am32/hardware-design.ext.md) alongside phases 3 and 4 and the [ArduPilot DShot guide](https://ardupilot.org/copter/docs/common-dshot-escs.html) before phase 7.
