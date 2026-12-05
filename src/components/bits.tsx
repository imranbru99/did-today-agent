import Link from "next/link";
import { displayDay } from "@/lib/format";
import type { NoteRow } from "@/lib/types";

export function Logo() {
  return (
    <Link href="/" className="brand-lock">
      <span className="mark" aria-hidden="true">
        Dt
      </span>
      Did Today
    </Link>
  );
}

export function PageIntro({ kicker, title, lede }: { kicker: string; title: string; lede?: string }) {
  return (
    <header className="intro">
      <p className="kicker">{kicker}</p>
      <h1>{title}</h1>
      {lede ? <p className="lede">{lede}</p> : null}
    </header>
  );
}

export function Flash({
  saved,
  error,
  processed,
  completed,
  skipped,
  failed,
}: {
  saved?: string;
  error?: string;
  processed?: string;
  completed?: string;
  skipped?: string;
  failed?: string;
}) {
  if (error === "confirm") return <p className="note-bad" role="alert">Tick the confirm box before removing a row.</p>;
  if (error === "self") return <p className="note-bad" role="alert">You cannot delete the account you are signed in with.</p>;
  if (error === "last-admin") return <p className="note-bad" role="alert">Keep at least one admin account.</p>;
  if (error === "description") return <p className="note-bad" role="alert">Write a longer role description.</p>;
  if (error === "admin-lock") {
    return <p className="note-bad" role="alert">The admin role keeps delete-account and edit-role permissions.</p>;
  }
  if (error === "staff-lock") {
    return (
      <p className="note-bad" role="alert">
        Staff cannot edit roles and cannot delete users. Those permissions stay off the staff role.
      </p>
    );
  }
  if (error === "email") return <p className="note-bad" role="alert">Enter a valid support email.</p>;
  if (error === "person") return <p className="note-bad" role="alert">Choose an active person.</p>;
  if (error === "week") return <p className="note-bad" role="alert">Choose a real day inside the week you want filed.</p>;
  if (error === "fields") return <p className="note-bad" role="alert">Check the required fields.</p>;
  if (saved === "queued") return <p className="note-ok" role="status">That DID_COUNT job is already waiting.</p>;
  if (saved && processed) {
    return (
      <p className="note-ok" role="status">
        Processed {processed}. Completed {completed || "0"}. Skipped {skipped || "0"}. Failed {failed || "0"}.
      </p>
    );
  }
  if (saved) return <p className="note-ok" role="status">Saved.</p>;
  return null;
}

export function CountChip({ count }: { count: number }) {
  const unit = count === 1 ? "note" : "notes";
  return (
    <span className="count-chip">
      <b>{count}</b>
      <span>{unit}</span>
    </span>
  );
}

export function PlaceTag({ place }: { place: string }) {
  return <span className="place-tag">{place}</span>;
}

export function NoteTable({ notes, hrefBase, showPerson }: { notes: NoteRow[]; hrefBase: string; showPerson?: boolean }) {
  if (!notes.length) return <p className="muted">No notes on this list yet.</p>;
  return (
    <div className="table-wrap">
      <table className="data">
        <thead>
          <tr>
            <th>Day</th>
            {showPerson ? <th>Person</th> : null}
            <th>Sentence</th>
            <th>Place</th>
          </tr>
        </thead>
        <tbody>
          {notes.map((note) => (
            <tr key={note.id}>
              <td>
                <Link href={`${hrefBase}/${note.id}`}>{displayDay(note.didOn)}</Link>
              </td>
              {showPerson ? <td>{note.user?.name}</td> : null}
              <td>{note.sentence}</td>
              <td>
                <PlaceTag place={note.place} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
