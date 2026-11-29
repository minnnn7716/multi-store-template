"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import type { Service } from "@/lib/stores/store-schema";

type CarouselProps = Pick<Extract<Service, { layout: "carousel" }>, "id" | "title" | "description" | "items">;
type Slide = CarouselProps["items"][number];

const tablet = "(min-width: 48rem)";
const desktop = "(min-width: 64rem)";

function subscribeToWidth(onChange: () => void) {
  const queries = [matchMedia(tablet), matchMedia(desktop)];
  queries.forEach(query => query.addEventListener("change", onChange));
  return () => queries.forEach(query => query.removeEventListener("change", onChange));
}

function cardsPerView() {
  if (matchMedia(desktop).matches) return 3;
  return matchMedia(tablet).matches ? 2 : 1;
}

function SlideCard({ item }: { item: Slide }) {
  const label = item.linkLabel ?? "查看詳情";
  const subject = item.title ?? item.image.alt;
  const genericLabel = !item.linkLabel || label === "了解更多";
  const content = (
    <>
      <div className="overflow-hidden rounded-lg">
        <img
          className="aspect-[9/8] w-full object-cover md:max-h-[46svh] motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
          src={item.image.src}
          alt={item.image.alt}
          loading="lazy"
          draggable={false}
        />
      </div>
      {item.title && <h3 className="mt-4 text-lg leading-snug font-semibold text-service-title group-hover:text-service-link-hover sm:text-xl">{item.title}</h3>}
      {item.description && <p className="mt-2 text-base leading-relaxed">{item.description}</p>}
      {item.href && (
        <span className="mt-3 inline-flex items-center gap-2 font-semibold break-words underline underline-offset-4">
          <span>{label}</span>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4 shrink-0">
            <path d="M4 12h15m-6-6 6 6-6 6" />
          </svg>
        </span>
      )}
    </>
  );

  return (
    <article>
      {item.href ? (
        <a href={item.href} aria-label={genericLabel && subject ? `${label}：${subject}` : label}
          className="group block h-full cursor-pointer rounded-lg hover:text-service-link-hover">
          {content}
        </a>
      ) : content}
    </article>
  );
}

export default function Carousel(props: CarouselProps) {
  const visibleCount = useSyncExternalStore(subscribeToWidth, cardsPerView, () => 1);
  return <CarouselLayout key={visibleCount} {...props} visibleCount={visibleCount} />;
}

function CarouselLayout({ id, title, description, items, visibleCount }: CarouselProps & { visibleCount: number }) {
  const slider = useRef<Slider>(null);
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const hasMore = items.length > visibleCount;
  const formatPosition = (number: number) => String(number).padStart(2, "0");
  const buttonClass = "grid size-11 cursor-pointer shrink-0 place-items-center rounded-md bg-brand-primary-700 text-2xl leading-none text-brand-on-primary-700";

  useEffect(() => {
    const container = track.current;
    if (!container || !hasMore) return;

    // Slick hides offscreen slides from screen readers but leaves their links tabbable.
    const syncSlideFocus = () => {
      container.querySelectorAll<HTMLElement>(".slick-slide").forEach(slide => {
        slide.inert = slide.getAttribute("aria-hidden") === "true";
      });
    };
    syncSlideFocus();
    const observer = new MutationObserver(syncSlideFocus);
    observer.observe(container, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-hidden"] });
    return () => observer.disconnect();
  }, [hasMore]);

  return (
    <div className="mx-auto grid w-full max-w-[90rem] shrink-0 gap-7 px-5 sm:px-10 md:my-auto md:grid-cols-[minmax(11rem,1fr)_minmax(0,3fr)] md:gap-10">
      <header className="flex min-w-0 flex-col md:py-2">
        <h2 id={`heading-${id}`} className="text-3xl leading-snug font-bold text-service-title sm:text-4xl">{title}</h2>
        <p className="mt-4 text-lg leading-relaxed">{description}</p>
        {hasMore && (
          <div className="mt-6 flex flex-wrap items-center gap-3 md:mt-auto md:pt-6">
            <p role="status" className="mr-1 text-lg tabular-nums">
              <span aria-hidden="true">{formatPosition(index + 1)} / {formatPosition(items.length)}</span>
              <span className="sr-only">第 {index + 1} 張，共 {items.length} 張</span>
            </p>
            <button type="button" onClick={() => slider.current?.slickPrev()} aria-label="上一張" aria-controls={`slides-${id}`} className={buttonClass}>
              <span aria-hidden="true">‹</span>
            </button>
            <button type="button" onClick={() => slider.current?.slickNext()} aria-label="下一張" aria-controls={`slides-${id}`} className={buttonClass}>
              <span aria-hidden="true">›</span>
            </button>
          </div>
        )}
      </header>

      <div ref={track} id={`slides-${id}`} className="min-w-0">
        {hasMore ? (
          <Slider ref={slider} arrows={false} infinite autoplay={false} speed={240} swipe={false}
            draggable={false} accessibility={false} slidesToShow={visibleCount} slidesToScroll={1} afterChange={setIndex}>
            {items.map((item, position) => (
              <div key={position} className="p-2">
                <SlideCard item={item} />
              </div>
            ))}
          </Slider>
        ) : (
          <div className="grid grid-cols-1 gap-4 p-2 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item, position) => <SlideCard key={position} item={item} />)}
          </div>
        )}
      </div>
    </div>
  );
}
