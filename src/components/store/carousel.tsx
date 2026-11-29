"use client";

import { useState } from "react";
import type { Service } from "@/lib/stores/store-schema";

export default function Carousel({ items }: { items: Extract<Service, { layout: "carousel" }>["items"] }) {
  const [index, setIndex] = useState(0);
  const current = index % items.length;
  const item = items[current];
  const move = (offset: number) => setIndex(previous => (previous + offset + items.length) % items.length);

  return (
    <div className="max-w-3xl">
      <figure>
        <img src={item.image.src} alt={item.image.alt} loading="lazy" className="aspect-[3/2] w-full rounded-xl object-cover" />
        {(item.title || item.description) && <figcaption className="mt-4">
          {item.title && <h3 className="text-xl font-bold">{item.title}</h3>}
          {item.description && <p className="mt-2 leading-relaxed">{item.description}</p>}
        </figcaption>}
      </figure>
      {items.length > 1 && <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => move(-1)} className="cursor-pointer rounded-md bg-brand-primary-700 px-4 py-2 text-brand-on-primary-700">上一張</button>
        <button type="button" onClick={() => move(1)} className="cursor-pointer rounded-md bg-brand-primary-700 px-4 py-2 text-brand-on-primary-700">下一張</button>
        <p role="status" className="text-sm">第 {current + 1} 張，共 {items.length} 張</p>
      </div>}
    </div>
  );
}
