"use client";

import { useEffect, useMemo, useState, type ComponentType } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BookOpen,
  Check,
  ExternalLink,
  Flag,
  Images,
  Loader2,
  Megaphone,
  Phone,
  RotateCcw,
  Save,
  Search,
  Share2,
  Sparkles,
  type LucideProps,
} from "lucide-react";
import type { ZodTypeAny } from "zod";
import {
  AboutSettingsForm,
  ContactSettingsForm,
  CtaSettingsForm,
  ExperienceSettingsForm,
  HeroSettingsForm,
  PromoSettingsForm,
  SeoSettingsForm,
  SocialSettingsForm,
  type SettingsFormProps,
} from "@/components/admin/settings-forms";
import { useToast } from "@/components/providers/toast-provider";
import { ApiClientError, apiFetch } from "@/lib/api-client";
import {
  homeAboutSchema,
  homeCtaSchema,
  homeExperienceSchema,
  homeHeroSchema,
  promoSchema,
  seoSchema,
  siteContactSchema,
  siteSocialSchema,
} from "@/lib/validations/settings";
import { cn } from "@/lib/utils";
import type { SettingKey, SiteSettings } from "@/types";

interface TabConfig {
  key: SettingKey;
  label: string;
  group: "Início" | "Site";
  title: string;
  description: string;
  previewHref: string;
  previewLabel: string;
  icon: ComponentType<LucideProps>;
}

const TABS: TabConfig[] = [
  {
    key: "home_hero",
    label: "Hero",
    group: "Início",
    title: "Hero da página inicial",
    description:
      "Primeira dobra do site: título, subtítulo, botões e imagens de fundo em rotação. É o primeiro contacto dos visitantes com a Okwenda.",
    previewHref: "/",
    previewLabel: "Ver página inicial",
    icon: Sparkles,
  },
  {
    key: "home_about",
    label: "Sobre nós",
    group: "Início",
    title: "“Mais do que viagens, criamos experiências.”",
    description:
      "Texto de apresentação, imagens e destaque numérico. Este conteúdo aparece na página inicial e na página Sobre nós.",
    previewHref: "/sobre",
    previewLabel: "Ver página Sobre nós",
    icon: BookOpen,
  },
  {
    key: "home_experience",
    label: "Experiência",
    group: "Início",
    title: "Secção imersiva da página inicial",
    description:
      "Painéis com imagem de fundo e mensagem. No computador, ficam fixos enquanto o visitante faz scroll; no telemóvel, aparecem empilhados.",
    previewHref: "/#experiencia",
    previewLabel: "Ver secção no site",
    icon: Images,
  },
  {
    key: "home_cta",
    label: "CTA final",
    group: "Início",
    title: "Chamada final à ação",
    description: "Último bloco da página inicial, pensado para levar o visitante ao formulário de orçamento.",
    previewHref: "/#orcamento",
    previewLabel: "Ver CTA no site",
    icon: Flag,
  },
  {
    key: "promo",
    label: "Promoção",
    group: "Site",
    title: "Barra de comunicado",
    description: "Faixa opcional no topo de todas as páginas do website. Ative apenas quando houver uma mensagem útil e verdadeira.",
    previewHref: "/",
    previewLabel: "Ver no website",
    icon: Megaphone,
  },
  {
    key: "site_contact",
    label: "Contactos",
    group: "Site",
    title: "Contactos e localização",
    description:
      "Telefone, WhatsApp, morada, horário e mapa. Estes dados alimentam o rodapé, os botões de contacto, o formulário e os dados estruturados do Google.",
    previewHref: "/contactos",
    previewLabel: "Ver página de contactos",
    icon: Phone,
  },
  {
    key: "site_social",
    label: "Redes sociais",
    group: "Site",
    title: "Redes sociais",
    description: "Ligações para as redes oficiais da Okwenda. Só aparecem no website as que estiverem preenchidas.",
    previewHref: "/",
    previewLabel: "Ver rodapé do site",
    icon: Share2,
  },
  {
    key: "seo",
    label: "SEO",
    group: "Site",
    title: "SEO e partilha",
    description: "Título e descrição para motores de busca, e imagem apresentada ao partilhar o site em redes sociais e WhatsApp.",
    previewHref: "/",
    previewLabel: "Ver página inicial",
    icon: Search,
  },
];

const SCHEMAS: Record<SettingKey, ZodTypeAny> = {
  home_hero: homeHeroSchema,
  home_about: homeAboutSchema,
  home_experience: homeExperienceSchema,
  home_cta: homeCtaSchema,
  promo: promoSchema,
  site_contact: siteContactSchema,
  site_social: siteSocialSchema,
  seo: seoSchema,
};

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function issuesToMap(error: { issues: { path: (string | number)[]; message: string }[] }) {
  const map: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.map(String).join(".") : "form";
    if (!map[key]) map[key] = issue.message;
  }
  return map;
}

