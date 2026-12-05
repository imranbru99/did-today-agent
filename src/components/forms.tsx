"use client";

import { useActionState } from "react";
import { changePassword, updateProfile } from "@/server/account-actions";
import { savePost, saveUser } from "@/server/admin-actions";
import { login, register } from "@/server/auth-actions";
import { sendMessage } from "@/server/contact-actions";
import { saveNote } from "@/server/note-actions";
import { todayKey } from "@/lib/format";
import type { FormState, PersonOption } from "@/lib/types";

const initial: FormState = { error: "" };

function Alert({ error }: { error: string }) {
  if (!error) return null;
  return (
    <p className="note-bad" role="alert">
      {error}
    </p>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <input type="hidden" name="next" value={next} />
      <label>
        Email
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required minLength={8} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Checking…" : "Sign in"}
      </button>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" required minLength={2} maxLength={80} />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Opening…" : "Open a desk"}
      </button>
    </form>
  );
}

export function ContactForm({ name, email }: { name: string; email: string }) {
  const [state, action, pending] = useActionState(sendMessage, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" defaultValue={name} required />
      </label>
      <label>
        Email
        <input name="email" type="email" defaultValue={email} required />
      </label>
      <label>
        Subject
        <input name="subject" required minLength={4} maxLength={140} />
      </label>
      <label>
        Message
        <textarea name="message" required minLength={12} maxLength={4000} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send to the desk"}
      </button>
    </form>
  );
}

export function NoteForm({
  note,
  people,
  surface,
  canAssign,
}: {
  note?: { id: string; didOn: string; sentence: string; place: string; userId: string };
  people: PersonOption[];
  surface: "desk" | "admin";
  canAssign: boolean;
}) {
  const [state, action, pending] = useActionState(saveNote, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {note ? <input type="hidden" name="id" value={note.id} /> : null}
      <input type="hidden" name="surface" value={surface} />
      {canAssign ? (
        <label>
          Person
          <select name="ownerId" defaultValue={note?.userId || people[0]?.id || ""}>
            {people.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name} ({person.email})
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <label>
        Day
        <input name="didOn" type="date" required defaultValue={note?.didOn || todayKey()} max={todayKey()} />
      </label>
      <label>
        One sentence
        <textarea
          name="sentence"
          required
          minLength={12}
          maxLength={240}
          defaultValue={note?.sentence || ""}
          placeholder="I walked to the stop and waited for the bus."
        />
      </label>
      <label>
        Place
        <input name="place" required minLength={2} maxLength={48} defaultValue={note?.place || ""} placeholder="bus stop" />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : note ? "Update the note" : "Save the note"}
      </button>
    </form>
  );
}

export function ProfileForm({ name, phone, address }: { name: string; phone: string; address: string }) {
  const [state, action, pending] = useActionState(updateProfile, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" required defaultValue={name} />
      </label>
      <label>
        Phone
        <input name="phone" defaultValue={phone} />
      </label>
      <label>
        Address
        <input name="address" defaultValue={address} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Current password
        <input name="current" type="password" autoComplete="current-password" required />
      </label>
      <label>
        Replacement password
        <input name="replacement" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Change password"}
      </button>
    </form>
  );
}

export function UserForm({
  user,
  roles,
  actorRole,
}: {
  user?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    roleId: string;
    active: boolean;
    notifyOnCount: boolean;
  };
  roles: Array<{ id: string; name: string }>;
  actorRole: string;
}) {
  const [state, action, pending] = useActionState(saveUser, initial);
  const staff = actorRole !== "ADMIN";
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {user ? <input type="hidden" name="id" value={user.id} /> : null}
      <label>
        Name
        <input name="name" required defaultValue={user?.name || ""} />
      </label>
      <label>
        Email
        <input name="email" type="email" required defaultValue={user?.email || ""} />
      </label>
      <label>
        Phone
        <input name="phone" defaultValue={user?.phone || ""} />
      </label>
      <label>
        Address
        <input name="address" defaultValue={user?.address || ""} />
      </label>
      {staff ? (
        <input type="hidden" name="roleId" value={user?.roleId || roles.find((role) => role.name === "USER")?.id || ""} />
      ) : (
        <label>
          Role
          <select name="roleId" defaultValue={user?.roleId || roles.find((role) => role.name === "USER")?.id}>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
        </label>
      )}
      {staff ? <p className="muted">Staff cannot edit roles. New accounts stay on the member role.</p> : null}
      <label>
        Password {user ? <span className="muted">(leave blank to keep the current one)</span> : null}
        <input name="password" type="password" autoComplete="new-password" minLength={user ? undefined : 8} />
      </label>
      <label className="check">
        <input name="active" type="checkbox" defaultChecked={user ? user.active : true} />
        Account is active
      </label>
      <label className="check">
        <input name="notifyOnCount" type="checkbox" defaultChecked={user ? user.notifyOnCount : true} />
        Send an in-app notice when DID_COUNT files a week
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : user ? "Update account" : "Create account"}
      </button>
    </form>
  );
}

export function PostForm({
  post,
}: {
  post?: { id: string; title: string; slug: string; excerpt: string; content: string; authorName: string; published: boolean };
}) {
  const [state, action, pending] = useActionState(savePost, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      <label>
        Title
        <input name="title" required defaultValue={post?.title || ""} />
      </label>
      <label>
        Slug
        <input name="slug" defaultValue={post?.slug || ""} placeholder="leave blank to build one from the title" />
      </label>
      <label>
        Excerpt
        <textarea name="excerpt" required defaultValue={post?.excerpt || ""} />
      </label>
      <label>
        Body
        <textarea name="content" required defaultValue={post?.content || ""} style={{ minHeight: "16rem" }} />
      </label>
      <label>
        Author
        <input name="authorName" defaultValue={post?.authorName || ""} />
      </label>
      <label className="check">
        <input name="published" type="checkbox" defaultChecked={post ? post.published : true} />
        Published
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save post"}
      </button>
    </form>
  );
}
