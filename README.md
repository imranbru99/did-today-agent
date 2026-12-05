# Did Today

Did Today is an apricot desk for one ordinary sentence about something the body did. Carried the groceries. Walked to the stop. Climbed the stairs with the laundry. The sentence and a short place are the note. One person keeps one note per day.

DID_COUNT files how many of those notes sit in the current week, Monday through Sunday. Four notes in the window file as “4 notes this week.” A note from last week stays on the shelf and does not enter that count. The number is a count of notes. Did Today does not score a body.

The install flag `didEnabled` decides whether the job files or skips. When the flag is off, notes can still be saved and the job records a skip without writing a slip. When the flag is on, the slip stores the count and the line. People who ask for notices see an in-app message when a week is filed.

## Stack

Next.js 15 App Router, TypeScript, Tailwind CSS, ESLint, Prisma with SQLite at `prisma/dev.db`, bcryptjs password hashes, and jose HS256 sessions in an httpOnly cookie. Middleware guards the desk, the office, and the CSV route. There is no Redis, no email delivery, no checkout, no file upload, and no live model.

## Roles

ADMIN, STAFF, and USER. A member writes and reads their own notes. Staff can run the office, including the journal and the job queue. Staff cannot edit roles and cannot delete users. Those refusals live in the server actions, not only in the screens. An admin keeps both permissions, and the role editor will not strip them from ADMIN or grant them to STAFF.

## Jobs

`npm run jobs` processes due DID_COUNT jobs. The office overview and the jobs page each include a button that runs the same handler. Enqueue a person and any day inside the week you want filed. A second pending job for the same person and the same Monday is not added.

## Desk

Today, the note list, this week’s seven days, the shelf, places, slips, CSV, a guide, notices, profile, and preferences. The public site has an about page, a how-it-works page, the sentence, the week count, ordinary examples, features, plans, a journal, FAQ, contact, privacy, terms, a disclaimer, and an accessibility note. Dark and light themes share the apricot ground and ink type.

## Sample accounts

- admin@didtoday.test / Admin12345!
- staff@didtoday.test / Staff12345!
- user@didtoday.test / User12345!

The member account is seeded with four notes in the current week and one note last week. After seeding, the current week slip is filed as 4 and didEnabled is on.

## Scripts

- `npm run dev` starts the app
- `npm run build` builds for production
- `npm run jobs` processes the queue
- `npm run db:seed` loads the sample desk
- `npm run db:migrate` applies Prisma migrations

## Contact
Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99
