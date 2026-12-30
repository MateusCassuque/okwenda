"use client";

import { useMemo, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import type { ZodTypeAny } from "zod";
import { SmartImage } from "@/components/ui/smart-image";
import { ServiceIcon } from "@/components/ui/service-icon";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { EmptyState } from "@/components/admin/empty-state";
import { ImageField } from "@/components/admin/image-field";
import { Modal } from "@/components/admin/modal";
import { useToast } from "@/components/providers/toast-provider";
import { ApiClientError, apiFetch } from "@/lib/api-client";
import { SERVICE_ICON_OPTIONS } from "@/lib/constants";
import { destinationSchema, serviceSchema, testimonialSchema } from "@/lib/validations/content";
import { cn, formatDate } from "@/lib/utils";
import type { Destination, Service, Testimonial } from "@/types";

export type ContentKind = "destinations" | "services" | "testimonials";
type AnyItem = Destination | Service | Testimonial;
type FormState = Record<string, unknown>;

interface ContentManagerProps {
  kind: ContentKind;
  initialItems: AnyItem[];
}

interface KindConfig {
  singular: string;
  plural: string;
  description: string;
  emptyTitle: string;
  emptyText: string;
  schema: ZodTypeAny;
  empty: FormState;
  toForm: (item: AnyItem) => FormState;
  titleOf: (item: AnyItem) => string;
  subtitleOf: (item: AnyItem) => string;
  bodyOf: (item: AnyItem) => string;
}

const CONFIG: Record<ContentKind, KindConfig> = {
  destinations: {
    singular: "destino",
    plural: "Destinos",
    description: "Destinos publicados no website. Pode publicar, despublicar, destacar no carrossel da página inicial ou eliminar.",
    emptyTitle: "Ainda não há destinos",
    emptyText: "Crie o primeiro destino para que apareça no website público.",
    schema: destinationSchema,
    empty: {
      name: "",
      country: "",
      slug: "",
      description: "",
      image_url: "",
      featured: false,
      published: true,
      sort_order: 0,
    },
    toForm: (item) => {
      const d = item as Destination;
      return {
        name: d.name,
        country: d.country,
        slug: d.slug,
        description: d.description,
        image_url: d.image_url,
        featured: d.featured,
        published: d.published,
        sort_order: d.sort_order,
      };
    },
    titleOf: (item) => (item as Destination).name,
    subtitleOf: (item) => (item as Destination).country,
    bodyOf: (item) => (item as Destination).description,
  },
  services: {
    singular: "serviço",
    plural: "Serviços",
    description: "Serviços apresentados na página inicial e na página de serviços. A ordem define a posição no website.",
    emptyTitle: "Ainda não há serviços",
    emptyText: "Crie o primeiro serviço para o mostrar no website público.",
    schema: serviceSchema,
    empty: {
      title: "",
      description: "",
      image_url: "",
      icon: "Plane",
      published: true,
      sort_order: 0,
    },
    toForm: (item) => {
      const s = item as Service;
      return {
        title: s.title,
        description: s.description,
        image_url: s.image_url,
        icon: s.icon,
        published: s.published,
        sort_order: s.sort_order,
      };
    },
    titleOf: (item) => (item as Service).title,
    subtitleOf: (item) => (item as Service).icon,
    bodyOf: (item) => (item as Service).description,
  },
  testimonials: {
    singular: "testemunho",
    plural: "Testemunhos",
    description:
      "Depoimentos reais de clientes. A secção de testemunhos do website só aparece quando existe pelo menos um testemunho publicado.",
    emptyTitle: "Ainda não há testemunhos",
    emptyText:
      "Adicione apenas depoimentos reais, com autorização do cliente. Sem testemunhos publicados, a secção não aparece no site.",
    schema: testimonialSchema,
    empty: {
      client_name: "",
      testimonial: "",
      rating: 5,
      image_url: "",
      published: true,
    },
    toForm: (item) => {
      const t = item as Testimonial;
      return {
        client_name: t.client_name,
        testimonial: t.testimonial,
        rating: t.rating,
        image_url: t.image_url ?? "",
        published: t.published,
      };
    },
    titleOf: (item) => (item as Testimonial).client_name,
    subtitleOf: (item) => `${(item as Testimonial).rating} de 5 estrelas`,
    bodyOf: (item) => (item as Testimonial).testimonial,
  },
};

function sortItems(kind: ContentKind, items: AnyItem[]): AnyItem[] {
  if (kind === "testimonials") {
    return [...items].sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at));
  }
  return [...items].sort((a, b) => {
    const order = (a as Destination | Service).sort_order - (b as Destination | Service).sort_order;
    if (order !== 0) return order;
    return +new Date(a.created_at) - +new Date(b.created_at);
  });
}

