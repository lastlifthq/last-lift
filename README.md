# Last Lift

A workout log for iPhone that shows what you actually lifted last time. You save
workouts as a list of exercises, with no preset reps or weight. When you start one,
each set shows last session's numbers beside empty fields for today.

Everything is stored on the phone. There are no accounts and there is no server.

## Where things are

| Folder | What it does |
| --- | --- |
| `src/data` | The phone's database and every rule about saving. `store.ts` finds the "last time" numbers. |
| `src/logic` | Keypad and formatting rules. |
| `src/screens` | The four screens. |
| `src/ui` | Shared buttons, the keypad and the exercise picker. |
| `tests` | Tests for `data` and `logic`, run against real SQLite. |

## Rules the code keeps

- "Last time" is the newest **finished** session with at least one logged set of that
  exercise, whichever workout it was in.
- Finished sessions are never changed. Saving, adding and removing sets only work on
  the workout in progress.
- Each number is saved as it is typed. An unfinished workout is still there after the
  app closes.
- Deleting a workout or exercise keeps its history.
- Database changes go at the end of the list in `migrations.ts`. Never edit an old entry.

## Later: Whoop

Not built. When it is, it belongs in its own `src/whoop` folder with its own tables.
Sessions already store start and finish times in UTC, which is what's needed to match
them to Whoop workouts, so the logging code shouldn't have to change.

## Running it

Built for Expo SDK 58, the version the App Store's Expo Go runs. On a computer:
`npm install`, then `npm start`. Tests: `npm test`.
