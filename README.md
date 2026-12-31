# Daylight • 2027

[Open Daylight](https://julsplanner.vercel.app/) or open **index.html** locally. No installation or build step is needed.

![Daylight planner with a girl reading at a window](Daylight-preview.png)

Click the yearly word or Settings to change the name and theme word. Use the date arrows to move one day, or choose a month in Year overview and select a date. Today returns to the current local date, limited to January 1 through December 31, 2027.

- Priority, tasks, habit checkmarks, and journal entries belong to the selected date. Calendar dots indicate days with entries.
- Each month has its own check-in. Select **Begin** or **Review** to record a focus and reflection. Clearing both fields and saving removes the check-in.
- Each day turns a page in the illustrated book. January 1 is page 1 and December 31 is page 365. Tap the book to advance one day or drag the page slider to jump to another date.
- The streak counts consecutive days ending on the selected date with a completed priority, task, or habit.
- Habit names, goals, and notes apply across the year. Removing a habit also removes its history after confirmation.
- Use Set or Add to commit a list entry. Journal and notes save as you type.
- Choose a face beside Daily journal to record a mood. Select it again to clear it.
- Open Journal, Tasks or Habits to switch dates with the seven-day strip. In the journal, tap the writing prompt to rotate suggestions. The word count and save status sit below the page.
- Close a panel with the × button or Escape to return to the dashboard on the selected date.
- Swipe across the scenery to change dates on a phone. On a keyboard use the left and right arrows outside of controls.
- Select Glow, Rain, Snow or Stars to change the scenery. Settings can pause motion. The planner also respects the device's reduced motion preference.
- Start a 5, 15, 25 or 50 minute focus timer from the sidebar or clock icon. Close the timer panel to keep planning. Keep the page open to continue the timer.

## Reading

Open **Reading** in the sidebar or use the bookshelf shortcut under the greeting. Add a title, total pages and your current page. Author, rating and notes are optional. Page 0 puts a book on **Want to read**. Select **Start reading** or **Update page** to save your place. Saving the last page moves the book to **Finished**.

Your bookshelf is independent of the story calendar. Changing the planner date never changes your reading progress. Books, notes and ratings are saved locally and included in JSON backups.

## Reminders

Use the bell in the header to schedule a one-time, daily or weekly reminder. The bell beside a task or daily priority links the reminder to the item. Completing or deleting that item cancels its alarm.

- Set a local date and time, or use a quick time button. Snooze a due reminder for ten minutes or dismiss it to advance to the next occurrence.
- In-planner alerts work without permission. Select **Enable** in Reminders to request browser notifications on a supported device. A test alert confirms the setting. Browser notifications can include the reminder text and focus timer completions.
- Keep the page open. Inactive tabs can delay alerts. Missed reminders appear when you reopen the planner. To use your calendar for alerts with the page closed, choose **Save to calendar** and import the downloaded ICS file. Review alert settings in the calendar app. Calendar copies are independent of the planner.
- JSON backups include reminders. Notification permission and alert preferences stay on each device.

## Project structure

| File | Responsibility |
| --- | --- |
| index.html | App shell, navigation, and settings dialog |
| style.css | Theme, typography, responsive layouts, and the mint, blue, violet, and pink palette |
| assets/window.svg | Illustrated window and skyline |
| js/reader-art.js | Animated reader, book and cat |
| js/reading.js and reading.css | Bookshelf, progress tracking and reading nook layout |
| js/model.js | Date calculations, default profile, and daily data |
| js/app.js | View functions, event handling, and persistence |
| js/experience.js | Weather canvas, confetti and focus timer |
| js/reminders.js | Reminder scheduling, snoozes, calendar files and browser notification preferences |
| notification-worker.js | Notification clicks on supported browsers |
| reminders.css | Reminder controls and paper texture |
| experience.css | Interactive controls, animation and responsive adjustments |
| tests/model.test.js | Calendar and data tests |
| tests/responsive.cjs | Browser tests for responsive layouts, navigation and saving entries |

Run `node --test tests/model.test.js` with Node.js to test the data model.

Run `node tests/responsive.cjs` with Node.js 22 or later to check the local planner in a fresh, temporary browser profile. The script uses Microsoft Edge on Windows by default. Set `CHROME_PATH` to another Chromium executable to use it instead. Set `QA_SHOTS=1` to save sample screenshots in your system's temporary folder.

## Storage

The planner uses browser localStorage. Entries are separate for the local file and the published site. No account or automatic sync is provided. Private browsing, clearing browser data, or moving the local file can cause loss of access to entries.

To move your planner, open **Settings → Export JSON** in the original browser, then use **Settings → Import JSON** in the destination browser. Import replaces the destination planner after confirmation. The backup contains your personal entries in plain text. Keep it private and out of the GitHub repository.

## Deployment

The Vercel project julsplanner is linked to this repository. The Publish Daylight workflow also targets GitHub Pages on pushes to main. The planner uses relative paths for all assets.