export function ContentManager({ kind, initialItems }: ContentManagerProps) {
  const config = CONFIG[kind];
  const toast = useToast();
  const [items, setItems] = useState<AnyItem[]>(() => sortItems(kind, initialItems));
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(config.empty);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AnyItem | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const sorted = useMemo(() => sortItems(kind, items), [kind, items]);
  const publishedCount = items.filter((item) => (item as Destination).published).length;

  const setField = (key: string, value: unknown) => {
    setForm((current) => ({ ...current, [key]: value }));
    setFormErrors((current) => {
      if (!(key in current)) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(config.empty);
    setFormErrors({});
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (item: AnyItem) => {
    setEditingId(item.id);
    setForm(config.toForm(item));
    setFormErrors({});
    setFormError(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const payload: FormState = { ...form };
    if (kind === "destinations") {
      payload.slug = String(form.slug ?? "").trim();
    }
    if (kind === "testimonials") {
      payload.image_url = String(form.image_url ?? "").trim();
      payload.rating = Number(form.rating);
    }
    if (kind === "destinations" || kind === "services") {
      payload.sort_order = Number(form.sort_order ?? 0);
    }

    const parsed = config.schema.safeParse(payload);
    if (!parsed.success) {
      const flattened = parsed.error.flatten().fieldErrors as Record<string, string[] | undefined>;
      const nextErrors: Record<string, string> = {};
      for (const [field, messages] of Object.entries(flattened)) {
        if (messages && messages.length > 0) nextErrors[field] = messages[0];
      }
      setFormErrors(nextErrors);
      setFormError("Verifique os campos assinalados.");
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        const response = await apiFetch<{ ok: boolean; data: AnyItem }>(`/api/admin/content/${kind}/${editingId}`, {
          method: "PATCH",
          json: parsed.data,
        });
        setItems((current) => current.map((item) => (item.id === editingId ? response.data : item)));
        toast.success(`O ${config.singular} “${config.titleOf(response.data)}” foi atualizado.`);
      } else {
        const response = await apiFetch<{ ok: boolean; data: AnyItem }>(`/api/admin/content/${kind}`, {
          method: "POST",
          json: parsed.data,
        });
        setItems((current) => [...current, response.data]);
        toast.success(`O ${config.singular} “${config.titleOf(response.data)}” foi criado.`);
      }
      setModalOpen(false);
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.fieldErrors) setFormErrors(err.fieldErrors);
        setFormError(err.message);
      } else {
        setFormError("Não foi possível guardar. Tente novamente.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublished = async (item: AnyItem) => {
    const published = (item as Destination).published;
    const nextValue = !published;
    setTogglingId(item.id);
    setItems((current) =>
      current.map((entry) => (entry.id === item.id ? ({ ...entry, published: nextValue } as AnyItem) : entry)),
    );
    try {
      const response = await apiFetch<{ ok: boolean; data: AnyItem }>(`/api/admin/content/${kind}/${item.id}`, {
        method: "PATCH",
        json: { published: nextValue },
      });
      setItems((current) => current.map((entry) => (entry.id === item.id ? response.data : entry)));
      toast.success(
        nextValue
          ? `“${config.titleOf(item)}” está agora visível no website.`
          : `“${config.titleOf(item)}” foi ocultado do website.`,
        nextValue ? "Publicado" : "Despublicado",
      );
    } catch (err) {
      setItems((current) =>
        current.map((entry) => (entry.id === item.id ? ({ ...entry, published } as AnyItem) : entry)),
      );
      toast.error(err instanceof ApiClientError ? err.message : "Não foi possível alterar a publicação.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    try {
      await apiFetch(`/api/admin/content/${kind}/${target.id}`, { method: "DELETE" });
      setItems((current) => current.filter((entry) => entry.id !== target.id));
      toast.success(`“${config.titleOf(target)}” foi eliminado definitivamente.`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Não foi possível eliminar.");
    }
  };

  const renderFields = () => {
    if (kind === "destinations") {
      return (
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="destination-name" className="label">
              Nome do destino <span className="text-brand-red">*</span>
            </label>
            <input
              id="destination-name"
              type="text"
              value={String(form.name ?? "")}
              onChange={(event) => setField("name", event.target.value)}
              placeholder="Ex.: Lubango"
              aria-invalid={Boolean(formErrors.name)}
              className={cn("input", formErrors.name && "input-invalid")}
            />
            <FieldError message={formErrors.name} />
          </div>
          <div>
            <label htmlFor="destination-country" className="label">
              Província <span className="text-brand-red">*</span>
            </label>
            <input
              id="destination-country"
              type="text"
              value={String(form.country ?? "")}
              onChange={(event) => setField("country", event.target.value)}
              placeholder="Ex.: Huíla"
              aria-invalid={Boolean(formErrors.country)}
              className={cn("input", formErrors.country && "input-invalid")}
            />
            <FieldError message={formErrors.country} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="destination-description" className="label">
              Descrição <span className="text-brand-red">*</span>
            </label>
            <textarea
              id="destination-description"
              rows={4}
              value={String(form.description ?? "")}
              onChange={(event) => setField("description", event.target.value)}
              placeholder="Texto apresentado no cartão do destino e na página de detalhe."
              aria-invalid={Boolean(formErrors.description)}
              className={cn("textarea", formErrors.description && "input-invalid")}
            />
            <FieldError message={formErrors.description} />
          </div>
          <div className="sm:col-span-2">
            <ImageField
              id="destination-image"
              label="Imagem de destaque"
              required
              value={String(form.image_url ?? "")}
              onChange={(value) => setField("image_url", value)}
              error={formErrors.image_url}
              hint="Recomendado: imagem horizontal com pelo menos 1600 px de largura."
            />
          </div>
          <div>
            <label htmlFor="destination-slug" className="label">
              Slug (URL)
            </label>
            <input
              id="destination-slug"
              type="text"
              value={String(form.slug ?? "")}
              onChange={(event) => setField("slug", event.target.value)}
              placeholder="Gerado automaticamente a partir do nome"
              aria-invalid={Boolean(formErrors.slug)}
              className={cn("input font-mono text-[13px]", formErrors.slug && "input-invalid")}
            />
            <FieldError message={formErrors.slug} />
            <p className="mt-1.5 text-[12px] text-slateink/80">Endereço público: /destinos/&lt;slug&gt;</p>
          </div>
          <div>
            <label htmlFor="destination-sort" className="label">
              Ordem de apresentação
            </label>
            <input
              id="destination-sort"
              type="number"
              min={0}
              max={999}
              value={Number(form.sort_order ?? 0)}
              onChange={(event) => setField("sort_order", event.target.value)}
              aria-invalid={Boolean(formErrors.sort_order)}
              className={cn("input", formErrors.sort_order && "input-invalid")}
            />
            <FieldError message={formErrors.sort_order} />
            <p className="mt-1.5 text-[12px] text-slateink/80">Números menores aparecem primeiro.</p>
          </div>
          <div className="flex flex-col gap-3 rounded-2xl border border-ink-900/[0.07] bg-ivory-50 p-4 sm:col-span-2 sm:flex-row sm:gap-8">
            <label className="flex cursor-pointer items-start gap-2.5 text-[13.5px] font-semibold text-ink-900">
              <input
                type="checkbox"
                checked={Boolean(form.published)}
                onChange={(event) => setField("published", event.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#0C6FE8]"
              />
              Publicado no website
            </label>
            <label className="flex cursor-pointer items-start gap-2.5 text-[13.5px] font-semibold text-ink-900">
              <input
                type="checkbox"
                checked={Boolean(form.featured)}
                onChange={(event) => setField("featured", event.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#0C6FE8]"
              />
              Destacar no carrossel da página inicial
            </label>
          </div>
        </div>
      );
    }

    if (kind === "services") {
      return (
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="service-title" className="label">
              Título do serviço <span className="text-brand-red">*</span>
            </label>
            <input
              id="service-title"
              type="text"
              value={String(form.title ?? "")}
              onChange={(event) => setField("title", event.target.value)}
              placeholder="Ex.: Roteiros e pacotes nacionais"
              aria-invalid={Boolean(formErrors.title)}
              className={cn("input", formErrors.title && "input-invalid")}
            />
            <FieldError message={formErrors.title} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="service-description" className="label">
              Descrição <span className="text-brand-red">*</span>
            </label>
            <textarea
              id="service-description"
              rows={4}
              value={String(form.description ?? "")}
              onChange={(event) => setField("description", event.target.value)}
              aria-invalid={Boolean(formErrors.description)}
              className={cn("textarea", formErrors.description && "input-invalid")}
            />
            <FieldError message={formErrors.description} />
          </div>
          <div className="sm:col-span-2">
            <ImageField
              id="service-image"
              label="Imagem do serviço"
              required
              value={String(form.image_url ?? "")}
              onChange={(value) => setField("image_url", value)}
              error={formErrors.image_url}
            />
          </div>
          <div>
            <label htmlFor="service-icon" className="label">
              Ícone
            </label>
            <div className="flex items-center gap-2.5">
              <span className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-xl bg-ink-950 text-brand-amber">
                <ServiceIcon name={String(form.icon ?? "Globe2")} className="h-5 w-5" aria-hidden="true" />
              </span>
              <select
                id="service-icon"
                value={String(form.icon ?? "Globe2")}
                onChange={(event) => setField("icon", event.target.value)}
                className="select"
              >
                {SERVICE_ICON_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <FieldError message={formErrors.icon} />
          </div>
          <div>
            <label htmlFor="service-sort" className="label">
              Ordem de apresentação
            </label>
            <input
              id="service-sort"
              type="number"
              min={0}
              max={999}
              value={Number(form.sort_order ?? 0)}
              onChange={(event) => setField("sort_order", event.target.value)}
              className={cn("input", formErrors.sort_order && "input-invalid")}
            />
            <FieldError message={formErrors.sort_order} />
            <p className="mt-1.5 text-[12px] text-slateink/80">Números menores aparecem primeiro.</p>
          </div>
          <div className="rounded-2xl border border-ink-900/[0.07] bg-ivory-50 p-4 sm:col-span-2">
            <label className="flex cursor-pointer items-start gap-2.5 text-[13.5px] font-semibold text-ink-900">
              <input
                type="checkbox"
                checked={Boolean(form.published)}
                onChange={(event) => setField("published", event.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#0C6FE8]"
              />
              Publicado no website
            </label>
          </div>
        </div>
      );
    }

    return (
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="testimonial-name" className="label">
            Nome do cliente <span className="text-brand-red">*</span>
          </label>
          <input
            id="testimonial-name"
            type="text"
            value={String(form.client_name ?? "")}
            onChange={(event) => setField("client_name", event.target.value)}
            placeholder="Ex.: Maria Fernandes"
            aria-invalid={Boolean(formErrors.client_name)}
            className={cn("input", formErrors.client_name && "input-invalid")}
          />
          <FieldError message={formErrors.client_name} />
        </div>
        <div>
          <label htmlFor="testimonial-rating" className="label">
            Avaliação
          </label>
          <select
            id="testimonial-rating"
            value={Number(form.rating ?? 5)}
            onChange={(event) => setField("rating", Number(event.target.value))}
            className={cn("select", formErrors.rating && "input-invalid")}
          >
            {[5, 4, 3, 2, 1].map((value) => (
              <option key={value} value={value}>
                {value} {value === 1 ? "estrela" : "estrelas"}
                {value === 5 ? " — Excelente" : value === 4 ? " — Muito bom" : value === 3 ? " — Bom" : ""}
              </option>
            ))}
          </select>
          <FieldError message={formErrors.rating} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="testimonial-text" className="label">
            Testemunho <span className="text-brand-red">*</span>
          </label>
          <textarea
            id="testimonial-text"
            rows={5}
            value={String(form.testimonial ?? "")}
            onChange={(event) => setField("testimonial", event.target.value)}
            placeholder="Transcreva o depoimento real do cliente, com a autorização para publicação."
            aria-invalid={Boolean(formErrors.testimonial)}
            className={cn("textarea", formErrors.testimonial && "input-invalid")}
          />
          <FieldError message={formErrors.testimonial} />
        </div>
        <div className="sm:col-span-2">
          <ImageField
            id="testimonial-image"
            label="Fotografia do cliente (opcional)"
            value={String(form.image_url ?? "")}
            onChange={(value) => setField("image_url", value)}
            error={formErrors.image_url}
            hint="Sem fotografia, mostramos as iniciais do cliente."
            aspect="square"
          />
        </div>
        <div className="rounded-2xl border border-ink-900/[0.07] bg-ivory-50 p-4 sm:col-span-2">
          <label className="flex cursor-pointer items-start gap-2.5 text-[13.5px] font-semibold text-ink-900">
            <input
              type="checkbox"
              checked={Boolean(form.published)}
              onChange={(event) => setField("published", event.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#0C6FE8]"
            />
            Publicado no website
          </label>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="admin-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] text-slateink">
          <span>
            <strong className="font-bold text-ink-950">{items.length}</strong> {items.length === 1 ? "registado" : "registados"}
          </span>
          <span>
            <strong className="font-bold text-emerald-700">{publishedCount}</strong> publicados no site
          </span>
          <span>
            <strong className="font-bold text-ink-950">{items.length - publishedCount}</strong> ocultos
          </span>
        </div>
        <button type="button" onClick={openCreate} className="btn btn-navy btn-sm shrink-0">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Novo {config.singular}
        </button>
      </div>

      {sorted.length === 0 ? (
        <EmptyState
          icon={Plus}
          title={config.emptyTitle}
          description={config.emptyText}
          action={
            <button type="button" onClick={openCreate} className="btn btn-navy btn-sm">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Criar {config.singular}
            </button>
          }
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence initial={false}>
            {sorted.map((item) => {
              const published = (item as Destination).published;
              const toggling = togglingId === item.id;
              return (
                <motion.li
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.22 }}
                  className={cn(
                    "admin-card flex flex-col overflow-hidden transition",
                    !published && "border-dashed bg-ivory-50/60",
                  )}
                >
                  {kind === "testimonials" ? (
                    <div className="flex items-start gap-3 px-5 pt-5">
                      {(item as Testimonial).image_url ? (
                        <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-ink-900/10">
                          <SmartImage
                            src={(item as Testimonial).image_url as string}
                            alt=""
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </span>
                      ) : (
                        <span
                          aria-hidden="true"
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink-950 font-display text-lg font-semibold text-brand-amber"
                        >
                          {config.titleOf(item).trim().charAt(0).toUpperCase()}
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-[15px] font-bold text-ink-950">{config.titleOf(item)}</h3>
                        <div className="mt-1 flex items-center gap-0.5" aria-label={`Avaliação: ${(item as Testimonial).rating} de 5`}>
                          {Array.from({ length: 5 }).map((_, index) => (
                            <Star
                              key={index}
                              className={cn(
                                "h-3.5 w-3.5",
                                index < (item as Testimonial).rating
                                  ? "fill-brand-amber text-brand-amber"
                                  : "text-ink-900/15",
                              )}
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                      </div>
                      <span
                        className={cn(
                          "chip shrink-0",
                          published ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20" : "bg-slate-100 text-slate-600 ring-slate-500/20",
                        )}
                      >
                        {published ? "Publicado" : "Oculto"}
                      </span>
                    </div>
                  ) : (
                    <div className="relative aspect-[16/9] bg-ink-900">
                      <SmartImage
                        src={(item as Destination).image_url}
                        alt=""
                        fill
                        sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 92vw"
                        className={cn("object-cover", !published && "opacity-60 grayscale")}
                      />
                      <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                        <span
                          className={cn(
                            "chip backdrop-blur",
                            published
                              ? "bg-emerald-500/90 text-white ring-emerald-400/40"
                              : "bg-ink-950/75 text-ivory ring-white/10",
                          )}
                        >
                          {published ? <Eye className="h-3 w-3" aria-hidden="true" /> : <EyeOff className="h-3 w-3" aria-hidden="true" />}
                          {published ? "Publicado" : "Oculto"}
                        </span>
                        {kind === "destinations" && (item as Destination).featured ? (
                          <span className="chip bg-brand-amber text-ink-950 ring-brand-amber">Destaque</span>
                        ) : null}
                      </div>
                      {kind === "destinations" || kind === "services" ? (
                        <span className="absolute bottom-3 right-3 rounded-full bg-ink-950/70 px-2.5 py-1 text-[11px] font-bold text-ivory backdrop-blur">
                          Ordem #{(item as Destination | Service).sort_order}
                        </span>
                      ) : null}
                    </div>
                  )}

                  <div className="flex flex-1 flex-col p-5">
                    {kind !== "testimonials" ? (
                      <h3 className="text-[15.5px] font-bold leading-snug text-ink-950">{config.titleOf(item)}</h3>
                    ) : null}
                    <p className="mt-0.5 flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.12em] text-slateink/80">
                      {kind === "services" ? (
                        <ServiceIcon name={(item as Service).icon} className="h-3.5 w-3.5 text-brand-blue" aria-hidden="true" />
                      ) : null}
                      {kind === "services"
                        ? SERVICE_ICON_OPTIONS.find((option) => option.value === (item as Service).icon)?.label ??
                          (item as Service).icon
                        : kind === "destinations"
                          ? config.subtitleOf(item)
                          : `Adicionado em ${formatDate(item.created_at)}`}
                    </p>
                    <p className="mt-2.5 line-clamp-2 text-[13.5px] leading-relaxed text-slateink">{config.bodyOf(item)}</p>
                    {kind === "destinations" ? (
                      <p className="mt-2 truncate font-mono text-[11.5px] text-slateink/75">
                        /destinos/{(item as Destination).slug}
                      </p>
                    ) : null}

                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-ink-900/[0.06] pt-4">
                      <button
                        type="button"
                        onClick={() => void handleTogglePublished(item)}
                        disabled={toggling}
                        className={cn(
                          "btn btn-sm",
                          published ? "btn-outline" : "btn-navy",
                        )}
                        aria-label={published ? `Despublicar ${config.titleOf(item)}` : `Publicar ${config.titleOf(item)}`}
                      >
                        {toggling ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : published ? (
                          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {published ? "Despublicar" : "Publicar"}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="btn btn-ghost btn-sm"
                        aria-label={`Editar ${config.titleOf(item)}`}
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="btn btn-ghost btn-sm ml-auto text-slateink hover:bg-rose-50 hover:text-brand-red"
                        aria-label={`Eliminar ${config.titleOf(item)}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editingId ? `Editar ${config.singular}` : `Novo ${config.singular}`}
        description={
          editingId
            ? "Altere os campos e guarde. As alterações ficam visíveis no website de imediato."
            : `Preencha os dados do novo ${config.singular}.`
        }
        size="lg"
        footer={
          <>
            <button type="button" onClick={closeModal} disabled={saving} className="btn btn-outline">
              Cancelar
            </button>
            <button type="submit" form="content-form" disabled={saving} className="btn btn-navy">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              {saving ? "A guardar…" : editingId ? "Guardar alterações" : `Criar ${config.singular}`}
            </button>
          </>
        }
      >
        <form id="content-form" onSubmit={handleSubmit} noValidate className="space-y-5">
          {formError ? (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-[13.5px] font-medium leading-snug text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-[18px] w-[18px] shrink-0 text-rose-600" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          ) : null}
          {renderFields()}
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Eliminar ${config.singular} definitivamente?`}
        message={
          deleteTarget
            ? `“${config.titleOf(deleteTarget)}” será removido do painel e do website. Esta ação não pode ser revertida.`
            : ""
        }
        confirmLabel="Eliminar"
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="field-error">
      <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}
