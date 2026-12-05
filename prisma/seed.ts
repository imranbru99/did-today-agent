import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/db";
import { countLine, DID_COUNT } from "../src/lib/filing";
import { addDays, todayKey, weekEndKey, weekStartKey } from "../src/lib/format";
import { enqueueDidCount, processDueJobs } from "../src/lib/jobs";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";

function article(blocks: string[]) {
  return blocks.join("\n\n");
}

function pickFour(days: string[]) {
  if (days.length < 4) {
    throw new Error(`The current week only has ${days.length} days on or before today. Seed needs four.`);
  }
  if (days.length === 4) return days;
  return [days[0], days[1], days[2], days[days.length - 1]];
}

async function main() {
  await prisma.job.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.weekSlip.deleteMany();
  await prisma.didNote.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();

  const permissionRows = [];
  for (const item of PERMISSIONS) {
    permissionRows.push(await prisma.permission.create({ data: item }));
  }
  const excluded = new Set<string>(STAFF_EXCLUDED);
  const userKeys = new Set<string>(USER_PERMISSIONS);

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Full control of this Did Today install, including role permissions, account deletion, the didEnabled flag, and every note.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Office desk. Read notes, run DID_COUNT, and edit the journal. Cannot edit roles or delete users.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Personal desk. Write one sentence about something the body did, and read the filed week count.",
    },
  });

  await prisma.rolePermission.createMany({
    data: permissionRows.map((permission) => ({ roleId: adminRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => !excluded.has(permission.key))
      .map((permission) => ({ roleId: staffRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => userKeys.has(permission.key))
      .map((permission) => ({ roleId: userRole.id, permissionId: permission.id })),
  });

  const staffPerms = await prisma.rolePermission.findMany({
    where: { roleId: staffRole.id },
    include: { permission: true },
  });
  const staffKeys = new Set(staffPerms.map((row) => row.permission.key));
  if (staffKeys.has("users.delete") || staffKeys.has("roles.write")) {
    throw new Error("Staff must not hold role edit or user delete.");
  }

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@didtoday.test",
      passwordHash: adminHash,
      name: "Nia Calder",
      phone: "415-555-0148",
      address: "18 Apricot Lane, Desk 1",
      roleId: adminRole.id,
    },
  });
  await prisma.user.create({
    data: {
      email: "staff@didtoday.test",
      passwordHash: staffHash,
      name: "Owen Marsh",
      phone: "415-555-0172",
      address: "18 Apricot Lane, Desk 3",
      roleId: staffRole.id,
    },
  });
  const member = await prisma.user.create({
    data: {
      email: "user@didtoday.test",
      passwordHash: userHash,
      name: "Priya Sen",
      phone: "415-555-0194",
      address: "42 Maple Court",
      roleId: userRole.id,
      notifyOnCount: true,
    },
  });

  const today = todayKey();
  const thisWeek = weekStartKey(today);
  const lastWeek = addDays(thisWeek, -7);
  const elapsed: string[] = [];
  for (let offset = 0; offset < 7; offset += 1) {
    const key = addDays(thisWeek, offset);
    if (key <= today) elapsed.push(key);
  }
  const chosen = pickFour(elapsed);
  const sentences = [
    ["I carried the groceries from the car to the kitchen counter.", "kitchen steps"],
    ["I walked to the stop and stood until the bus arrived.", "bus stop"],
    ["I climbed the stairs with the laundry basket in both hands.", "stairwell"],
    ["I reached the mailbox and brought the letters inside.", "mailbox"],
  ] as const;
  const lastSentence = "I opened the gate and walked the dog to the corner.";
  const lastPlace = "corner gate";
  const lastDay = addDays(lastWeek, 2);

  if (lastDay >= thisWeek || lastDay > weekEndKey(lastWeek)) {
    throw new Error("The shelf note must sit entirely inside last week.");
  }

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Did Today" },
      { key: "supportEmail", value: "desk@didtoday.test" },
      { key: "deskName", value: "Apricot desk" },
      { key: "didEnabled", value: "false" },
    ],
  });

  for (let index = 0; index < chosen.length; index += 1) {
    const [sentence, place] = sentences[index];
    await prisma.didNote.create({
      data: { userId: member.id, didOn: chosen[index], sentence, place },
    });
  }
  await prisma.didNote.create({
    data: { userId: member.id, didOn: lastDay, sentence: lastSentence, place: lastPlace },
  });

  const inCurrent = await prisma.didNote.count({
    where: { userId: member.id, didOn: { gte: thisWeek, lte: weekEndKey(thisWeek) } },
  });
  const inLast = await prisma.didNote.count({
    where: { userId: member.id, didOn: { gte: lastWeek, lte: weekEndKey(lastWeek) } },
  });
  if (inCurrent !== 4 || inLast !== 1) {
    throw new Error(`Expected 4 notes this week and 1 last week. Found ${inCurrent} and ${inLast}.`);
  }

  await enqueueDidCount(admin.id, { userId: member.id, weekKey: thisWeek });
  const skippedRun = await processDueJobs();
  if (skippedRun.skipped !== 1 || skippedRun.completed !== 0) {
    throw new Error(`Seed expected one skip while didEnabled is off. Skipped ${skippedRun.skipped}.`);
  }
  const earlySlips = await prisma.weekSlip.count();
  if (earlySlips !== 0) {
    throw new Error("A skip must not file a week slip.");
  }

  await prisma.setting.update({ where: { key: "didEnabled" }, data: { value: "true" } });
  await enqueueDidCount(admin.id, { userId: member.id, weekKey: thisWeek });
  await enqueueDidCount(admin.id, { userId: member.id, weekKey: lastWeek });
  const filedRun = await processDueJobs();
  if (filedRun.completed !== 2 || filedRun.skipped !== 0) {
    throw new Error(`Seed expected two filed weeks. Completed ${filedRun.completed}, skipped ${filedRun.skipped}.`);
  }

  const currentSlip = await prisma.weekSlip.findUnique({
    where: { userId_weekKey: { userId: member.id, weekKey: thisWeek } },
  });
  const priorSlip = await prisma.weekSlip.findUnique({
    where: { userId_weekKey: { userId: member.id, weekKey: lastWeek } },
  });
  if (!currentSlip || currentSlip.didCount !== 4 || currentSlip.line !== countLine(4) || currentSlip.line !== "4 notes this week") {
    throw new Error(`Current week must file 4 notes this week. Found ${currentSlip?.line ?? "nothing"}.`);
  }
  if (!priorSlip || priorSlip.didCount !== 1 || priorSlip.line !== "1 note this week") {
    throw new Error(`Last week must file 1 note this week on its own slip. Found ${priorSlip?.line ?? "nothing"}.`);
  }
  const notice = await prisma.notification.findFirst({
    where: { userId: member.id, body: { contains: "4 notes this week" } },
  });
  if (!notice) throw new Error("Expected a notice for the current week filing.");

  const jobs = await prisma.job.findMany({ where: { type: DID_COUNT } });
  if (jobs.length !== 3) throw new Error(`Expected three DID_COUNT jobs. Found ${jobs.length}.`);

  await prisma.blogPost.create({
    data: {
      slug: "one-sentence-is-the-whole-note",
      title: "One sentence is the whole note",
      excerpt: "Did Today keeps a single sentence about something the body did. The sentence is the record. The week count comes later.",
      authorName: "Nia Calder",
      published: true,
      publishedAt: new Date("2026-11-04T15:00:00.000Z"),
      content: article([
        "A day on this desk holds one sentence. Priya’s seeded notes are the kind of line the page is for: carried the groceries from the car to the kitchen counter, walked to the stop and stood until the bus arrived, climbed the stairs with the laundry basket, reached the mailbox and brought the letters inside. Each one names an action. None of them asks the desk to judge the day.",
        "The place is a few ordinary words. Kitchen steps, bus stop, stairwell, mailbox. The spelling is yours. If you write stairwell on Thursday and stairwell again next month, the places page groups those notes because the words match. The desk does not translate them into a chart.",
        "One person, one note, one day. If the sentence should change, edit that day. A second note on the same day is refused. The limit keeps the week count honest: DID_COUNT is counting notes, so a day should not be able to contribute two.",
        "Did Today does not score a body. There is no scale beside the sentence and no target for the week. When you close the page, the ink is still just the thing that happened.",
      ]),
    },
  });

  await prisma.blogPost.create({
    data: {
      slug: "what-did-count-files",
      title: "What DID_COUNT files",
      excerpt: "The job counts notes dated Monday through Sunday and writes a line such as 4 notes this week. The flag didEnabled decides whether it files or skips.",
      authorName: "Nia Calder",
      published: true,
      publishedAt: new Date("2026-11-18T15:00:00.000Z"),
      content: article([
        "DID_COUNT is a job, not a feeling. It receives a person and a day. It finds the Monday of that week and the Sunday that follows. It counts notes whose dates fall inside that window, then writes the number onto a week slip.",
        "Four notes in the window become the line “4 notes this week.” One note becomes “1 note this week.” A week with no notes can be filed as zero if you enqueue it, and the line says so. The number is the count of sentences. It is not a grade.",
        "The flag didEnabled sits in install settings. While it is off, the job finishes as skipped. No slip is created, and a slip that already exists is left untouched. While it is on, the job files the count and, if the person asked, leaves an in-app notice.",
        "You can run the queue from the office button or with npm run jobs. Both call the same handler. A pending job for the same person and the same Monday is not duplicated.",
      ]),
    },
  });

  await prisma.blogPost.create({
    data: {
      slug: "last-week-stays-on-the-shelf",
      title: "Last week stays on the shelf",
      excerpt: "A note from the previous Monday-to-Sunday window remains readable. It does not raise the current week’s filed count.",
      authorName: "Owen Marsh",
      published: true,
      publishedAt: new Date("2026-11-25T15:00:00.000Z"),
      content: article([
        "The shelf is every note dated before the current Monday. On the seeded desk, that includes a sentence about opening the gate and walking the dog to the corner. The place is corner gate. The note is real. It belongs to last week.",
        "DID_COUNT for the current week does not see it. The current slip files 4 because four other sentences sit between this Monday and this Sunday. Last week can have its own slip. On the seed, that slip reads “1 note this week,” meaning one note inside last week’s own window.",
        "People sometimes worry that an older sentence will be forgotten if it is not in the latest count. The shelf is the answer. Open it when you want the gate, the earlier walk, the day that is no longer this week. The count on the dashboard stays specific to the window it names.",
        "Staff can read the shelf with the rest of the notes. Staff still cannot edit roles and cannot delete users. The sentence on the shelf is a record, not a reason to change someone’s account.",
      ]),
    },
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Lena Ortiz",
        role: "Library page",
        quote: "I write one sentence after I lock the branch. The slip tells me how many notes are in the week, and nobody turns that into a score.",
        sortOrder: 1,
      },
      {
        name: "Samir Patel",
        role: "Bus rider",
        quote: "Walked to the stop is a whole note on my desk. I do not need a second sentence to make the day count.",
        sortOrder: 2,
      },
      {
        name: "June Abebe",
        role: "Neighbor on Maple Court",
        quote: "The apricot page is easy to read at night. I keep the mailbox sentence and leave it there.",
        sortOrder: 3,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Pocket",
        price: "$0",
        period: "month",
        description: "A personal desk for one person who wants a sentence and a week slip.",
        features: "One account\nYour notes and your slips\nCSV of your notes\nDark and light themes",
        highlighted: false,
        sortOrder: 1,
      },
      {
        name: "Household",
        price: "$8",
        period: "month",
        description: "A shared apricot desk for the people in one home, still without a checkout.",
        features: "Several member desks\nA staff reader for the household\nWeek slips for each person\nJournal on the public site",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Office",
        price: "$24",
        period: "month",
        description: "The full install: roles, audit, the DID_COUNT queue, and a CSV of every note.",
        features: "Admin and staff roles\nStaff cannot edit roles or delete users\ndidEnabled flag\nAudit log and job queue",
        highlighted: false,
        sortOrder: 3,
      },
    ],
  });

  await prisma.mediaAsset.createMany({
    data: [
      {
        name: "Apricot mark",
        path: "/brand/apricot-mark.svg",
        mime: "image/svg+xml",
        note: "Ink letter on an apricot tile, used as the desk mark.",
      },
      {
        name: "Week slip",
        path: "/brand/week-slip.svg",
        mime: "image/svg+xml",
        note: "A card that shows the filed count for a Monday-to-Sunday window.",
      },
      {
        name: "Sentence rule",
        path: "/brand/sentence-rule.svg",
        mime: "image/svg+xml",
        note: "A horizontal ink rule used under a sentence on the public pages.",
      },
    ],
  });

  await prisma.contactMessage.create({
    data: {
      name: "Ellis Ward",
      email: "ellis.ward@letters.test",
      subject: "Does last week change the count?",
      message:
        "I wrote about opening the gate last week and about the mailbox this week. I want the shelf to keep the gate and the current slip to ignore it. Can the office confirm that DID_COUNT works that way?",
    },
  });

  const enabled = await prisma.setting.findUnique({ where: { key: "didEnabled" } });
  if (enabled?.value !== "true") throw new Error("Seed must finish with didEnabled on.");
  console.log(
    `Seeded Did Today. Current week ${thisWeek} filed ${currentSlip.didCount}. Last week ${lastWeek} filed ${priorSlip.didCount}.`,
  );
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
