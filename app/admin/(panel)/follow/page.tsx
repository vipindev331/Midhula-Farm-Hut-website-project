import { deleteSocialLink, moveSocialLink, saveSocialLink } from "@/app/admin/content-actions";
import {
  deleteButton,
  input,
  loadOrExplain,
  Messages,
  MoveButtons,
  PageHeader,
  Problem,
  smallButton,
} from "@/components/admin/parts";
import { ConfirmButton } from "@/components/admin/ui";
import { platformNames, socialPlatforms } from "@/content/site";
import { requireAdmin } from "@/lib/admin/auth";
import { db } from "@/lib/admin/db";

type LinkRow = { id: string; platform: string; url: string; label: string | null };

function PlatformSelect({ value }: { value?: string }) {
  return (
    <select name="platform" required defaultValue={value ?? ""} className={input}>
      <option value="" disabled>
        Choose…
      </option>
      {socialPlatforms.map((p) => (
        <option key={p} value={p}>
          {platformNames[p]}
        </option>
      ))}
    </select>
  );
}

export default async function FollowUsPage({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const { token } = await requireAdmin();
  const { error, ok } = await searchParams;
  const links = await loadOrExplain(() => db<LinkRow[]>(token, "social_links?select=id,platform,url,label&order=sort_order.asc"));

  return (
    <>
      <PageHeader title="Follow us">
        The round icons under &ldquo;Follow us&rdquo; in the footer of every page. For WhatsApp you can leave the link
        empty to use the WhatsApp number from Site details. For Email, enter the address.
      </PageHeader>
      <Messages error={error} ok={ok} />

      {"problem" in links ? (
        <Problem text={links.problem} />
      ) : (
        <>
          <form action={saveSocialLink} className="card mt-8 grid gap-3 rounded-2xl p-4 sm:grid-cols-[1fr_2fr_1fr_auto] sm:items-end">
            <label className="text-sm">
              <span className="mb-1 block text-mist">Platform *</span>
              <PlatformSelect />
            </label>
            <label className="text-sm">
              <span className="mb-1 block text-mist">Link</span>
              <input name="url" placeholder="https://facebook.com/…" className={input} />
            </label>
            <label className="text-sm">
              <span className="mb-1 block text-mist">Name (optional)</span>
              <input name="label" placeholder="Facebook page" className={input} />
            </label>
            <button type="submit" className="btn btn-primary px-5 py-2.5 text-sm">
              Add link
            </button>
          </form>

          {links.data.length === 0 ? (
            <p className="card mt-6 rounded-2xl p-8 text-center text-mist">No links yet. &ldquo;Follow us&rdquo; is hidden until you add one.</p>
          ) : (
            <ul className="mt-6 space-y-3">
              {links.data.map((l, i) => (
                <li key={l.id} className="card flex flex-wrap items-end gap-3 rounded-2xl p-4">
                  <MoveButtons
                    up={moveSocialLink.bind(null, l.id, "up")}
                    down={moveSocialLink.bind(null, l.id, "down")}
                    first={i === 0}
                    last={i === links.data.length - 1}
                    name={l.label || l.platform}
                  />
                  <form action={saveSocialLink} className="grid min-w-0 flex-1 gap-3 sm:grid-cols-[1fr_2fr_1fr_auto] sm:items-end">
                    <input type="hidden" name="id" value={l.id} />
                    <label className="text-sm">
                      <span className="mb-1 block text-mist">Platform</span>
                      <PlatformSelect value={l.platform} />
                    </label>
                    <label className="text-sm">
                      <span className="mb-1 block text-mist">Link</span>
                      <input
                        name="url"
                        defaultValue={l.url}
                        placeholder={l.platform === "whatsapp" ? "Empty = number from Site details" : ""}
                        className={input}
                      />
                    </label>
                    <label className="text-sm">
                      <span className="mb-1 block text-mist">Name</span>
                      <input name="label" defaultValue={l.label ?? ""} className={input} />
                    </label>
                    <button type="submit" className={smallButton}>
                      Save
                    </button>
                  </form>
                  <form action={deleteSocialLink.bind(null, l.id)}>
                    <ConfirmButton message="Delete this link from Follow us?" className={deleteButton}>
                      Delete
                    </ConfirmButton>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}
