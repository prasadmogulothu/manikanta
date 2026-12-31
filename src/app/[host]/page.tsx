import { notFound } from 'next/navigation';
import { homeOrder } from '@/lib/links';
import { getSite } from '@/lib/site';
import Cart from '@/chrome/Cart';
import { Footer, Header, SkipLink } from '@/chrome/Chrome';
import { ordersOn } from '@/lib/orders';
import { MODULES } from '@/modules/registry';

export default async function Home({ params }: { params: Promise<{ host: string }> }) {
  const site = await getSite((await params).host);
  if (!site) notFound();

  const sections = homeOrder(site.config.sections);
  return (
    <>
      <SkipLink site={site} />
      <Header site={site} />
      <main id="main">
        {/* The hero holds the page's h1, so a hidden hero leaves the shop's name in its place. */}
        {!sections.some((s) => s.type === 'hero') && <h1 className="sr-only">{site.config.brand?.name || site.name}</h1>}
        {sections.map((s, i) => {
          const mod = MODULES[s.type];
          // An unknown type means the config outran this deploy. Render the rest.
          if (!mod) return null;
          // Bands alternate unless the section pins it in config.
          const c = { ...s.config, alt: s.config?.alt ?? i % 2 === 1, home: true };
          return <mod.Component key={`${s.type}-${i}`} c={c} site={site} />;
        })}
      </main>
      <Footer site={site} />
      {ordersOn(site.config) && <Cart site={site} />}
    </>
  );
}
