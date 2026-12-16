import Image from "next/image";
import {
  deleteInstagramPost,
  moveInstagramPost,
  saveInstagramPost,
  saveInstagramProfile,
} from "@/app/admin/content-actions";
import {
  deleteButton,
  input,
  loadOrExplain,
  Messages,
  MoveButtons,
  PageHeader,
  Problem,
  SectionTitle,
  smallButton,
} from "@/components/admin/parts";
import { PhotoInput } from "@/components/admin/PhotoInput";
import { ConfirmButton } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { db, publicImageUrl } from "@/lib/admin/db";
import { siteFromSettings } from "@/lib/site-content";

type Post = { id: string; url: string; image_path: string | null; alt_text: string; tone: string };

export default async function InstagramAdminPage({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const { token } = await requireAdmin();
  const { error, ok } = await searchParams;
  const site = siteFromSettings(await db<{ key: string; value: string | null }[]>(token, "site_settings?select=key,value"));
  const posts = await loadOrExplain(() =>
    db<Post[]>(token, "instagram_posts?select=id,url,image_path,alt_text,tone&order=sort_order.asc,created_at.asc"),
  );

  return (
    <>
      <PageHeader title="Instagram">
        The &ldquo;From the farm&rdquo; section on the homepage: your profile button and the photo tiles. Each tile opens
        the post you link it to. Square photos look best.
      </PageHeader>
      <Messages error={error} ok={ok} />

      <SectionTitle>Profile</SectionTitle>
      <form action={saveInstagramProfile} className="card mt-3 grid gap-3 rounded-2xl p-4 sm:grid-cols-[1fr_2fr_auto] sm:items-end">
        <label className="text-sm">
          <span className="mb-1 block text-mist">Handle</span>
          <input name="instagram_handle" defaultValue={site.instagram.handle} placeholder="@midhula_farm_hut" className={input} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-mist">Profile link *</span>
          <input name="instagram_url" required defaultValue={site.instagram.url} className={input} />
        </label>
        <button type="submit" className="btn btn-primary px-5 py-2.5 text-sm">
          Save profile
        </button>
      </form>

      <SectionTitle>Posts</SectionTitle>
      {"problem" in posts ? (
        <Problem text={posts.problem} />
      ) : (
        <>
          <form action={saveInstagramPost} className="card mt-3 grid gap-3 rounded-2xl p-4 lg:grid-cols-[2fr_2fr_auto_2fr_auto] lg:items-end">
            <label className="text-sm">
              <span className="mb-1 block text-mist">Post link *</span>
              <input name="url" required placeholder="https://www.instagram.com/p/…" className={input} />
            </label>
            <label className="text-sm">
              <span className="mb-1 block text-mist">What the photo shows</span>
              <input name="alt_text" placeholder="Red dragon guppies in the pond" className={input} />
            </label>
            <label className="text-sm">
              <span className="mb-1 block text-mist">Colour</span>
              <input type="color" name="tone" defaultValue="#a0106e" className="h-10 w-14 rounded-lg border border-line bg-pond p-1" />
            </label>
            <label className="text-sm">
              <span className="mb-1 block text-mist">Photo</span>
              <PhotoInput />
            </label>
            <button type="submit" className="btn btn-primary px-5 py-2.5 text-sm">
              Add post
            </button>
          </form>

          {posts.data.length === 0 ? (
            <p className="card mt-6 rounded-2xl p-8 text-center text-mist">No posts yet. The Instagram section is hidden until you add one.</p>
          ) : (
            <ul className="mt-6 space-y-3">
              {posts.data.map((p, i) => (
                <li key={p.id} className="card flex flex-wrap items-start gap-4 rounded-2xl p-4">
                  <MoveButtons
                    up={moveInstagramPost.bind(null, p.id, "up")}
                    down={moveInstagramPost.bind(null, p.id, "down")}
                    first={i === 0}
                    last={i === posts.data.length - 1}
                    name={p.alt_text || `post ${i + 1}`}
                  />
                  <div
                    className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-line"
                    style={{ background: p.tone }}
                  >
                    {p.image_path ? (
                      <Image src={publicImageUrl(p.image_path)} alt="" fill sizes="96px" className="object-cover" />
                    ) : (
                      <span className="absolute inset-0 grid place-items-center text-center text-[0.65rem] text-white/80">No photo</span>
                    )}
                  </div>
                  <form action={saveInstagramPost} className="grid min-w-0 flex-1 gap-3 md:grid-cols-2">
                    <input type="hidden" name="id" value={p.id} />
                    <label className="text-sm">
                      <span className="mb-1 block text-mist">Post link</span>
                      <input name="url" required defaultValue={p.url} className={input} />
                    </label>
                    <label className="text-sm">
                      <span className="mb-1 block text-mist">What the photo shows</span>
                      <input name="alt_text" defaultValue={p.alt_text} className={input} />
                    </label>
                    <label className="text-sm">
                      <span className="mb-1 block text-mist">{p.image_path ? "Replace photo" : "Add photo"}</span>
                      <PhotoInput />
                    </label>
                    <div className="flex flex-wrap items-end gap-4">
                      <label className="text-sm">
                        <span className="mb-1 block text-mist">Colour</span>
                        <input type="color" name="tone" defaultValue={p.tone} className="h-10 w-14 rounded-lg border border-line bg-pond p-1" />
                      </label>
                      {p.image_path ? (
                        <label className="flex items-center gap-2 pb-2 text-sm text-mist">
                          <input type="checkbox" name="remove_photo" className="accent-magenta" /> Remove photo
                        </label>
                      ) : null}
                      <button type="submit" className={smallButton}>
                        Save
                      </button>
                    </div>
                  </form>
                  <form action={deleteInstagramPost.bind(null, p.id)}>
                    <ConfirmButton message="Delete this Instagram post from the website?" className={deleteButton}>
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
