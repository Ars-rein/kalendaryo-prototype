# Kalendaryo · Passport appointment Date & Time screen (IT 114 concept redesign)

High-fidelity, coded prototype of the redesigned **Date and Time Selection** step of the DFA Online
Passport Appointment System. Student concept for IT 114 (Caraga State University CCIS); not an
official DFA website. All slots, dates and phone numbers are sample data.

## Run it
- **Windows:** double-click `start-prototype.bat` (needs Node.js 20.19+ on version 20, or 22.12+; Node 21 is not supported). It opens http://localhost:4173/.
- **Any OS:** `npm install`, then `npm run dev` (editing) or `npm run build && npm run preview`.

Smartwatch adaptation: add `#watch` to the URL, or use the footer link.
Presentation controls (bottom of the page): jump the timer to 2:00, end the hold, show a month
with no slots, reset.

## Modular Design Framework map
| Module | File | Fixes |
|---|---|---|
| 1 Progress Stepper | `src/components/ProgressStepper.jsx` | progress visibility |
| 2 Session Timer Alert | `src/components/SessionTimer.jsx` | P2 · SC 2.2.1 |
| 3 Availability Calendar | `src/components/AvailabilityCalendar.jsx` | P3, P4 · SC 1.4.1, 2.1.1 |
| 4 Time Slot Card (basic unit) | `src/components/TimeSlotGroup.jsx` | P3 · SC 4.1.2, 2.5.8 |
| 5 Summary & Action Panel | `src/components/SummaryPanel.jsx` | P1 · SC 3.3.8 |
| Smartwatch adaptation | `src/components/WatchAdaptation.jsx` | Part 2.4 |

Design tokens (single source of truth, contrast ratios in comments): `src/styles/tokens.css`.
English / Filipino strings: `src/i18n.js`.
