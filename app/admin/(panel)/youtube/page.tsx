import Image from "next/image";
import { deleteVideo, moveVideo, saveVideo, saveYouTubeChannel } from "@/app/admin/content-actions";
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
import { ConfirmButton } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { db } from "@/lib/admin/db";
import { siteFromSettings } from "@/lib/site-content";

type VideoRow = { id: string; youtube_id: string | null; title_en: string; title_ml: string | null };

export default async function YouTubeAdminPage({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const { token } = await requireAdmin();
  const { error, ok } = await searchParams;
  const site = siteFromSettings(await db<{ key: string; value: string | null }[]>(token, "site_settings?select=key,value"));
  const videos = await loadOrExplain(() =>
    db<VideoRow[]>(token, "videos?select=id,youtube_id,title_en,title_ml&order=sort_order.asc,created_at.asc"),
  );

  return (
    <>
      <PageHeader title="YouTube">
        The &ldquo;Watch us on YouTube&rdquo; section: your channel button and the videos. Paste a video&apos;s link from
        its Share button; the video plays right on the website.
      </PageHeader>
      <Messages error={error} ok={ok} />

      <SectionTitle>Channel</SectionTitle>
      <form action={saveYouTubeChannel} className="card mt-3 grid gap-3 rounded-2xl p-4 sm:grid-cols-[1fr_2fr_auto] sm:items-end">
        <label className="text-sm">
          <span className="mb-1 block text-mist">Handle</span>
          <input name="youtube_handle" defaultValue={site.youtube.handle} placeholder="@Midhula_Farm_Hut" className={input} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-mist">Channel link *</span>
          <input name="youtube_url" required defaultValue={site.youtube.url} className={input} />
        </label>
        <button type="submit" className="btn btn-primary px-5 py-2.5 text-sm">
          Save channel
        </button>
      </form>

      <SectionTitle>Videos</SectionTitle>
      {"problem" in videos ? (
        <Problem text={videos.problem} />
      ) : (
        <>
          <form action={saveVideo} className="card mt-3 grid gap-3 rounded-2xl p-4 lg:grid-cols-[2fr_2fr_2fr_auto] lg:items-end">
            <label className="text-sm">
              <span className="mb-1 block text-mist">Video link</span>
              <input name="video" placeholder="https://youtu.be/…" className={input} />
            </label>
            <label className="text-sm">
              <span className="mb-1 block text-mist">Title in English *</span>
              <input name="title_en" required placeholder="Feeding guppy fry" className={input} />
            </label>
            <label className="text-sm">
              <span className="mb-1 block text-mist">Title in Malayalam</span>
              <input name="title_ml" lang="ml" className={input} />
            </label>
            <button type="submit" className="btn btn-primary px-5 py-2.5 text-sm">
              Add video
            </button>
          </form>

          {videos.data.length === 0 ? (
            <p className="card mt-6 rounded-2xl p-8 text-center text-mist">No videos yet. The section shows only the channel button.</p>
          ) : (
            <ul className="mt-6 space-y-3">
              {videos.data.map((v, i) => (
                <li key={v.id} className="card flex flex-wrap items-start gap-4 rounded-2xl p-4">
                  <MoveButtons
                    up={moveVideo.bind(null, v.id, "up")}
                    down={moveVideo.bind(null, v.id, "down")}
                    first={i === 0}
                    last={i === videos.data.length - 1}
                    name={v.title_en}
                  />
                  <div className="relative aspect-video w-36 shrink-0 overflow-hidden rounded-xl border border-line bg-surface">
                    {v.youtube_id ? (
                      <Image src={`https://i.ytimg.com/vi/${v.youtube_id}/hqdefault.jpg`} alt="" fill sizes="144px" className="object-cover" />
                    ) : (
                      <span className="absolute inset-0 grid place-items-center px-2 text-center text-[0.65rem] text-mist">
                        No link: opens the channel
                      </span>
                    )}
                  </div>
                  <form action={saveVideo} className="grid min-w-0 flex-1 gap-3 md:grid-cols-[2fr_2fr_2fr_auto] md:items-end">
                    <input type="hidden" name="id" value={v.id} />
                    <label className="text-sm">
                      <span className="mb-1 block text-mist">Video link</span>
                      <input
                        name="video"
                        defaultValue={v.youtube_id ? `https://youtu.be/${v.youtube_id}` : ""}
                        placeholder="https://youtu.be/…"
                        className={input}
                      />
                    </label>
                    <label className="text-sm">
                      <span className="mb-1 block text-mist">English</span>
                      <input name="title_en" required defaultValue={v.title_en} className={input} />
                    </label>
                    <label className="text-sm">
                      <span className="mb-1 block text-mist">Malayalam</span>
                      <input name="title_ml" lang="ml" defaultValue={v.title_ml ?? ""} className={input} />
                    </label>
                    <button type="submit" className={smallButton}>
                      Save
                    </button>
                  </form>
                  <form action={deleteVideo.bind(null, v.id)}>
                    <ConfirmButton message={`Delete the video "${v.title_en}" from the website?`} className={deleteButton}>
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
