import { saveSiteDetails } from "@/app/admin/content-actions";
import { Messages, PageHeader, SectionTitle } from "@/components/admin/parts";
import { Field, TextArea } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { db } from "@/lib/admin/db";
import { siteFromSettings } from "@/lib/site-content";

export default async function SiteDetailsPage({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const { token } = await requireAdmin();
  const { error, ok } = await searchParams;
  const site = siteFromSettings(await db<{ key: string; value: string | null }[]>(token, "site_settings?select=key,value"));

  return (
    <>
      <PageHeader title="Site details">
        The farm&apos;s name, WhatsApp, email and address. They appear in the header buttons, the &ldquo;Visit the farm&rdquo;
        section and the footer.
      </PageHeader>
      <Messages error={error} ok={ok} />

      <form action={saveSiteDetails} className="card mt-8 grid max-w-3xl gap-5 rounded-2xl p-5 sm:p-6">
        <SectionTitle>About the farm</SectionTitle>
        <Field label="Farm name *" name="name" required defaultValue={site.name} />
        <Field label="Tagline" name="tagline" defaultValue={site.tagline} hint="Shown in the footer and the story section." />
        <TextArea
          label="Short description"
          name="description"
          defaultValue={site.description}
          hint="For Google and link previews. One or two sentences."
        />

        <SectionTitle>WhatsApp</SectionTitle>
        <Field
          label="WhatsApp number"
          name="whatsapp_number"
          inputMode="numeric"
          placeholder="919876543210"
          defaultValue={site.whatsappNumber}
          hint="With the country code (91), no + or spaces. When set, Enquire buttons fill in the product name for the customer."
        />
        <Field
          label="WhatsApp business link"
          name="whatsapp_link"
          defaultValue={site.whatsappBusinessLink}
          hint="Used when there is no number above, e.g. https://wa.me/message/…"
        />

        <SectionTitle>Contact and address</SectionTitle>
        <Field label="Email" name="email" type="email" defaultValue={site.email} />
        <TextArea
          label="Address"
          name="address"
          defaultValue={site.address.lines.join("\n")}
          hint="One line per row. The second row is also shown in the footer."
        />
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Town / locality" name="locality" defaultValue={site.address.locality} />
          <Field label="State" name="region" defaultValue={site.address.region} />
          <Field label="PIN code" name="postal_code" defaultValue={site.address.postalCode} />
        </div>
        <Field label="Google Maps link" name="map_url" defaultValue={site.mapUrl} hint="Opens when the map is tapped." />
        <Field label="Directions link" name="directions_url" defaultValue={site.directionsUrl} hint="Used by the Get directions button." />

        <div>
          <button type="submit" className="btn btn-primary px-6 py-2.5 text-sm">
            Save site details
          </button>
        </div>
      </form>
    </>
  );
}
