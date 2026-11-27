import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Azure Haven Hotel & Resort" },
      { name: "description", content: "The story of Azure Haven, a family-run oceanfront resort in Coral Bay." },
      { property: "og:title", content: "About Azure Haven" },
      { property: "og:description", content: "A family-run oceanfront resort in Coral Bay." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <SiteLayout>
      <section className="mx-auto max-w-3xl px-6 py-24">
        <p className="text-sm uppercase tracking-[0.3em] text-accent">Our story</p>
        <h1 className="mt-2 text-5xl">Hospitality, the slow way.</h1>
        <p className="mt-8 text-lg leading-relaxed">Azure Haven began as a small guesthouse on a quiet stretch of Coral Bay. Today it is a resort of 60 rooms, suites and villas — still run with the same care: fresh local food, a staff who learn your name, and nothing between you and the sea.</p>
        <p className="mt-6 text-lg leading-relaxed">We protect our reef, source from island farmers, and keep the beach as wild as we found it.</p>
      </section>
    </SiteLayout>
  ),
});
