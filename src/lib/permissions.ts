export const PERMISSIONS = [
  {
    key: "notes.read.own",
    name: "Read own notes",
    description: "View the signed-in person's sentences, places, and week slips.",
  },
  {
    key: "notes.write.own",
    name: "Edit own notes",
    description: "Add, update, and remove the signed-in person's notes.",
  },
  {
    key: "notes.read.all",
    name: "Read every note",
    description: "View notes for every person on this install.",
  },
  {
    key: "notes.write.all",
    name: "Edit every note",
    description: "Add, update, and remove notes for any person.",
  },
  {
    key: "users.read",
    name: "Read accounts",
    description: "View the account directory.",
  },
  {
    key: "users.write",
    name: "Edit accounts",
    description: "Create accounts and update names and contact details. Role changes stay with an admin.",
  },
  {
    key: "users.delete",
    name: "Delete accounts",
    description: "Remove an account and its notes. Admins only. Staff cannot delete users.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change which permissions a role holds. Admins only. Staff cannot edit roles.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the DID_COUNT queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due DID_COUNT jobs and enqueue a week filing.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change install settings, including the didEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit the journal",
    description: "Publish and edit journal posts.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit plans, quotes, and the media register.",
  },
  {
    key: "notifications.read",
    name: "Read all notices",
    description: "View in-app notices across accounts.",
  },
  {
    key: "audit.read",
    name: "Read the audit log",
    description: "View the audit trail.",
  },
  {
    key: "export.notes",
    name: "Export every note",
    description: "Download a CSV of every person's sentences, places, and filed week counts.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages sent from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = ["notes.read.own", "notes.write.own"];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isDeskRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}
