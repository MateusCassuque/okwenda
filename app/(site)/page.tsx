import type { Metadata } from "next";
import { Hero } from "@/components/home/hero";
import { AboutIntro } from "@/components/home/about-intro";
import { FeaturedDestinations } from "@/components/home/featured-destinations";
import { ServicesShowcase } from "@/components/home/services-showcase";
import { WhyOkwenda } from "@/components/home/why-okwenda";
import { ImmersiveExperience } from "@/components/home/immersive-experience";
import { TestimonialsSection } from "@/components/home/testimonials-section";
import { FinalCta } from "@/components/home/final-cta";
import {
  getPublishedDestinations,
  getPublishedServices,
  getPublishedTestimonials,
  getSettings,
} from "@/lib/data/content";
import { absoluteUrl, buildPageMetadata, getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return buildPageMetadata({
    title: settings.seo.title,
    description: settings.seo.description,
    path: "/",
    image: settings.seo.og_image,
    absoluteTitle: true,
  });
}

export default async function HomePage() {
  const [settings, destinations, services, testimonials] = await Promise.all([
    getSettings(),
    getPublishedDestinations(),
    getPublishedServices(),
    getPublishedTestimonials(),
  ]);

  const featured = destinations.filter((destination) => destination.featured);
  const carouselDestinations = (featured.length > 0 ? featured : destinations).slice(0, 8);
  const contact = settings.site_contact;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "@id": `${getSiteUrl()}/#organizacao`,
    name: "Okwenda — Agência de Turismo",
    alternateName: "Okwenda",
    description: settings.seo.description,
    url: getSiteUrl(),
    image: absoluteUrl(settings.seo.og_image),
    logo: absoluteUrl("/images/logo-okwenda.png"),
    telephone: contact.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: contact.address,
      addressLocality: "Lubango",
      addressRegion: "Huíla",
      addressCountry: "AO",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: contact.coordinates.lat,
      longitude: contact.coordinates.lng,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: "00:00",
        closes: "23:59",
      },
    ],
    areaServed: ["Angola"],
    sameAs: Object.values(settings.site_social).filter(Boolean),
  };

  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Hero hero={settings.home_hero} />
      <AboutIntro about={settings.home_about} />
      <FeaturedDestinations destinations={carouselDestinations} />
      <ServicesShowcase services={services} />
      <WhyOkwenda />
      <ImmersiveExperience experience={settings.home_experience} />
      <TestimonialsSection testimonials={testimonials} />
      <FinalCta cta={settings.home_cta} contact={contact} />
    </>
  );
}
