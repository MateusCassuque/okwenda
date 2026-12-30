"use client";

import type { ReactNode } from "react";
import { AlertCircle, ArrowDown, ArrowUp, ImageIcon, Plus, Trash2 } from "lucide-react";
import { ImageField } from "@/components/admin/image-field";
import { cn } from "@/lib/utils";
import type {
  HomeAboutSettings,
  HomeCtaSettings,
  HomeExperienceSettings,
  HomeHeroSettings,
  PromoSettings,
  SeoSettings,
  SiteContactSettings,
  SiteSocialSettings,
} from "@/types";

export interface SettingsFormProps<T> {
  value: T;
  onChange: (next: T) => void;
  errors: Record<string, string>;
  clearError: (path: string) => void;
}

/* --------------------------------- Helpers -------------------------------- */

function Field({
  id,
  label,
  error,
  hint,
  counter,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  counter?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="label">
          {label}
        </label>
        {counter ? <span className="mb-1.5 text-[11px] tabular-nums text-slateink/70">{counter}</span> : null}
      </div>
      {children}
      {error ? (
        <p role="alert" className="field-error">
          <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-[12px] leading-snug text-slateink/80">{hint}</p>
      ) : null}
    </div>
  );
}

function SectionCard({
  title,
  description,
  icon,
  action,
  children,
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="admin-card p-5 sm:p-7">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          {icon ? (
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
              {icon}
            </span>
          ) : null}
          <div>
            <h2 className="text-[15px] font-bold text-ink-950">{title}</h2>
            {description ? <p className="mt-0.5 text-[12.5px] leading-relaxed text-slateink">{description}</p> : null}
          </div>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      {children}
    </section>
  );
}

function moveItem<T>(items: T[], from: number, to: number): T[] {
  if (to < 0 || to >= items.length) return items;
  const copy = [...items];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

function ItemToolbar({
  index,
  total,
  onMoveUp,
  onMoveDown,
  onRemove,
  removeLabel,
  canRemove = true,
  removeHint,
}: {
  index: number;
  total: number;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
  removeLabel: string;
  canRemove?: boolean;
  removeHint?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-950 px-2.5 py-1 text-[11px] font-bold text-brand-ivory">
        #{index + 1}
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onMoveUp}
          disabled={index === 0}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-ink-900/10 text-ink-800 transition hover:border-ink-900/30 disabled:cursor-not-allowed disabled:opacity-30"
          aria-label={`Mover item ${index + 1} para cima`}
        >
          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onMoveDown}
          disabled={index === total - 1}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-ink-900/10 text-ink-800 transition hover:border-ink-900/30 disabled:cursor-not-allowed disabled:opacity-30"
          aria-label={`Mover item ${index + 1} para baixo`}
        >
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onRemove}
          disabled={!canRemove}
          title={!canRemove ? removeHint : undefined}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[12px] font-semibold text-slateink transition hover:bg-rose-50 hover:text-brand-red disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-slateink"
          aria-label={`${removeLabel} ${index + 1}`}
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          Remover
        </button>
      </div>
    </div>
  );
}

function Toggle({
  id,
  checked,
  onChange,
  label,
  description,
}: {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-ink-900/[0.08] bg-ivory-50 p-4"
    >
      <span>
        <span className="block text-[14px] font-bold text-ink-950">{label}</span>
        {description ? <span className="mt-0.5 block text-[12.5px] leading-relaxed text-slateink">{description}</span> : null}
      </span>
      <span className="relative mt-0.5 inline-flex shrink-0 items-center">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className={cn(
            "block h-6 w-11 rounded-full transition-colors",
            checked ? "bg-brand-blue" : "bg-ink-900/15",
          )}
        />
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform",
            checked ? "translate-x-5" : "translate-x-0",
          )}
        />
      </span>
    </label>
  );
}

/* ---------------------------------- Hero ---------------------------------- */

