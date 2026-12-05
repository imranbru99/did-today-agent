import { NextResponse } from "next/server";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { weekStartKey } from "@/lib/format";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required", { status: 401 });
  const scope = new URL(request.url).searchParams.get("scope") || "own";
  const all = scope === "all";
  if (all) {
    if (!can(user, "export.notes")) return new NextResponse("Not allowed", { status: 403 });
  } else if (!can(user, "notes.read.own") && !can(user, "notes.read.all")) {
    return new NextResponse("Not allowed", { status: 403 });
  }

  const notes = await prisma.didNote.findMany({
    where: all ? {} : { userId: user.id },
    include: { user: { select: { id: true, name: true, email: true } } },
    orderBy: [{ didOn: "asc" }, { createdAt: "asc" }],
  });
  const slips = await prisma.weekSlip.findMany({
    where: all ? {} : { userId: user.id },
  });
  const slipMap = new Map(slips.map((slip) => [`${slip.userId}:${slip.weekKey}`, slip]));

  const csv = toCsv([
    ["person", "email", "did_on", "sentence", "place", "week_start", "week_count", "week_line"],
    ...notes.map((note) => {
      const weekKey = weekStartKey(note.didOn);
      const slip = slipMap.get(`${note.userId}:${weekKey}`);
      return [
        note.user.name,
        note.user.email,
        note.didOn,
        note.sentence,
        note.place,
        weekKey,
        slip && slip.filed ? slip.didCount : "",
        slip && slip.filed ? slip.line : "",
      ];
    }),
  ]);

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="did-today-notes.csv"',
    },
  });
}