export function SettingsEditor({ initialSettings }: { initialSettings: SiteSettings }) {
  const toast = useToast();
  const [saved, setSaved] = useState<SiteSettings>(() => clone(initialSettings));
  const [drafts, setDrafts] = useState<SiteSettings>(() => clone(initialSettings));
  const [activeKey, setActiveKey] = useState<SettingKey>("home_hero");
  const [errorsByKey, setErrorsByKey] = useState<Partial<Record<SettingKey, Record<string, string>>>>({});
  const [saving, setSaving] = useState(false);

  const activeTab = TABS.find((tab) => tab.key === activeKey) ?? TABS[0];
  const activeErrors = errorsByKey[activeKey] ?? {};

  const dirtyKeys = useMemo(
    () => new Set(TABS.filter((tab) => JSON.stringify(drafts[tab.key]) !== JSON.stringify(saved[tab.key])).map((tab) => tab.key)),
    [drafts, saved],
  );
  const isDirty = dirtyKeys.has(activeKey);
  const errorCount = Object.keys(activeErrors).length;

  useEffect(() => {
    if (dirtyKeys.size === 0) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirtyKeys.size]);

  const setKeyValue = <K extends SettingKey>(key: K, value: SiteSettings[K]) => {
    setDrafts((current) => ({ ...current, [key]: value }));
  };

  const clearError = (key: SettingKey, path?: string) => {
    setErrorsByKey((current) => {
      const map = current[key];
      if (!map) return current;
      if (!path) {
        const next = { ...current };
        delete next[key];
        return next;
      }
      let changed = false;
      const nextMap = { ...map };
      for (const field of Object.keys(nextMap)) {
        if (field === path || field.startsWith(`${path}.`)) {
          delete nextMap[field];
          changed = true;
        }
      }
      if (!changed) return current;
      if (Object.keys(nextMap).length === 0) {
        const next = { ...current };
        delete next[key];
        return next;
      }
      return { ...current, [key]: nextMap };
    });
  };

  const handleDiscard = () => {
    setDrafts((current) => ({ ...current, [activeKey]: clone(saved[activeKey]) }));
    clearError(activeKey);
  };

  const handleSave = async () => {
    if (saving) return;
    const key = activeKey;
    const schema = SCHEMAS[key];
    const parsed = schema.safeParse(drafts[key]);
    if (!parsed.success) {
      setErrorsByKey((current) => ({ ...current, [key]: issuesToMap(parsed.error) }));
      toast.error("Reveja os campos assinalados antes de guardar.", "Dados inválidos");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setSaving(true);
    try {
      const response = await apiFetch<{ ok: boolean; data: SiteSettings[SettingKey] }>("/api/admin/settings", {
        method: "PATCH",
        json: { key, value: parsed.data },
      });
      setSaved((current) => ({ ...current, [key]: response.data }));
      setDrafts((current) => ({ ...current, [key]: clone(response.data) }));
      clearError(key);
      toast.success("As alterações já estão visíveis no website.", "Configuração guardada");
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.fieldErrors) setErrorsByKey((current) => ({ ...current, [key]: err.fieldErrors ?? {} }));
        toast.error(err.message);
        if (err.status === 401) window.location.href = "/admin/login";
      } else {
        toast.error("Não foi possível guardar a configuração. Tente novamente.");
      }
    } finally {
      setSaving(false);
    }
  };

  const renderForm = () => {
    const common = {
      errors: activeErrors,
      clearError: (path?: string) => clearError(activeKey, path),
    };

    switch (activeKey) {
      case "home_hero": {
        const props: SettingsFormProps<SiteSettings["home_hero"]> = {
          ...common,
          value: drafts.home_hero,
          onChange: (value) => setKeyValue("home_hero", value),
        };
        return <HeroSettingsForm {...props} />;
      }
      case "home_about": {
        const props: SettingsFormProps<SiteSettings["home_about"]> = {
          ...common,
          value: drafts.home_about,
          onChange: (value) => setKeyValue("home_about", value),
        };
        return <AboutSettingsForm {...props} />;
      }
      case "home_experience": {
        const props: SettingsFormProps<SiteSettings["home_experience"]> = {
          ...common,
          value: drafts.home_experience,
          onChange: (value) => setKeyValue("home_experience", value),
        };
        return <ExperienceSettingsForm {...props} />;
      }
      case "home_cta": {
        const props: SettingsFormProps<SiteSettings["home_cta"]> = {
          ...common,
          value: drafts.home_cta,
          onChange: (value) => setKeyValue("home_cta", value),
        };
        return <CtaSettingsForm {...props} />;
      }
      case "promo": {
        const props: SettingsFormProps<SiteSettings["promo"]> = {
          ...common,
          value: drafts.promo,
          onChange: (value) => setKeyValue("promo", value),
        };
        return <PromoSettingsForm {...props} />;
      }
      case "site_contact": {
        const props: SettingsFormProps<SiteSettings["site_contact"]> = {
          ...common,
          value: drafts.site_contact,
          onChange: (value) => setKeyValue("site_contact", value),
        };
        return <ContactSettingsForm {...props} />;
      }
      case "site_social": {
        const props: SettingsFormProps<SiteSettings["site_social"]> = {
          ...common,
          value: drafts.site_social,
          onChange: (value) => setKeyValue("site_social", value),
        };
        return <SocialSettingsForm {...props} />;
      }
      case "seo": {
        const props: SettingsFormProps<SiteSettings["seo"]> = {
          ...common,
          value: drafts.seo,
          onChange: (value) => setKeyValue("seo", value),
        };
        return <SeoSettingsForm {...props} />;
      }
    }
  };

  const groups: ("Início" | "Site")[] = ["Início", "Site"];

  return (
    <div className="space-y-5">
      {/* Navegação por separadores */}
      <div className="admin-card p-2 sm:p-2.5">
        <div
          role="tablist"
          aria-label="Secções de configuração"
          className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-1 sm:gap-6"
        >
          {groups.map((group) => (
            <div key={group} className="min-w-max">
              <p className="px-2.5 pb-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-slateink/60">{group}</p>
              <div className="flex items-center gap-1">
                {TABS.filter((tab) => tab.group === group).map((tab) => {
                  const Icon = tab.icon;
                  const active = tab.key === activeKey;
                  const dirty = dirtyKeys.has(tab.key);
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      id={`settings-tab-${tab.key}`}
                      aria-selected={active}
                      aria-controls={`settings-panel-${tab.key}`}
                      onClick={() => setActiveKey(tab.key)}
                      className={cn(
                        "relative inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-[13px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue",
                        active
                          ? "bg-ink-950 text-ivory shadow-[0_10px_24px_-16px_rgba(7,28,51,0.8)]"
                          : "text-slateink hover:bg-ink-900/[0.05] hover:text-ink-950",
                      )}
                    >
                      <Icon
                        className={cn("h-4 w-4 shrink-0", active ? "text-brand-amber" : "text-slateink/70")}
                        aria-hidden="true"
                      />
                      {tab.label}
                      {dirty ? (
                        <span
                          aria-label="Alterações por guardar"
                          title="Alterações por guardar"
                          className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            active ? "bg-brand-amber" : "bg-brand-amber",
                          )}
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cabeçalho da secção ativa */}
      <div className="flex flex-col gap-3 px-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brand-blue">{activeTab.group}</p>
          <h2 className="mt-1.5 font-display text-[clamp(1.6rem,2.6vw,2.1rem)] font-medium leading-tight tracking-[-0.015em] text-ink-950">
            {activeTab.title}
          </h2>
          <p className="mt-1.5 max-w-2xl text-[13.5px] leading-relaxed text-slateink">{activeTab.description}</p>
        </div>
        <Link
          href={activeTab.previewHref}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-outline btn-sm shrink-0 self-start sm:self-auto"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          {activeTab.previewLabel}
        </Link>
      </div>

      {/* Resumo de erros */}
      {errorCount > 0 ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-[13.5px] font-medium leading-snug text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-[18px] w-[18px] shrink-0 text-rose-600" aria-hidden="true" />
          <div>
            <p className="font-bold">
              {errorCount === 1 ? "Há 1 campo a corrigir." : `Há ${errorCount} campos a corrigir.`}
            </p>
            <p className="mt-0.5 font-normal text-rose-700">
              Corrija os campos assinalados abaixo e volte a guardar. As alterações ainda não foram aplicadas ao website.
            </p>
          </div>
        </div>
      ) : null}

      <div role="tabpanel" id={`settings-panel-${activeKey}`} aria-labelledby={`settings-tab-${activeKey}`}>
        {renderForm()}
      </div>

      {/* Barra de ações */}
      <div className="sticky bottom-3 z-20 sm:bottom-5">
        <div className="admin-card flex flex-col gap-3 border-ink-900/10 bg-white/95 p-4 shadow-[0_20px_50px_-24px_rgba(7,28,51,0.35)] backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex items-center gap-2.5 text-[13px]">
            {dirtyKeys.size > 0 ? (
              <>
                <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-brand-amber opacity-60" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-brand-amber" />
                </span>
                <p className="text-slateink">
                  <strong className="font-bold text-ink-950">
                    {dirtyKeys.size === 1
                      ? `Alterações por guardar em ${TABS.find((tab) => tab.key === activeKey)?.label}.`
                      : `Alterações por guardar em ${dirtyKeys.size} secções.`}
                  </strong>{" "}
                  {isDirty ? "Guarde para aplicar ao website." : "Abra a secção assinalada para guardar."}
                </p>
              </>
            ) : (
              <>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <p className="text-slateink">Tudo guardado. O website está atualizado.</p>
              </>
            )}
          </div>

          <div className="flex shrink-0 items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handleDiscard}
              disabled={!isDirty || saving}
              className="btn btn-ghost btn-sm"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Descartar
            </button>
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={!isDirty || saving}
              className="btn btn-navy btn-sm min-w-[150px] justify-center"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {saving ? "A guardar…" : "Guardar alterações"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