export function HeroSettingsForm({ value, onChange, errors, clearError }: SettingsFormProps<HomeHeroSettings>) {
  const slides = value.slides;

  const updateSlide = (index: number, patch: Partial<HomeHeroSettings["slides"][number]>) => {
    onChange({ ...value, slides: slides.map((slide, i) => (i === index ? { ...slide, ...patch } : slide)) });
  };

  return (
    <div className="space-y-5">
      <SectionCard title="Texto do hero" description="Aparece na primeira dobra da página inicial, sobre as imagens em destaque.">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            id="hero-eyebrow"
            label="Linha de destaque (eyebrow)"
            error={errors.eyebrow}
            className="sm:col-span-2"
            hint="Pequena linha acima do título. Ex.: “Agência de Turismo • Lubango, Angola”."
          >
            <input
              id="hero-eyebrow"
              type="text"
              value={value.eyebrow}
              onChange={(event) => {
                clearError("eyebrow");
                onChange({ ...value, eyebrow: event.target.value });
              }}
              className={cn("input", errors.eyebrow && "input-invalid")}
              aria-invalid={Boolean(errors.eyebrow)}
            />
          </Field>

          <Field id="hero-title" label="Título principal" error={errors.title} counter={`${value.title.length}/90`}>
            <input
              id="hero-title"
              type="text"
              value={value.title}
              onChange={(event) => {
                clearError("title");
                onChange({ ...value, title: event.target.value });
              }}
              className={cn("input", errors.title && "input-invalid")}
              aria-invalid={Boolean(errors.title)}
            />
          </Field>

          <Field
            id="hero-highlight"
            label="Título em destaque (itálico dourado)"
            error={errors.highlight}
            counter={`${value.highlight.length}/90`}
            hint="Surge na segunda linha do título, em itálico."
          >
            <input
              id="hero-highlight"
              type="text"
              value={value.highlight}
              onChange={(event) => {
                clearError("highlight");
                onChange({ ...value, highlight: event.target.value });
              }}
              className={cn("input", errors.highlight && "input-invalid")}
              aria-invalid={Boolean(errors.highlight)}
            />
          </Field>

          <Field
            id="hero-subtitle"
            label="Subtítulo"
            error={errors.subtitle}
            counter={`${value.subtitle.length}/500`}
            className="sm:col-span-2"
          >
            <textarea
              id="hero-subtitle"
              rows={3}
              value={value.subtitle}
              onChange={(event) => {
                clearError("subtitle");
                onChange({ ...value, subtitle: event.target.value });
              }}
              className={cn("textarea", errors.subtitle && "input-invalid")}
              aria-invalid={Boolean(errors.subtitle)}
            />
          </Field>

          <Field id="hero-primary-label" label="Botão principal — texto" error={errors.primary_cta_label}>
            <input
              id="hero-primary-label"
              type="text"
              value={value.primary_cta_label}
              onChange={(event) => {
                clearError("primary_cta_label");
                onChange({ ...value, primary_cta_label: event.target.value });
              }}
              className={cn("input", errors.primary_cta_label && "input-invalid")}
              aria-invalid={Boolean(errors.primary_cta_label)}
            />
          </Field>

          <Field
            id="hero-primary-href"
            label="Botão principal — link"
            error={errors.primary_cta_href}
            hint="Ex.: /orcamento, /contactos ou https://…"
          >
            <input
              id="hero-primary-href"
              type="text"
              value={value.primary_cta_href}
              onChange={(event) => {
                clearError("primary_cta_href");
                onChange({ ...value, primary_cta_href: event.target.value });
              }}
              className={cn("input font-mono text-[13px]", errors.primary_cta_href && "input-invalid")}
              aria-invalid={Boolean(errors.primary_cta_href)}
            />
          </Field>

          <Field id="hero-secondary-label" label="Botão secundário — texto" error={errors.secondary_cta_label}>
            <input
              id="hero-secondary-label"
              type="text"
              value={value.secondary_cta_label}
              onChange={(event) => {
                clearError("secondary_cta_label");
                onChange({ ...value, secondary_cta_label: event.target.value });
              }}
              className={cn("input", errors.secondary_cta_label && "input-invalid")}
              aria-invalid={Boolean(errors.secondary_cta_label)}
            />
          </Field>

          <Field
            id="hero-secondary-href"
            label="Botão secundário — link"
            error={errors.secondary_cta_href}
            hint="Ex.: /destinos, /servicos ou https://…"
          >
            <input
              id="hero-secondary-href"
              type="text"
              value={value.secondary_cta_href}
              onChange={(event) => {
                clearError("secondary_cta_href");
                onChange({ ...value, secondary_cta_href: event.target.value });
              }}
              className={cn("input font-mono text-[13px]", errors.secondary_cta_href && "input-invalid")}
              aria-invalid={Boolean(errors.secondary_cta_href)}
            />
          </Field>
        </div>
      </SectionCard>

      <SectionCard
        title="Imagens de fundo (slides)"
        description="Até 6 imagens em rotação automática. A ordem define a sequência apresentada. Use imagens horizontais, com pelo menos 1920 px de largura."
        icon={<ImageIcon className="h-[18px] w-[18px]" aria-hidden="true" />}
        action={
          <button
            type="button"
            onClick={() => {
              clearError("slides");
              onChange({
                ...value,
                slides: [...slides, { image: "", location: "", caption: "" }],
              });
            }}
            disabled={slides.length >= 6}
            className="btn btn-outline btn-sm"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Adicionar slide
          </button>
        }
      >
        {errors.slides ? (
          <div
            role="alert"
            className="mb-4 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-medium leading-snug text-rose-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
            <span>{errors.slides}</span>
          </div>
        ) : null}

        <div className="space-y-4">
          {slides.map((slide, index) => (
            <div key={index} className="rounded-2xl border border-ink-900/[0.08] bg-ivory-50/70 p-4 sm:p-5">
              <ItemToolbar
                index={index}
                total={slides.length}
                onMoveUp={() => {
                  clearError("slides");
                  onChange({ ...value, slides: moveItem(slides, index, index - 1) });
                }}
                onMoveDown={() => {
                  clearError("slides");
                  onChange({ ...value, slides: moveItem(slides, index, index + 1) });
                }}
                onRemove={() => {
                  clearError("slides");
                  onChange({ ...value, slides: slides.filter((_, i) => i !== index) });
                }}
                removeLabel="Remover slide"
                canRemove={slides.length > 1}
                removeHint="É necessário pelo menos um slide."
              />
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <ImageField
                    id={`hero-slide-image-${index}`}
                    label="Imagem de fundo"
                    required
                    aspect="wide"
                    value={slide.image}
                    onChange={(next) => {
                      clearError(`slides.${index}.image`);
                      updateSlide(index, { image: next });
                    }}
                    error={errors[`slides.${index}.image`]}
                  />
                </div>
                <Field
                  id={`hero-slide-location-${index}`}
                  label="Localização"
                  error={errors[`slides.${index}.location`]}
                  hint="Nome mostrado em destaque na navegação dos slides."
                >
                  <input
                    id={`hero-slide-location-${index}`}
                    type="text"
                    value={slide.location}
                    onChange={(event) => {
                      clearError(`slides.${index}.location`);
                      updateSlide(index, { location: event.target.value });
                    }}
                    placeholder="Ex.: Lubango"
                    className={cn("input", errors[`slides.${index}.location`] && "input-invalid")}
                    aria-invalid={Boolean(errors[`slides.${index}.location`])}
                  />
                </Field>
                <Field
                  id={`hero-slide-caption-${index}`}
                  label="Legenda"
                  error={errors[`slides.${index}.caption`]}
                  hint="Texto secundário por baixo da localização (ex.: província)."
                >
                  <input
                    id={`hero-slide-caption-${index}`}
                    type="text"
                    value={slide.caption}
                    onChange={(event) => {
                      clearError(`slides.${index}.caption`);
                      updateSlide(index, { caption: event.target.value });
                    }}
                    placeholder="Ex.: Huíla"
                    className={cn("input", errors[`slides.${index}.caption`] && "input-invalid")}
                    aria-invalid={Boolean(errors[`slides.${index}.caption`])}
                  />
                </Field>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

/* --------------------------------- About ---------------------------------- */

export function AboutSettingsForm({ value, onChange, errors, clearError }: SettingsFormProps<HomeAboutSettings>) {
  const paragraphs = value.paragraphs;

  const updateParagraph = (index: number, text: string) => {
    onChange({ ...value, paragraphs: paragraphs.map((paragraph, i) => (i === index ? text : paragraph)) });
  };

  return (
    <div className="space-y-5">
      <SectionCard
        title="“Mais do que viagens, criamos experiências.”"
        description="Secção de apresentação da página inicial e da página Sobre nós."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="about-eyebrow" label="Linha de destaque (eyebrow)" error={errors.eyebrow}>
            <input
              id="about-eyebrow"
              type="text"
              value={value.eyebrow}
              onChange={(event) => {
                clearError("eyebrow");
                onChange({ ...value, eyebrow: event.target.value });
              }}
              className={cn("input", errors.eyebrow && "input-invalid")}
              aria-invalid={Boolean(errors.eyebrow)}
            />
          </Field>
          <div className="hidden sm:block" />
          <Field id="about-title" label="Título" error={errors.title} counter={`${value.title.length}/90`}>
            <input
              id="about-title"
              type="text"
              value={value.title}
              onChange={(event) => {
                clearError("title");
                onChange({ ...value, title: event.target.value });
              }}
              className={cn("input", errors.title && "input-invalid")}
              aria-invalid={Boolean(errors.title)}
            />
          </Field>
          <Field
            id="about-highlight"
            label="Destaque em itálico"
            error={errors.highlight}
            counter={`${value.highlight.length}/90`}
            hint="Aparece a seguir ao título, na cor azul-marinho."
          >
            <input
              id="about-highlight"
              type="text"
              value={value.highlight}
              onChange={(event) => {
                clearError("highlight");
                onChange({ ...value, highlight: event.target.value });
              }}
              className={cn("input", errors.highlight && "input-invalid")}
              aria-invalid={Boolean(errors.highlight)}
            />
          </Field>
        </div>
      </SectionCard>

      <SectionCard
        title="Parágrafos"
        description="Entre 1 e 4 parágrafos. Cada parágrafo deve ter pelo menos 20 caracteres."
        action={
          <button
            type="button"
            onClick={() => {
              clearError("paragraphs");
              onChange({ ...value, paragraphs: [...paragraphs, ""] });
            }}
            disabled={paragraphs.length >= 4}
            className="btn btn-outline btn-sm"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Adicionar parágrafo
          </button>
        }
      >
        {errors.paragraphs ? (
          <div
            role="alert"
            className="mb-4 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-medium leading-snug text-rose-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
            <span>{errors.paragraphs}</span>
          </div>
        ) : null}
        <div className="space-y-4">
          {paragraphs.map((paragraph, index) => (
            <div key={index} className="rounded-2xl border border-ink-900/[0.08] bg-ivory-50/70 p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="text-[12px] font-bold uppercase tracking-[0.14em] text-slateink">
                  Parágrafo {index + 1}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    clearError("paragraphs");
                    onChange({ ...value, paragraphs: paragraphs.filter((_, i) => i !== index) });
                  }}
                  disabled={paragraphs.length <= 1}
                  title={paragraphs.length <= 1 ? "É necessário pelo menos um parágrafo." : undefined}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[12px] font-semibold text-slateink transition hover:bg-rose-50 hover:text-brand-red disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-slateink"
                  aria-label={`Remover parágrafo ${index + 1}`}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Remover
                </button>
              </div>
              <textarea
                rows={3}
                aria-label={`Texto do parágrafo ${index + 1}`}
                value={paragraph}
                onChange={(event) => {
                  clearError("paragraphs");
                  clearError(`paragraphs.${index}`);
                  updateParagraph(index, event.target.value);
                }}
                aria-invalid={Boolean(errors[`paragraphs.${index}`])}
                className={cn("textarea", errors[`paragraphs.${index}`] && "input-invalid")}
              />
              {errors[`paragraphs.${index}`] ? (
                <p role="alert" className="field-error">
                  <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {errors[`paragraphs.${index}`]}
                </p>
              ) : (
                <p className="mt-1.5 text-right text-[11px] tabular-nums text-slateink/70">{paragraph.length}/900</p>
              )}
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Imagens e destaque" description="Composição visual da secção e caixa de destaque sobreposta.">
        <div className="grid gap-5 sm:grid-cols-2">
          <ImageField
            id="about-image-primary"
            label="Imagem principal"
            required
            value={value.image_primary}
            onChange={(next) => {
              clearError("image_primary");
              onChange({ ...value, image_primary: next });
            }}
            error={errors.image_primary}
            hint="Formato vertical (aprox. 4:4,7)."
          />
          <ImageField
            id="about-image-secondary"
            label="Imagem secundária (sobreposta)"
            required
            value={value.image_secondary}
            onChange={(next) => {
              clearError("image_secondary");
              onChange({ ...value, image_secondary: next });
            }}
            error={errors.image_secondary}
            hint="Formato horizontal (aprox. 4:3)."
          />

          <Field
            id="about-badge-value"
            label="Destaque — valor"
            error={errors.badge_value}
            hint="Valor curto e verdadeiro: um número, palavra ou símbolo."
          >
            <input
              id="about-badge-value"
              type="text"
              value={value.badge_value}
              onChange={(event) => {
                clearError("badge_value");
                onChange({ ...value, badge_value: event.target.value });
              }}
              className={cn("input", errors.badge_value && "input-invalid")}
              aria-invalid={Boolean(errors.badge_value)}
            />
          </Field>
          <Field id="about-badge-label" label="Destaque — legenda" error={errors.badge_label}>
            <input
              id="about-badge-label"
              type="text"
              value={value.badge_label}
              onChange={(event) => {
                clearError("badge_label");
                onChange({ ...value, badge_label: event.target.value });
              }}
              className={cn("input", errors.badge_label && "input-invalid")}
              aria-invalid={Boolean(errors.badge_label)}
            />
          </Field>
          <Field id="about-cta-label" label="Botão — texto" error={errors.cta_label}>
            <input
              id="about-cta-label"
              type="text"
              value={value.cta_label}
              onChange={(event) => {
                clearError("cta_label");
                onChange({ ...value, cta_label: event.target.value });
              }}
              className={cn("input", errors.cta_label && "input-invalid")}
              aria-invalid={Boolean(errors.cta_label)}
            />
          </Field>
          <Field id="about-cta-href" label="Botão — link" error={errors.cta_href} hint="Ex.: /sobre">
            <input
              id="about-cta-href"
              type="text"
              value={value.cta_href}
              onChange={(event) => {
                clearError("cta_href");
                onChange({ ...value, cta_href: event.target.value });
              }}
              className={cn("input font-mono text-[13px]", errors.cta_href && "input-invalid")}
              aria-invalid={Boolean(errors.cta_href)}
            />
          </Field>
        </div>
      </SectionCard>
    </div>
  );
}

/* ------------------------------- Experience ------------------------------- */

export function ExperienceSettingsForm({
  value,
  onChange,
  errors,
  clearError,
}: SettingsFormProps<HomeExperienceSettings>) {
  const slides = value.slides;

  const updateSlide = (index: number, patch: Partial<HomeExperienceSettings["slides"][number]>) => {
    onChange({ ...value, slides: slides.map((slide, i) => (i === index ? { ...slide, ...patch } : slide)) });
  };

  return (
    <div className="space-y-5">
      <SectionCard
        title="Secção imersiva"
        description="Painéis de ecrã inteiro com imagem e mensagem, fixos durante o scroll no computador. No telemóvel e com movimento reduzido, aparecem empilhados."
        icon={<ImageIcon className="h-[18px] w-[18px]" aria-hidden="true" />}
        action={
          <button
            type="button"
            onClick={() => {
              clearError("slides");
              onChange({
                ...value,
                slides: [...slides, { image: "", eyebrow: "", location: "", title: "", highlight: "" }],
              });
            }}
            disabled={slides.length >= 5}
            className="btn btn-outline btn-sm"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Adicionar painel
          </button>
        }
      >
        {errors.slides ? (
          <div
            role="alert"
            className="mb-4 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[13px] font-medium leading-snug text-rose-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
            <span>{errors.slides}</span>
          </div>
        ) : null}

        <div className="space-y-4">
          {slides.map((slide, index) => (
            <div key={index} className="rounded-2xl border border-ink-900/[0.08] bg-ivory-50/70 p-4 sm:p-5">
              <ItemToolbar
                index={index}
                total={slides.length}
                onMoveUp={() => {
                  clearError("slides");
                  onChange({ ...value, slides: moveItem(slides, index, index - 1) });
                }}
                onMoveDown={() => {
                  clearError("slides");
                  onChange({ ...value, slides: moveItem(slides, index, index + 1) });
                }}
                onRemove={() => {
                  clearError("slides");
                  onChange({ ...value, slides: slides.filter((_, i) => i !== index) });
                }}
                removeLabel="Remover painel"
                canRemove={slides.length > 1}
                removeHint="É necessário pelo menos um painel."
              />
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <ImageField
                    id={`exp-slide-image-${index}`}
                    label="Imagem de fundo"
                    required
                    aspect="wide"
                    value={slide.image}
                    onChange={(next) => {
                      clearError(`slides.${index}.image`);
                      updateSlide(index, { image: next });
                    }}
                    error={errors[`slides.${index}.image`]}
                  />
                </div>
                <Field id={`exp-slide-eyebrow-${index}`} label="Eyebrow" error={errors[`slides.${index}.eyebrow`]}>
                  <input
                    id={`exp-slide-eyebrow-${index}`}
                    type="text"
                    value={slide.eyebrow}
                    onChange={(event) => {
                      clearError(`slides.${index}.eyebrow`);
                      updateSlide(index, { eyebrow: event.target.value });
                    }}
                    placeholder="Ex.: Lugares"
                    className={cn("input", errors[`slides.${index}.eyebrow`] && "input-invalid")}
                  />
                </Field>
                <Field id={`exp-slide-location-${index}`} label="Localização" error={errors[`slides.${index}.location`]}>
                  <input
                    id={`exp-slide-location-${index}`}
                    type="text"
                    value={slide.location}
                    onChange={(event) => {
                      clearError(`slides.${index}.location`);
                      updateSlide(index, { location: event.target.value });
                    }}
                    placeholder="Ex.: Namibe"
                    className={cn("input", errors[`slides.${index}.location`] && "input-invalid")}
                  />
                </Field>
                <Field
                  id={`exp-slide-title-${index}`}
                  label="Mensagem — início"
                  error={errors[`slides.${index}.title`]}
                  counter={`${slide.title.length}/100`}
                >
                  <input
                    id={`exp-slide-title-${index}`}
                    type="text"
                    value={slide.title}
                    onChange={(event) => {
                      clearError(`slides.${index}.title`);
                      updateSlide(index, { title: event.target.value });
                    }}
                    placeholder="Ex.: Há lugares que merecem ser"
                    className={cn("input", errors[`slides.${index}.title`] && "input-invalid")}
                    aria-invalid={Boolean(errors[`slides.${index}.title`])}
                  />
                </Field>
                <Field
                  id={`exp-slide-highlight-${index}`}
                  label="Mensagem — destaque (itálico)"
                  error={errors[`slides.${index}.highlight`]}
                  counter={`${slide.highlight.length}/80`}
                >
                  <input
                    id={`exp-slide-highlight-${index}`}
                    type="text"
                    value={slide.highlight}
                    onChange={(event) => {
                      clearError(`slides.${index}.highlight`);
                      updateSlide(index, { highlight: event.target.value });
                    }}
                    placeholder="Ex.: descobertos."
                    className={cn("input", errors[`slides.${index}.highlight`] && "input-invalid")}
                  />
                </Field>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

/* ---------------------------------- CTA ----------------------------------- */

export function CtaSettingsForm({ value, onChange, errors, clearError }: SettingsFormProps<HomeCtaSettings>) {
  return (
    <SectionCard
      title="Chamada final à ação"
      description="Bloco “A sua próxima viagem começa aqui.” no final da página inicial."
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="cta-eyebrow" label="Linha de destaque (eyebrow)" error={errors.eyebrow} className="sm:col-span-2">
          <input
            id="cta-eyebrow"
            type="text"
            value={value.eyebrow}
            onChange={(event) => {
              clearError("eyebrow");
              onChange({ ...value, eyebrow: event.target.value });
            }}
            className={cn("input", errors.eyebrow && "input-invalid")}
          />
        </Field>
        <Field id="cta-title" label="Título" error={errors.title} counter={`${value.title.length}/90`}>
          <input
            id="cta-title"
            type="text"
            value={value.title}
            onChange={(event) => {
              clearError("title");
              onChange({ ...value, title: event.target.value });
            }}
            className={cn("input", errors.title && "input-invalid")}
            aria-invalid={Boolean(errors.title)}
          />
        </Field>
        <Field
          id="cta-highlight"
          label="Destaque do título (itálico)"
          error={errors.highlight}
          counter={`${value.highlight.length}/90`}
        >
          <input
            id="cta-highlight"
            type="text"
            value={value.highlight}
            onChange={(event) => {
              clearError("highlight");
              onChange({ ...value, highlight: event.target.value });
            }}
            className={cn("input", errors.highlight && "input-invalid")}
          />
        </Field>
        <Field
          id="cta-text"
          label="Texto de apoio"
          error={errors.text}
          counter={`${value.text.length}/500`}
          className="sm:col-span-2"
        >
          <textarea
            id="cta-text"
            rows={3}
            value={value.text}
            onChange={(event) => {
              clearError("text");
              onChange({ ...value, text: event.target.value });
            }}
            className={cn("textarea", errors.text && "input-invalid")}
            aria-invalid={Boolean(errors.text)}
          />
        </Field>
        <Field id="cta-button-label" label="Botão — texto" error={errors.button_label}>
          <input
            id="cta-button-label"
            type="text"
            value={value.button_label}
            onChange={(event) => {
              clearError("button_label");
              onChange({ ...value, button_label: event.target.value });
            }}
            className={cn("input", errors.button_label && "input-invalid")}
            aria-invalid={Boolean(errors.button_label)}
          />
        </Field>
        <Field id="cta-button-href" label="Botão — link" error={errors.button_href} hint="Ex.: /orcamento">
          <input
            id="cta-button-href"
            type="text"
            value={value.button_href}
            onChange={(event) => {
              clearError("button_href");
              onChange({ ...value, button_href: event.target.value });
            }}
            className={cn("input font-mono text-[13px]", errors.button_href && "input-invalid")}
            aria-invalid={Boolean(errors.button_href)}
          />
        </Field>
        <div className="sm:col-span-2">
          <ImageField
            id="cta-image"
            label="Imagem de fundo"
            required
            aspect="wide"
            value={value.image}
            onChange={(next) => {
              clearError("image");
              onChange({ ...value, image: next });
            }}
            error={errors.image}
          />
        </div>
      </div>
    </SectionCard>
  );
}

/* --------------------------------- Promo ---------------------------------- */

export function PromoSettingsForm({ value, onChange, errors, clearError }: SettingsFormProps<PromoSettings>) {
  return (
    <SectionCard
      title="Barra de comunicado"
      description="Faixa promocional no topo de todas as páginas do website, por cima do cabeçalho. Use apenas informação verdadeira e temporária."
    >
      <div className="space-y-5">
        <Toggle
          id="promo-enabled"
          checked={value.enabled}
          onChange={(checked) => onChange({ ...value, enabled: checked })}
          label="Mostrar barra de comunicado no website"
          description="Quando desligado, a barra não é apresentada em nenhuma página."
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="promo-label" label="Etiqueta" error={errors.label} counter={`${value.label.length}/40`}>
            <input
              id="promo-label"
              type="text"
              value={value.label}
              onChange={(event) => {
                clearError("label");
                onChange({ ...value, label: event.target.value });
              }}
              placeholder="Ex.: Novidade"
              className={cn("input", errors.label && "input-invalid")}
            />
          </Field>
          <Field
            id="promo-text"
            label="Mensagem"
            error={errors.text}
            counter={`${value.text.length}/240`}
            className="sm:col-span-2 sm:order-3"
          >
            <input
              id="promo-text"
              type="text"
              value={value.text}
              onChange={(event) => {
                clearError("text");
                onChange({ ...value, text: event.target.value });
              }}
              placeholder="Ex.: Novos roteiros disponíveis. Fale connosco para saber mais."
              className={cn("input", errors.text && "input-invalid")}
            />
          </Field>
          <Field id="promo-link-label" label="Link — texto" error={errors.link_label}>
            <input
              id="promo-link-label"
              type="text"
              value={value.link_label}
              onChange={(event) => {
                clearError("link_label");
                onChange({ ...value, link_label: event.target.value });
              }}
              placeholder="Ex.: Falar com a equipa"
              className={cn("input", errors.link_label && "input-invalid")}
            />
          </Field>
          <Field id="promo-link-href" label="Link — destino" error={errors.link_href} hint="Ex.: /contactos ou /orcamento">
            <input
              id="promo-link-href"
              type="text"
              value={value.link_href}
              onChange={(event) => {
                clearError("link_href");
                onChange({ ...value, link_href: event.target.value });
              }}
              placeholder="/contactos"
              className={cn("input font-mono text-[13px]", errors.link_href && "input-invalid")}
            />
          </Field>
        </div>

        <div className="rounded-2xl bg-ink-950 p-4 text-ivory sm:p-5">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-brand-amber">Pré-visualização</p>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-semibold">
            {value.label ? (
              <span className="rounded-full bg-ink-950 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-brand-amber ring-1 ring-brand-amber/40">
                {value.label}
              </span>
            ) : null}
            <span>{value.text || "A mensagem do comunicado aparece aqui."}</span>
            {value.link_label ? (
              <span className="underline decoration-brand-amber/60 underline-offset-4">{value.link_label} ↗</span>
            ) : null}
          </div>
        </div>
      </div>
    </SectionCard>
  );
}

/* -------------------------------- Contact --------------------------------- */

export function ContactSettingsForm({ value, onChange, errors, clearError }: SettingsFormProps<SiteContactSettings>) {
  const numberField = (className = "") => cn("input", className);

  return (
    <div className="space-y-5">
      <SectionCard
        title="Telefone e WhatsApp"
        description="Usados nos botões de contacto, no rodapé, no botão flutuante de WhatsApp e no formulário de orçamento."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            id="contact-phone"
            label="Telefone (formato internacional para links)"
            error={errors.phone}
            hint="Sem espaços, com indicativo. Ex.: +244947823260"
          >
            <input
              id="contact-phone"
              type="text"
              inputMode="tel"
              value={value.phone}
              onChange={(event) => {
                clearError("phone");
                onChange({ ...value, phone: event.target.value });
              }}
              className={cn("input font-mono text-[13.5px]", errors.phone && "input-invalid")}
              aria-invalid={Boolean(errors.phone)}
            />
          </Field>
          <Field id="contact-phone-display" label="Telefone (como aparece no site)" error={errors.phone_display}>
            <input
              id="contact-phone-display"
              type="text"
              value={value.phone_display}
              onChange={(event) => {
                clearError("phone_display");
                onChange({ ...value, phone_display: event.target.value });
              }}
              placeholder="+244 947 823 260"
              className={cn("input", errors.phone_display && "input-invalid")}
              aria-invalid={Boolean(errors.phone_display)}
            />
          </Field>
          <Field
            id="contact-whatsapp"
            label="WhatsApp (apenas dígitos, com indicativo)"
            error={errors.whatsapp}
            hint="Ex.: 244947823260. Gera o link wa.me."
            className="sm:col-span-2 sm:max-w-sm"
          >
            <input
              id="contact-whatsapp"
              type="text"
              inputMode="numeric"
              value={value.whatsapp}
              onChange={(event) => {
                clearError("whatsapp");
                onChange({ ...value, whatsapp: event.target.value });
              }}
              placeholder="244947823260"
              className={cn("input font-mono text-[13.5px]", errors.whatsapp && "input-invalid")}
              aria-invalid={Boolean(errors.whatsapp)}
            />
          </Field>
        </div>
      </SectionCard>

      <SectionCard title="Morada e horário" description="Apresentados na página de contactos, no rodapé e nos dados estruturados do Google.">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="contact-address" label="Morada / bairro" error={errors.address}>
            <input
              id="contact-address"
              type="text"
              value={value.address}
              onChange={(event) => {
                clearError("address");
                onChange({ ...value, address: event.target.value });
              }}
              className={cn("input", errors.address && "input-invalid")}
              aria-invalid={Boolean(errors.address)}
            />
          </Field>
          <Field id="contact-city" label="Cidade e província" error={errors.city}>
            <input
              id="contact-city"
              type="text"
              value={value.city}
              onChange={(event) => {
                clearError("city");
                onChange({ ...value, city: event.target.value });
              }}
              className={cn("input", errors.city && "input-invalid")}
              aria-invalid={Boolean(errors.city)}
            />
          </Field>
          <Field id="contact-hours" label="Horário" error={errors.hours} className="sm:col-span-2">
            <input
              id="contact-hours"
              type="text"
              value={value.hours}
              onChange={(event) => {
                clearError("hours");
                onChange({ ...value, hours: event.target.value });
              }}
              className={cn("input", errors.hours && "input-invalid")}
              aria-invalid={Boolean(errors.hours)}
            />
          </Field>
        </div>
      </SectionCard>

      <SectionCard
        title="Mapa e coordenadas"
        description="O botão “Abrir no Google Maps” usa o link do mapa; a página de contactos incorpora o mapa apenas se o URL de incorporação estiver preenchido."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            id="contact-map-url"
            label="Link para o Google Maps"
            error={errors.map_url}
            hint="Deixe em branco para ocultar o botão de direções."
            className="sm:col-span-2"
          >
            <input
              id="contact-map-url"
              type="url"
              value={value.map_url}
              onChange={(event) => {
                clearError("map_url");
                onChange({ ...value, map_url: event.target.value });
              }}
              placeholder="https://maps.app.goo.gl/…"
              className={cn("input text-[13px]", errors.map_url && "input-invalid")}
              aria-invalid={Boolean(errors.map_url)}
            />
          </Field>
          <Field
            id="contact-map-embed-url"
            label="URL de incorporação do mapa (iframe)"
            error={errors.map_embed_url}
            hint="Deve ser um URL https:// próprio para incorporar (ex.: google.com/maps?…&output=embed)."
            className="sm:col-span-2"
          >
            <input
              id="contact-map-embed-url"
              type="url"
              value={value.map_embed_url}
              onChange={(event) => {
                clearError("map_embed_url");
                onChange({ ...value, map_embed_url: event.target.value });
              }}
              placeholder="https://www.google.com/maps?q=…&output=embed"
              className={cn("input text-[13px]", errors.map_embed_url && "input-invalid")}
              aria-invalid={Boolean(errors.map_embed_url)}
            />
          </Field>
          <Field id="contact-lat" label="Latitude" error={errors["coordinates.lat"]}>
            <input
              id="contact-lat"
              type="number"
              step="any"
              value={value.coordinates.lat}
              onChange={(event) => {
                clearError("coordinates.lat");
                onChange({ ...value, coordinates: { ...value.coordinates, lat: Number(event.target.value) } });
              }}
              className={numberField(errors["coordinates.lat"] ? "input-invalid" : "")}
            />
          </Field>
          <Field id="contact-lng" label="Longitude" error={errors["coordinates.lng"]}>
            <input
              id="contact-lng"
              type="number"
              step="any"
              value={value.coordinates.lng}
              onChange={(event) => {
                clearError("coordinates.lng");
                onChange({ ...value, coordinates: { ...value.coordinates, lng: Number(event.target.value) } });
              }}
              className={numberField(errors["coordinates.lng"] ? "input-invalid" : "")}
            />
          </Field>
        </div>
      </SectionCard>
    </div>
  );
}

/* --------------------------------- Social --------------------------------- */

const SOCIAL_FIELDS: { key: keyof SiteSocialSettings; label: string; placeholder: string }[] = [
  { key: "facebook", label: "Facebook", placeholder: "https://www.facebook.com/…" },
  { key: "instagram", label: "Instagram", placeholder: "https://www.instagram.com/…" },
  { key: "linkedin", label: "LinkedIn", placeholder: "https://www.linkedin.com/…" },
  { key: "tiktok", label: "TikTok", placeholder: "https://www.tiktok.com/@…" },
  { key: "youtube", label: "YouTube", placeholder: "https://www.youtube.com/@…" },
  { key: "x", label: "X (Twitter)", placeholder: "https://x.com/…" },
];

export function SocialSettingsForm({ value, onChange, errors, clearError }: SettingsFormProps<SiteSocialSettings>) {
  return (
    <SectionCard
      title="Redes sociais"
      description="Preencha apenas as redes que a Okwenda utiliza realmente. Os ícones só aparecem no rodapé quando existe um URL válido."
    >
      <div className="grid gap-5 sm:grid-cols-2">
        {SOCIAL_FIELDS.map((field) => (
          <Field
            key={field.key}
            id={`social-${field.key}`}
            label={field.label}
            error={errors[field.key]}
            hint="Deixe em branco se não existir."
          >
            <input
              id={`social-${field.key}`}
              type="url"
              value={value[field.key]}
              onChange={(event) => {
                clearError(field.key);
                onChange({ ...value, [field.key]: event.target.value });
              }}
              placeholder={field.placeholder}
              className={cn("input text-[13px]", errors[field.key] && "input-invalid")}
              aria-invalid={Boolean(errors[field.key])}
            />
          </Field>
        ))}
      </div>
    </SectionCard>
  );
}

/* ----------------------------------- SEO ---------------------------------- */

export function SeoSettingsForm({ value, onChange, errors, clearError }: SettingsFormProps<SeoSettings>) {
  return (
    <SectionCard
      title="SEO e partilha"
      description="Título, descrição e imagem usados nos resultados de pesquisa e na pré-visualização ao partilhar o site."
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          id="seo-title"
          label="Título SEO"
          error={errors.title}
          counter={`${value.title.length}/70`}
          hint="Idealmente entre 50 e 70 caracteres."
          className="sm:col-span-2"
        >
          <input
            id="seo-title"
            type="text"
            value={value.title}
            onChange={(event) => {
              clearError("title");
              onChange({ ...value, title: event.target.value });
            }}
            className={cn("input", errors.title && "input-invalid")}
            aria-invalid={Boolean(errors.title)}
          />
        </Field>

        <Field
          id="seo-description"
          label="Descrição SEO"
          error={errors.description}
          counter={`${value.description.length}/165`}
          hint="Idealmente entre 120 e 165 caracteres."
          className="sm:col-span-2"
        >
          <textarea
            id="seo-description"
            rows={3}
            value={value.description}
            onChange={(event) => {
              clearError("description");
              onChange({ ...value, description: event.target.value });
            }}
            className={cn("textarea", errors.description && "input-invalid")}
            aria-invalid={Boolean(errors.description)}
          />
        </Field>

        <div className="sm:col-span-2">
          <ImageField
            id="seo-og-image"
            label="Imagem de partilha (Open Graph)"
            required
            aspect="wide"
            value={value.og_image}
            onChange={(next) => {
              clearError("og_image");
              onChange({ ...value, og_image: next });
            }}
            error={errors.og_image}
            hint="Recomendado: 1200 × 630 px."
          />
        </div>
      </div>

      {/* Pré-visualização de resultado de pesquisa */}
      <div className="mt-7 rounded-2xl border border-ink-900/[0.08] bg-ivory-50 p-4 sm:p-5">
        <p className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-slateink/70">
          Pré-visualização no Google
        </p>
        <div className="mt-3 rounded-xl bg-white p-4 shadow-[0_1px_2px_rgba(7,28,51,0.06)]">
          <p className="truncate text-[12px] text-[#202124]">okwenda — website oficial</p>
          <p className="mt-0.5 line-clamp-1 text-[18px] leading-snug text-[#1a0dab]">
            {value.title || "Título SEO"}
          </p>
          <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-[#4d5156]">
            {value.description || "A descrição SEO aparece aqui."}
          </p>
        </div>
      </div>
    </SectionCard>
  );
}
