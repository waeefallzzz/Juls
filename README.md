# Daylight • 2027

Open **index.html** in a browser. No install, build, or internet connection is required.

Click the yearly word or Settings to change the name and theme word. Use the date arrows to move one day, or choose a month in Year overview and select a date. Today returns to the current local date, limited to January 1 through December 31, 2027.

- Priority, tasks, habit checkmarks, and journal entries belong to the selected date. Calendar dots indicate days with entries.
- Habit names, goals, and notes apply across the year. Removing a habit also removes its history after confirmation.
- Use Set or Add to commit a list entry. Journal and notes save as you type.

## Project structure

| File | Responsibility |
| --- | --- |
| index.html | App shell, navigation, and settings dialog |
| style.css | Theme, typography, and responsive layouts |
| assets/valley.svg | Editable landscape |
| js/model.js | Date calculations, default profile, and daily data |
| js/app.js | View functions, event handling, and persistence |
| tests/model.test.js | Calendar and data tests |

Run `node --test tests/model.test.js` with Node.js to test the data model.

## Storage

The planner uses the browser's localStorage key `daylight.2027.v1`. Keep the file in the same location and use the same browser profile. File storage behavior varies by browser. Private browsing, clearing browser data, or moving the file can cause loss of access to entries. There is no account, backup, or device sync.
