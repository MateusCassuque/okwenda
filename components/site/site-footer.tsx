import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock, Facebook, Instagram, Linkedin, MapPin, MessageCircle, Phone, Youtube } from "lucide-react";
import { NAV_LINKS, WHATSAPP_DEFAULT_MESSAGE, whatsappUrl } from "@/lib/constants";
import { getSettings, getPublishedServices } from "@/lib/data/content";
import type { SiteSocialSettings } from "@/types";

const SOCIAL_META: { key: keyof SiteSocialSettings; label: string; Icon: typeof Facebook }[] = [
  { key: "facebook", label: "Facebook", Icon: Facebook },
  { key: "instagram", label: "Instagram", Icon: Instagram },
  { key: "linkedin", label: "LinkedIn", Icon: Linkedin },
  { key: "youtube", label: "YouTube", Icon: Youtube },
];

const LEGAL_LINKS = [
  { href: "/privacidade", label: "Política de Privacidade" },
  { href: "/termos", label: "Termos e Condições" },
  { href: "/cookies", label: "Política de Cookies" },
];

export async function SiteFooter() {
  const [settings, services] = await Promise.all([getSettings(), getPublishedServices()]);
  const contact = settings.site_contact;
  const socials = SOCIAL_META.filter(({ key }) => Boolean(settings.site_social[key]?.trim()));
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-ink-950 text-ivory/70">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-0 h-[420px] w-[420px] rounded-full bg-brand-blue/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 bottom-0 h-[360px] w-[360px] rounded-full bg-brand-amber/10 blur-3xl"
      />

      <div className="container-x relative py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <Link href="/" aria-label="Okwenda — página inicial" className="relative inline-block h-[76px] w-[83px]">
              <Image
                src="/images/logo-okwenda-branco.png"
                alt="Okwenda — Agência de Turismo"
                fill
                sizes="83px"
                className="object-contain"
              />
            </Link>
            <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-ivory/65">
              Agência de turismo em Lubango, Huíla. Criamos experiências de viagem à medida — com cuidado em cada
              detalhe, do primeiro quilómetro ao regresso a casa.
            </p>
            {socials.length > 0 ? (
              <div className="mt-7 flex items-center gap-2.5">
                {socials.map(({ key, label, Icon }) => (
                  <a
                    key={key}
                    href={settings.site_social[key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/12 text-ivory/75 transition duration-300 hover:border-brand-amber hover:bg-brand-amber hover:text-ink-950"
                  >
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          <div className="lg:col-span-2">
            <h2 className="font-sans text-[11px] font-bold uppercase tracking-[0.24em] text-ivory/45">Navegar</h2>
            <ul className="mt-5 space-y-3 text-[15px]">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition-colors hover:text-brand-amber">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/orcamento" className="font-semibold text-brand-amber transition-colors hover:text-white">
                  Pedir orçamento
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="font-sans text-[11px] font-bold uppercase tracking-[0.24em] text-ivory/45">Serviços</h2>
            <ul className="mt-5 space-y-3 text-[15px]">
              {services.slice(0, 7).map((service) => (
                <li key={service.id}>
                  <Link href="/servicos" className="transition-colors hover:text-brand-amber">
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="font-sans text-[11px] font-bold uppercase tracking-[0.24em] text-ivory/45">Contactos</h2>
            <ul className="mt-5 space-y-4 text-[15px]">
              <li>
                <a
                  href={`tel:${contact.phone.replace(/\s/g, "")}`}
                  className="group flex items-start gap-3 transition-colors hover:text-brand-amber"
                >
                  <Phone className="mt-0.5 h-[18px] w-[18px] shrink-0 text-brand-amber" aria-hidden="true" />
                  <span>
                    <span className="block text-[12px] uppercase tracking-[0.14em] text-ivory/40">Telefone</span>
                    {contact.phone_display}
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={whatsappUrl(contact.whatsapp, WHATSAPP_DEFAULT_MESSAGE)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 transition-colors hover:text-brand-amber"
                >
                  <MessageCircle className="mt-0.5 h-[18px] w-[18px] shrink-0 text-brand-amber" aria-hidden="true" />
                  <span>
                    <span className="block text-[12px] uppercase tracking-[0.14em] text-ivory/40">WhatsApp</span>
                    {contact.phone_display}
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={contact.map_url || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 transition-colors hover:text-brand-amber"
                >
                  <MapPin className="mt-0.5 h-[18px] w-[18px] shrink-0 text-brand-amber" aria-hidden="true" />
                  <span>
                    <span className="block text-[12px] uppercase tracking-[0.14em] text-ivory/40">Endereço</span>
                    {contact.address}
                    <br />
                    {contact.city}
                  </span>
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-[18px] w-[18px] shrink-0 text-brand-amber" aria-hidden="true" />
                <span>
                  <span className="block text-[12px] uppercase tracking-[0.14em] text-ivory/40">Horário</span>
                  {contact.hours}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-5 border-t border-white/10 pt-7 text-[13px] text-ivory/50 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} Okwenda — Agência de Turismo. Todos os direitos reservados.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {LEGAL_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="transition-colors hover:text-brand-amber">
                {link.label}
              </Link>
            ))}
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1 transition-colors hover:text-brand-amber"
              rel="nofollow"
            >
              Área reservada
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
