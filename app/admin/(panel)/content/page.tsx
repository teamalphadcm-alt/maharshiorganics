import { cmsDelegate, cmsOrderBy } from "@/lib/server/cms";
import { PageTitle, Card, Empty } from "@/components/admin/ui";
import { CMS_FIELDS } from "@/lib/admin-cms-fields";
import ContentManager from "@/components/admin/ContentManager";
import { CMS_TYPES, type CmsType } from "@/lib/validators/content";

export default async function ContentPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const sp = await searchParams;
  const type = (CMS_TYPES as string[]).includes(sp.type ?? "") ? (sp.type as CmsType) : "faqs";
  const items = (await cmsDelegate(type).findMany({ orderBy: cmsOrderBy[type], take: 200 })) as (Record<string, unknown> & { id: string })[];
  const cfg = CMS_FIELDS[type];
  return (
    <>
      <PageTitle title="Content" subtitle="Text and images shown on the site. Changes appear after the page reloads." />
      <div className="mb-6 flex flex-wrap gap-2">
        {Object.keys(CMS_FIELDS).map((t) => (
          <a key={t} href={`/admin/content?type=${t}`} className={`rounded-full px-4 py-2 text-sm font-semibold ${t === type ? "bg-accent text-white" : "bg-canvas text-ink hover:bg-chip"}`}>
            {CMS_FIELDS[t].label}
          </a>
        ))}
      </div>
      <Card title={cfg.label}>
        <ContentManager type={type} fields={cfg.fields} labelKey={cfg.labelKey} toggleKey={cfg.toggleKey} toggleLabel={cfg.toggleLabel} items={items} />
        {items.length === 0 && <Empty>Nothing added yet.</Empty>}
      </Card>
    </>
  );
}
