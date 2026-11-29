import Link from "next/link";

export default function NotFound() {
  return <main className="mx-auto max-w-3xl px-6 py-24"><p className="text-sm font-semibold text-slate-600">404</p><h1 className="mt-4 text-4xl font-bold">找不到這家店</h1><p className="my-6 text-lg">網址可能已變更，請從店家入口重新選擇。</p><Link href="/" className="underline underline-offset-4">回到店家入口</Link></main>;
}
