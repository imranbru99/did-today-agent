import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { deleteMedia, saveMedia } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Media register" };

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requirePermission("content.write");
  const query = await searchParams;
  const assets = await prisma.mediaAsset.findMany({ orderBy: { name: "asc" } });
  return (
    <>
      <PageIntro
        kicker="Media"
        title="A register, not an upload"
        lede="Paths point at files already in the project. This desk does not accept file uploads."
      />
      <Flash saved={query.saved} error={query.error} />
      <form className="fields" action={saveMedia}>
        <h2>Add a row</h2>
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Path
          <input name="path" required placeholder="/brand/apricot-mark.svg" />
        </label>
        <label>
          Mime
          <input name="mime" defaultValue="image/svg+xml" />
        </label>
        <label>
          Note
          <textarea name="note" />
        </label>
        <button className="btn" type="submit">
          Save row
        </button>
      </form>
      <div className="stack" style={{ marginTop: "1rem" }}>
        {assets.map((asset) => (
          <article key={asset.id} className="sheet">
            <form action={saveMedia} className="fields">
              <input type="hidden" name="id" value={asset.id} />
              <label>
                Name
                <input name="name" defaultValue={asset.name} />
              </label>
              <label>
                Path
                <input name="path" defaultValue={asset.path} />
              </label>
              <label>
                Mime
                <input name="mime" defaultValue={asset.mime} />
              </label>
              <label>
                Note
                <textarea name="note" defaultValue={asset.note} />
              </label>
              <button className="btn" type="submit">
                Update
              </button>
            </form>
            <form action={deleteMedia}>
              <input type="hidden" name="id" value={asset.id} />
              <label className="check">
                <input type="checkbox" name="confirm" />
                Confirm removal
              </label>
              <button className="btn btn-ghost" type="submit">
                Remove
              </button>
            </form>
          </article>
        ))}
      </div>
    </>
  );
}
