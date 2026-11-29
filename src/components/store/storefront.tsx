import Link from "next/link";
import type { Store, Hero, Service, Contact, ContactItem } from "@/lib/stores/store-schema";
import { fontStylesheet, serviceStyle, storePalette, themeStyle } from "@/lib/theme";
import Carousel from "./carousel";

const columns = { 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-4" } as const;

export function HeroBlock({ hero }: { hero: Hero }) {
  if (hero.layout === "image-only") {
    return <section data-hero-layout={hero.layout} aria-labelledby="page-title">
      <h1 id="page-title" className="sr-only">{hero.title}</h1>
      <img src={hero.image.src} alt={hero.image.alt} className="h-[clamp(22rem,50vw,40rem)] w-full object-cover" fetchPriority="high" />
    </section>;
  }

  const split = hero.layout === "image-split";
  return <section data-hero-layout={hero.layout} aria-labelledby="page-title" className={split
    ? "grid bg-brand-primary text-brand-on-primary md:grid-cols-2"
    : "relative flex min-h-[34rem] items-end bg-brand-secondary p-5 sm:min-h-[40rem] sm:p-12"}>
    <img src={hero.image.src} alt={hero.image.alt} fetchPriority="high" className={split
      ? "h-full min-h-72 w-full object-cover"
      : "absolute inset-0 h-full w-full object-cover"} />
    <div className={split
      ? "self-center p-7 sm:p-12"
      : "relative max-w-xl rounded-xl bg-brand-primary p-7 text-brand-on-primary sm:p-10"}>
      <h1 id="page-title" className="text-4xl leading-tight font-bold sm:text-5xl">{hero.title}</h1>
      <p className="mt-5 text-lg leading-relaxed">{hero.description}</p>
      <a href="#store-services" className="mt-7 inline-block rounded-md bg-brand-tertiary px-5 py-3 font-semibold text-brand-on-tertiary">查看服務</a>
    </div>
  </section>;
}

function ServiceBlock({ service, palette }: { service: Service; palette: ReturnType<typeof storePalette> }) {
  const split = service.layout === "image-split";
  const carousel = service.layout === "carousel";
  const spacing = carousel
    ? "py-12 md:flex md:h-svh md:flex-col md:overflow-y-auto md:py-[clamp(1rem,4svh,3rem)]"
    : "py-12 sm:py-20";
  return <section id={`service-${service.id}`} data-service data-service-layout={service.layout} style={serviceStyle(palette, service.colors)} className={`scroll-mt-6 bg-service-background text-service-description ${spacing}`} aria-labelledby={`heading-${service.id}`} tabIndex={carousel ? 0 : undefined}>
    {service.layout === "carousel" ? (
      <Carousel key={JSON.stringify(service.items)} id={service.id} title={service.title} description={service.description} items={service.items} />
    ) : (
      <div className={split ? "mx-auto grid max-w-6xl items-center gap-8 px-5 sm:px-10 md:grid-cols-2" : "mx-auto max-w-6xl px-5 sm:px-10"}>
      <header className={split || service.layout === "text-only" ? "max-w-2xl" : "mb-6 max-w-2xl"}>
        <h2 id={`heading-${service.id}`} className="text-3xl leading-snug font-bold text-service-title sm:text-4xl">{service.title}</h2>
        <p className="mt-4 text-lg leading-relaxed">{service.description}</p>
      </header>
      {service.layout === "image-split" && <img src={service.image.src} alt={service.image.alt} loading="lazy" className="aspect-[3/2] w-full rounded-xl object-cover" />}
      {service.layout === "card-grid" && <div data-card-grid className={`grid grid-cols-1 gap-6 ${columns[service.columns ?? 3]}`}>
        {service.items.map((item, index) => <article key={index} data-card className="overflow-hidden rounded-xl border border-slate-300 bg-white text-slate-950">
          {item.image && <img src={item.image.src} alt={item.image.alt} loading="lazy" className="aspect-[4/3] w-full object-cover" />}
          <div className="p-7"><h3 className="text-xl font-bold">{item.name}</h3><p className="mt-3 leading-relaxed">{item.description}</p></div>
        </article>)}
      </div>}
      </div>
    )}
  </section>;
}

function ContactIcon({ type }: { type: ContactItem["type"] }) {
  const paths = {
    phone: "M5 3h4l2 5-3 2a14 14 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2C10 21 3 14 3 5a2 2 0 0 1 2-2Z",
    email: "M3 5h18v14H3ZM3 5l9 8 9-8",
    address: "M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
    line: "M21 11a8 8 0 0 1-8 8l-6 3 1-4a8 8 0 1 1 13-7ZM7 10h10M7 13h7",
  };
  return <svg data-contact-icon={type} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="mt-1 h-5 w-5 shrink-0"><path d={paths[type]} /></svg>;
}

export function ContactBlock({ contact }: { contact: Contact }) {
  const overlay = contact.layout === "image-overlay";
  return <section id="contact" data-contact-layout={contact.layout} className="relative scroll-mt-6 bg-brand-secondary text-brand-on-secondary" aria-labelledby="contact-heading">
    <div className={overlay ? "mx-auto flex max-w-7xl justify-end px-5 py-12 sm:px-10 sm:py-20" : "mx-auto grid max-w-7xl md:grid-cols-2"}>
      <img src={contact.image.src} alt={contact.image.alt} loading="lazy" className={overlay
        ? "absolute inset-0 h-full w-full object-cover"
        : "h-full max-h-[36rem] min-h-72 w-full object-cover"} />
      <div className={overlay ? "relative w-full max-w-xl rounded-xl bg-brand-secondary p-7 sm:p-10" : "px-6 py-12 sm:p-12 lg:p-16"}><h2 id="contact-heading" className="text-3xl font-bold">聯絡我們</h2>
        <ul className="mt-7 space-y-5">{contact.items.map((item, index) => {
          const href = item.type === "phone" ? `tel:${item.value.replace(/[^\d+]/g, "")}` : item.type === "email" ? `mailto:${item.value}` : item.href;
          return <li key={index} className="flex items-start gap-3"><ContactIcon type={item.type} />{href ? <a href={href} className="break-all underline underline-offset-4">{item.value}</a> : <span>{item.value}</span>}</li>;
        })}</ul>
        <h3 className="mt-10 text-xl font-bold">營業時間</h3>
        <dl className="mt-4 space-y-3">{contact.hours.map((hour, index) => <div key={index} className="flex flex-wrap justify-between gap-x-6 gap-y-1"><dt>{hour.label}</dt><dd>{hour.value}</dd></div>)}</dl>
      </div>
    </div>
  </section>;
}

export default function Storefront({ store }: { store: Store }) {
  const palette = storePalette(store.theme);
  const stylesheet = fontStylesheet(store.theme.font.family);
  return <div data-store={store.storeSlug} style={themeStyle(store.theme, palette)} className="min-h-screen bg-white text-slate-950">
    {stylesheet && <link rel="stylesheet" href={stylesheet} />}
    <header className="border-b border-slate-200 bg-white"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-5 py-6 sm:px-10">
      <Link href={`/${store.storeSlug}`} className="text-2xl font-bold">{store.name}</Link>
      <nav aria-label="店家導覽" className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-semibold">
        {store.services.map(service => <a key={service.id} href={`#service-${service.id}`} className="underline-offset-4 hover:underline">{service.navLabel ?? service.title}</a>)}
        <a href="#contact" className="underline-offset-4 hover:underline">聯絡資訊</a><Link href="/" className="underline underline-offset-4">所有店家</Link>
      </nav>
    </div></header>
    <main><HeroBlock hero={store.hero} /><div id="store-services">{store.services.map(service => <ServiceBlock key={service.id} service={service} palette={palette} />)}</div><ContactBlock contact={store.contact} /></main>
    <footer className="bg-brand-primary text-brand-on-primary"><div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-5 py-8 sm:px-10"><p className="font-bold">{store.name}</p><p className="text-sm leading-relaxed">{store.footer.text}</p></div></footer>
  </div>;
}
