import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { HOTEL } from "@/lib/hotel";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Azure Haven Hotel & Resort" },
      { name: "description", content: "Reach the Azure Haven reservations team by phone, email or message." },
      { property: "og:title", content: "Contact Azure Haven" },
      { property: "og:description", content: "Get in touch with our reservations team." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Contact,
});

function Contact() {
  const [sent, setSent] = useState(false);
  const f = "w-full border bg-background px-3 py-2";
  return (
    <SiteLayout>
      <section className="mx-auto grid max-w-5xl gap-12 px-6 py-24 md:grid-cols-2">
        <div>
          <h1 className="text-5xl">Contact us</h1>
          <p className="mt-6">{HOTEL.address}</p>
          <p>{HOTEL.phone}</p>
          <p>{HOTEL.email}</p>
        </div>
        {sent ? <p className="text-lg">Thank you — we'll reply within 24 hours.</p> : (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
            <input required maxLength={100} placeholder="Name" className={f} />
            <input required type="email" maxLength={255} placeholder="Email" className={f} />
            <textarea required maxLength={1000} rows={5} placeholder="Message" className={f} />
            <button className="bg-primary px-6 py-3 text-sm uppercase tracking-widest text-primary-foreground">Send</button>
          </form>
        )}
      </section>
    </SiteLayout>
  );
}
