import Image from "next/image";
import { deleteFarmPhoto, moveFarmPhoto, saveFarmPhoto } from "@/app/admin/content-actions";
import {
  deleteButton,
  input,
  loadOrExplain,
  Messages,
  MoveButtons,
  PageHeader,
  Problem,
  rowDelete,
  rowFields,
  rowThumb,
  rowTop,
  SectionTitle,
  smallButton,
} from "@/components/admin/parts";
import { PhotoInput } from "@/components/admin/PhotoInput";
import { ConfirmButton } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { db, publicImageUrl } from "@/lib/admin/db";
import { MAX_FARM_PHOTOS } from "@/lib/admin/limits";

type Photo = { id: string; image_path: string; alt_text: string };

export default async function FarmPhotosAdminPage({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const { token } = await requireAdmin();
  const { error, ok } = await searchParams;
  const photos = await loadOrExplain(
    () => db<Photo[]>(token, "farm_photos?select=id,image_path,alt_text&order=sort_order.asc,created_at.asc"),
    "0006_farm_photos.sql",
  );

  return (
    <>
      <PageHeader title="Farm photos">
        Photos of the farm, shown in the &ldquo;Our farm&rdquo; section of the homepage. You can add up to{" "}
        {MAX_FARM_PHOTOS}. Landscape photos look best.
      </PageHeader>
      <Messages error={error} ok={ok} />

      <SectionTitle>
        Photos{" "}
        {"data" in photos ? (
          <span className="text-base font-normal text-mist">
            ({photos.data.length} of {MAX_FARM_PHOTOS})
          </span>
        ) : null}
      </SectionTitle>
      {"problem" in photos ? (
        <Problem text={photos.problem} />
      ) : (
        <>
          {photos.data.length >= MAX_FARM_PHOTOS ? (
            <p className="card mt-3 rounded-2xl p-4 text-sm text-mist">
              You have the maximum of {MAX_FARM_PHOTOS} photos. To add a new one, delete one below, or replace a photo.
            </p>
          ) : (
            <form action={saveFarmPhoto} className="card mt-3 grid gap-3 rounded-2xl p-4 lg:grid-cols-[2fr_3fr_auto] lg:items-end">
              <label className="text-sm">
                <span className="mb-1 block text-mist">Photo *</span>
                <PhotoInput maxSide={1600} />
              </label>
              <label className="text-sm">
                <span className="mb-1 block text-mist">What the photo shows</span>
                <input name="alt_text" placeholder="Guppy ponds at the farm" className={input} />
              </label>
              <button type="submit" className="btn btn-primary px-5 py-2.5 text-sm">
                Add photo
              </button>
            </form>
          )}

          {photos.data.length === 0 ? (
            <p className="card mt-6 rounded-2xl p-8 text-center text-mist">
              No photos yet. The homepage shows only the drawing of the pond until you add one.
            </p>
          ) : (
            <ul className="mt-6 space-y-3">
              {photos.data.map((p, i) => (
                <li key={p.id} className={rowTop}>
                  <MoveButtons
                    up={moveFarmPhoto.bind(null, p.id, "up")}
                    down={moveFarmPhoto.bind(null, p.id, "down")}
                    first={i === 0}
                    last={i === photos.data.length - 1}
                    name={p.alt_text || `photo ${i + 1}`}
                  />
                  <div className={`${rowThumb} relative h-24 w-32 shrink-0 overflow-hidden rounded-xl border border-line`}>
                    <Image src={publicImageUrl(p.image_path)} alt="" fill sizes="128px" className="object-cover" />
                  </div>
                  <form action={saveFarmPhoto} className={`${rowFields} md:grid-cols-[3fr_2fr_auto] md:items-end`}>
                    <input type="hidden" name="id" value={p.id} />
                    <label className="text-sm">
                      <span className="mb-1 block text-mist">What the photo shows</span>
                      <input name="alt_text" defaultValue={p.alt_text} className={input} />
                    </label>
                    <label className="text-sm">
                      <span className="mb-1 block text-mist">Replace photo</span>
                      <PhotoInput maxSide={1600} />
                    </label>
                    <button type="submit" className={smallButton}>
                      Save
                    </button>
                  </form>
                  <form action={deleteFarmPhoto.bind(null, p.id)} className={rowDelete}>
                    <ConfirmButton message="Delete this farm photo from the website?" className={deleteButton}>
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
