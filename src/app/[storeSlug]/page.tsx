import Link from "next/link";
import { notFound } from "next/navigation";
import { getStore } from "@/lib/stores/repository";

export const dynamic = "force-dynamic";

export default async function StorePage({ params }: { params: Promise<{ storeSlug: string }> }) {
  const { storeSlug } = await params;
  const store = await getStore(storeSlug);
  if (!store) notFound();
  return <main className="mx-auto max-w-5xl px-6 py-20"><Link href="/" className="underline">所有店家</Link><p className="mt-12 text-xl">{store.name}</p><h1 className="mt-4 text-4xl font-bold">{store.hero.title}</h1></main>;
}
