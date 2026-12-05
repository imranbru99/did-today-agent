"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canEditNote, canWriteAllNotes, canWriteNotes, resolveOwnerId } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { weekStartKey } from "@/lib/format";
import { enqueueDidCount, processDueJobs } from "@/lib/jobs";
import type { FormState } from "@/lib/types";
import { noteSurface, parseNote } from "@/lib/validators";
import { requireUser } from "@/server/session";

function refresh() {
  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/notes");
  revalidatePath("/week");
  revalidatePath("/shelf");
  revalidatePath("/places");
  revalidatePath("/slip");
  revalidatePath("/notifications");
  revalidatePath("/admin");
  revalidatePath("/admin/notes");
  revalidatePath("/admin/jobs");
}

async function fileWeeks(actorId: string, userId: string, days: string[]) {
  const weeks = [...new Set(days.map((day) => weekStartKey(day)))];
  for (const weekKey of weeks) {
    await enqueueDidCount(actorId, { userId, weekKey });
  }
  await processDueJobs();
}

export async function saveNote(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  if (!canWriteNotes(actor)) return { error: "Your role cannot edit notes." };

  const parsed = parseNote(formData);
  if (!parsed.ok) return { error: parsed.error };

  const id = String(formData.get("id") || "");
  const surface = noteSurface(formData.get("surface"));
  const ownerId = await resolveOwnerId(actor, String(formData.get("ownerId") || ""));
  if (!ownerId) return { error: "Choose a person who has an active account." };

  const detail = `${parsed.data.didOn}: ${parsed.data.sentence}`;

  try {
    if (id) {
      const existing = await prisma.didNote.findUnique({ where: { id } });
      if (!existing) return { error: "That note is no longer on the desk." };
      if (!canEditNote(actor, existing.userId)) return { error: "You can edit only your own notes." };
      const userId = canWriteAllNotes(actor) ? ownerId : existing.userId;
      const clash = await prisma.didNote.findFirst({
        where: { userId, didOn: parsed.data.didOn, NOT: { id } },
      });
      if (clash) return { error: "That day already has a note. Edit the existing sentence." };
      await prisma.didNote.update({
        where: { id },
        data: { ...parsed.data, userId },
      });
      await writeAudit(actor.id, "note.update", "DidNote", id, detail);
      await fileWeeks(actor.id, userId, [existing.didOn, parsed.data.didOn]);
      if (userId !== existing.userId) await fileWeeks(actor.id, existing.userId, [existing.didOn]);
      refresh();
      redirect(surface === "admin" ? `/admin/notes/${id}?saved=1` : `/notes/${id}?saved=1`);
    }

    const created = await prisma.didNote.create({
      data: { ...parsed.data, userId: ownerId },
    });
    await writeAudit(actor.id, "note.create", "DidNote", created.id, detail);
    await fileWeeks(actor.id, ownerId, [parsed.data.didOn]);
    refresh();
    redirect(surface === "admin" ? `/admin/notes/${created.id}?saved=1` : `/notes/${created.id}?saved=1`);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "That day already has a note. Edit the existing sentence." };
    }
    throw error;
  }
}

export async function deleteNote(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  const surface = noteSurface(formData.get("surface"));
  const note = await prisma.didNote.findUnique({ where: { id } });
  if (!note) redirect(surface === "admin" ? "/admin/notes" : "/notes");
  if (!canEditNote(actor, note.userId)) redirect("/forbidden");
  if (formData.get("confirm") !== "on") {
    redirect(surface === "admin" ? `/admin/notes/${id}?error=confirm` : `/notes/${id}?error=confirm`);
  }
  await prisma.didNote.delete({ where: { id } });
  await writeAudit(actor.id, "note.delete", "DidNote", id, `Removed the note for ${note.didOn}.`);
  await fileWeeks(actor.id, note.userId, [note.didOn]);
  refresh();
  redirect(surface === "admin" ? "/admin/notes?saved=1" : "/notes?saved=1");
}
