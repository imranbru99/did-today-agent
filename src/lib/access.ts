import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import type { SessionUser } from "@/lib/types";
import type { Prisma } from "@prisma/client";

export function seesAllNotes(user: SessionUser) {
  return can(user, "notes.read.all");
}

export function canWriteAllNotes(user: SessionUser) {
  return can(user, "notes.write.all");
}

export function canWriteNotes(user: SessionUser) {
  return can(user, "notes.write.own") || can(user, "notes.write.all");
}

export function canReadNotes(user: SessionUser) {
  return can(user, "notes.read.own") || can(user, "notes.read.all");
}

export function visibleNotes(user: SessionUser, extra: Prisma.DidNoteWhereInput = {}): Prisma.DidNoteWhereInput {
  if (seesAllNotes(user)) return extra;
  return { AND: [{ userId: user.id }, extra] };
}

export function canEditNote(user: SessionUser, ownerId: string) {
  if (canWriteAllNotes(user)) return true;
  return can(user, "notes.write.own") && user.id === ownerId;
}

export function canViewNote(user: SessionUser, ownerId: string) {
  if (seesAllNotes(user)) return true;
  return can(user, "notes.read.own") && user.id === ownerId;
}

export async function resolveOwnerId(actor: SessionUser, requested: string) {
  if (!canWriteAllNotes(actor)) return actor.id;
  const id = requested || actor.id;
  const owner = await prisma.user.findFirst({ where: { id, active: true } });
  return owner?.id ?? null;
}

export async function activePeople() {
  return prisma.user.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });
}

export const noteInclude = {
  user: { select: { id: true, name: true, email: true, notifyOnCount: true } },
} satisfies Prisma.DidNoteInclude;
