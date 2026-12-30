# Daylight • 2027

Open **index.html** in a browser. No install, build, or internet connection is required.

Click the yearly word or Settings to change the name and theme word. Use the date arrows to move one day, or choose a month in Year overview and select a date. Today returns to the current local date, limited to January 1 through December 31, 2027.

- Priority, tasks, habit checkmarks, and journal entries belong to the selected date. Calendar dots indicate days with entries.
- Each month has its own check-in. Select **Begin** or **Review** to record a focus and reflection. Clearing both fields and saving removes the check-in.
- The hiker moves with the selected date, from January 1 at the start of the trail to December 31 at the summit. The streak counts consecutive days ending on the selected date with a completed priority, task, or habit.
- Habit names, goals, and notes apply across the year. Removing a habit also removes its history after confirmation.
- Use Set or Add to commit a list entry. Journal and notes save as you type.

## Project structure

| File | Responsibility |
| --- | --- |
| index.html | App shell, navigation, and settings dialog |
| style.css | Theme, typography, responsive layouts, and the mint, blue, violet, and pink palette |
| assets/valley.svg | Editable landscape |
| js/model.js | Date calculations, default profile, and daily data |
| js/app.js | View functions, event handling, and persistence |
| tests/model.test.js | Calendar and data tests |

Run `node --test tests/model.test.js` with Node.js to test the data model.

## Storage

The planner uses the browser's localStorage key `daylight.2027.v1`. Keep the file in the same location and use the same browser profile. File storage behavior varies by browser. Private browsing, clearing browser data, or moving the file can cause loss of access to entries. There is no account, backup, or device sync.
