import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStore } from "@/lib/stores/repository";
import Storefront from "@/components/store/storefront";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ storeSlug: string }> }): Promise<Metadata> {
  const store = await getStore((await params).storeSlug);
  if (!store) notFound();
  return { title: store.seo.title, description: store.seo.description };
}

export default async function StorePage({ params }: { params: Promise<{ storeSlug: string }> }) {
  const { storeSlug } = await params;
  const store = await getStore(storeSlug);
  if (!store) notFound();
  return <Storefront store={store} />;
}
