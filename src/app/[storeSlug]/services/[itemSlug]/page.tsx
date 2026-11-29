import { notFound } from "next/navigation";
import { getStore } from "@/lib/stores/repository";

export const dynamic = "force-dynamic";

export default async function ServiceItemPage({ params }: { params: Promise<{ storeSlug: string; itemSlug: string }> }) {
  const { storeSlug, itemSlug } = await params;
  const store = await getStore(storeSlug);
  if (!store) notFound();

  const href = `/${store.storeSlug}/services/${encodeURIComponent(itemSlug)}`;
  for (const service of store.services) {
    if (service.layout !== "carousel") continue;
    const item = service.items.find(item => item.href === href);
    if (item) {
      const title = item.title ?? (item.image.alt.trim() || service.title);
      return <main className="mx-auto max-w-3xl px-6 py-24"><h1 className="text-4xl font-bold">{title}子頁面</h1></main>;
    }
  }
  notFound();
}
