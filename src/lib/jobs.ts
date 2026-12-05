import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { DID_COUNT, countLine } from "@/lib/filing";
import { displayDay, isDayKey, weekEndKey, weekStartKey } from "@/lib/format";
import { didEnabled } from "@/lib/settings";

type CountPayload = { userId?: string; weekKey?: string };

export type JobOutcome = { skipped: boolean; message: string };

export function parsePayload(payload: string): CountPayload {
  try {
    const parsed = JSON.parse(payload) as CountPayload;
    return {
      userId: typeof parsed.userId === "string" ? parsed.userId : undefined,
      weekKey: typeof parsed.weekKey === "string" ? parsed.weekKey : undefined,
    };
  } catch {
    return {};
  }
}

export async function applyDidCount(payload: string, actorId: string | null): Promise<JobOutcome> {
  const parsed = parsePayload(payload);
  if (!parsed.userId || !parsed.weekKey || !isDayKey(parsed.weekKey)) {
    throw new Error("DID_COUNT needs a person and a calendar day inside the week.");
  }
  const weekKey = weekStartKey(parsed.weekKey);
  const person = await prisma.user.findUnique({ where: { id: parsed.userId } });
  if (!person) throw new Error("That person is no longer on this install.");

  const enabled = await didEnabled();
  if (!enabled) {
    await writeAudit(
      actorId,
      "count.file.skip",
      "User",
      person.id,
      `Skipped the week of ${weekKey} for ${person.email} because didEnabled is off.`,
    );
    return {
      skipped: true,
      message: `Skipped the week of ${weekKey} for ${person.email} because didEnabled is off. DID_COUNT did not file a count.`,
    };
  }

  const notes = await prisma.didNote.count({
    where: { userId: person.id, didOn: { gte: weekKey, lte: weekEndKey(weekKey) } },
  });
  const line = countLine(notes);
  const slip = await prisma.weekSlip.upsert({
    where: { userId_weekKey: { userId: person.id, weekKey } },
    create: { userId: person.id, weekKey, didCount: notes, line, filed: true, filedAt: new Date() },
    update: { didCount: notes, line, filed: true, filedAt: new Date() },
  });
  if (person.notifyOnCount) {
    await prisma.notification.create({
      data: {
        userId: person.id,
        title: "Week count filed",
        body: `DID_COUNT filed ${line} for the week of ${displayDay(weekKey)}.`,
      },
    });
  }
  await writeAudit(actorId, "count.file", "WeekSlip", slip.id, `Filed "${line}" for ${person.email}, week of ${weekKey}.`);
  return { skipped: false, message: `Filed "${line}" for ${person.email}, week of ${displayDay(weekKey)}.` };
}

async function samePending(userId: string, weekKey: string) {
  const pending = await prisma.job.findMany({
    where: { type: DID_COUNT, status: "pending" },
    select: { payload: true },
  });
  return pending.some((job) => {
    const parsed = parsePayload(job.payload);
    return parsed.userId === userId && parsed.weekKey === weekKey;
  });
}

export async function enqueueDidCount(
  createdById: string,
  payload: { userId: string; weekKey: string },
  runAt = new Date(),
) {
  if (!payload.userId || !isDayKey(payload.weekKey)) return null;
  const weekKey = weekStartKey(payload.weekKey);
  if (await samePending(payload.userId, weekKey)) return null;
  return prisma.job.create({
    data: {
      type: DID_COUNT,
      payload: JSON.stringify({ userId: payload.userId, weekKey }),
      status: "pending",
      runAt,
      createdById,
    },
  });
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0, skipped: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      if (job.type !== DID_COUNT) {
        throw new Error(`No handler is registered for job type ${job.type}.`);
      }
      const outcome = await applyDidCount(job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: {
          status: outcome.skipped ? "skipped" : "completed",
          result: outcome.message.slice(0, 4000),
          lastError: "",
        },
      });
      if (outcome.skipped) summary.skipped += 1;
      else summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}
