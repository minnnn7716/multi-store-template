import Link from "next/link";
import { readStores } from "@/lib/stores/repository";

export const dynamic = "force-dynamic";

export default async function Home() {
  const stores = await readStores();
  return (
    <main className="mx-auto max-w-6xl px-5 py-12 sm:px-10 sm:py-20">
      <header className="mb-10 max-w-2xl">
        <p className="mb-4 text-sm font-semibold tracking-[.2em] text-slate-600">店家網站示範</p>
        <h1 className="text-4xl leading-tight font-bold sm:text-5xl">不同日常，同樣用心。</h1>
        <p className="mt-5 text-lg leading-relaxed text-slate-600">從一束花到一次訓練，走進你感興趣的店家。</p>
      </header>
      <div className="grid gap-6 md:grid-cols-2">
        {stores.map(store => (
          <Link key={store.storeSlug} href={`/${store.storeSlug}`} data-store-link className="group relative flex min-h-96 items-end overflow-hidden rounded-2xl bg-slate-800 sm:min-h-[30rem]">
            <img src={store.selection.backgroundImage.src} alt={store.selection.backgroundImage.alt} className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
            <div className="relative m-5 rounded-xl bg-slate-950 px-6 py-5 text-white sm:m-7">
              <h2 className="text-2xl font-bold">{store.name}</h2>
              <p className="mt-2 text-sm">探索店家</p>
            </div>
          </Link>
        ))}
      </div>
      {!stores.length && <p className="py-12 text-lg">目前尚無店家，請稍後再來。</p>}
      <footer className="mt-12 border-t border-slate-300 pt-6 text-sm text-slate-600">以共用版型，呈現各自的品牌。共 {stores.length} 家示範店家。</footer>
    </main>
  );
}
