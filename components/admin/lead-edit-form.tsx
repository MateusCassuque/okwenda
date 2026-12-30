"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowLeft, Loader2, Save } from "lucide-react";
import { z } from "zod";
import { useToast } from "@/components/providers/toast-provider";
import { ApiClientError, apiFetch } from "@/lib/api-client";
import {
  BUDGET_OPTIONS,
  DEFAULT_SERVICE_TYPES,
  LEAD_STATUSES,
  LEAD_STATUS_VALUES,
  ORIGIN_COUNTRIES,
} from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { LeadWithAssignee, UserRole } from "@/types";

const editSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(3, "Indique o nome completo.")
    .max(120, "O nome é demasiado longo.")
    .regex(/^[\p{L}\s'.-]+$/u, "Use apenas letras, espaços, hífenes e apóstrofos."),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s().-]{7,24}$/, "Indique um número de telefone válido."),
  email: z.string().trim().email("Indique um endereço de email válido.").max(160),
  destination: z.string().trim().min(2, "Indique o destino pretendido.").max(120),
  origin_country: z.string().trim().min(2, "Indique a província de origem.").max(80),
  travel_date: z
    .string()
    .trim()
    .regex(/^(\d{4}-\d{2}-\d{2})?$/, "Indique uma data válida."),
  passengers: z.coerce
    .number({ invalid_type_error: "Indique um número de passageiros válido." })
    .int("O número de passageiros deve ser inteiro.")
    .min(1, "Indique pelo menos 1 passageiro.")
    .max(30, "Para grupos com mais de 30 pessoas, use as observações."),
  service_type: z.string().trim().min(1, "Seleccione o tipo de serviço.").max(120),
  budget: z.string().trim().max(120, "O orçamento é demasiado longo."),
  observations: z.string().trim().max(1500, "As observações não podem exceder 1500 caracteres."),
  status: z.enum(LEAD_STATUS_VALUES),
  assigned_to: z.string(),
});

type FormValues = z.infer<typeof editSchema>;

interface AssigneeOption {
  id: string;
  full_name: string;
  role: UserRole;
}

function Field({
  id,
  label,
  error,
  className,
  children,
  hint,
}: {
  id: string;
  label: string;
  error?: string;
  className?: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="field-error">
          <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-[12px] text-slateink/80">{hint}</p>
      ) : null}
    </div>
  );
}

export function LeadEditForm({ lead, profiles }: { lead: LeadWithAssignee; profiles: AssigneeOption[] }) {
  const router = useRouter();
  const toast = useToast();
  const [serverError, setServerError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const serviceOptions = (DEFAULT_SERVICE_TYPES as readonly string[]).includes(lead.service_type)
    ? [...DEFAULT_SERVICE_TYPES]
    : [lead.service_type, ...DEFAULT_SERVICE_TYPES];
  const budgetOptions =
    lead.budget && !(BUDGET_OPTIONS as readonly string[]).includes(lead.budget)
      ? [lead.budget, ...BUDGET_OPTIONS]
      : [...BUDGET_OPTIONS];

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(editSchema),
    defaultValues: {
      full_name: lead.full_name,
      phone: lead.phone,
      email: lead.email,
      destination: lead.destination,
      origin_country: lead.origin_country,
      travel_date: lead.travel_date ?? "",
      passengers: lead.passengers,
      service_type: lead.service_type,
      budget: lead.budget ?? "",
      observations: lead.observations ?? "",
      status: lead.status,
      assigned_to: lead.assigned_to ?? "",
    },
  });

  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    try {
      await apiFetch(`/api/admin/leads/${lead.id}`, {
        method: "PATCH",
        json: {
          full_name: values.full_name,
          phone: values.phone,
          email: values.email,
          destination: values.destination,
          origin_country: values.origin_country,
          travel_date: values.travel_date || null,
          passengers: Number(values.passengers),
          service_type: values.service_type,
          budget: values.budget || null,
          observations: values.observations || null,
          status: values.status,
          assigned_to: values.assigned_to || null,
        },
      });
      setSaved(true);
      toast.success("Os dados da lead foram atualizados.", "Alterações guardadas");
      router.push(`/admin/leads/${lead.id}`);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.fieldErrors) {
          for (const [field, message] of Object.entries(err.fieldErrors)) {
            if (field in editSchema.shape) setError(field as keyof FormValues, { type: "server", message });
          }
        }
        setServerError(err.message);
        if (err.status === 401) router.replace("/admin/login");
      } else {
        setServerError("Não foi possível guardar as alterações. Tente novamente.");
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate aria-label="Editar lead" className="space-y-5">
      {serverError ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-[14px] font-medium leading-snug text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-[18px] w-[18px] shrink-0 text-rose-600" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-12">
        <section className="admin-card p-5 sm:p-7 xl:col-span-8" aria-labelledby="dados-cliente">
          <h2 id="dados-cliente" className="text-[15px] font-bold text-ink-950">
            Dados do cliente e da viagem
          </h2>
          <p className="mt-0.5 text-[12.5px] text-slateink">Campos validados da mesma forma que o formulário público.</p>

          <div className="mt-6 grid gap-x-5 gap-y-5 sm:grid-cols-2">
            <Field id="edit-full_name" label="Nome completo" error={errors.full_name?.message} className="sm:col-span-2">
              <input
                id="edit-full_name"
                type="text"
                autoComplete="off"
                aria-invalid={Boolean(errors.full_name)}
                className={cn("input", errors.full_name && "input-invalid")}
                {...register("full_name")}
              />
            </Field>

            <Field id="edit-phone" label="Telefone / WhatsApp" error={errors.phone?.message}>
              <input
                id="edit-phone"
                type="tel"
                autoComplete="off"
                aria-invalid={Boolean(errors.phone)}
                className={cn("input", errors.phone && "input-invalid")}
                {...register("phone")}
              />
            </Field>

            <Field id="edit-email" label="Email" error={errors.email?.message}>
              <input
                id="edit-email"
                type="email"
                autoComplete="off"
                aria-invalid={Boolean(errors.email)}
                className={cn("input", errors.email && "input-invalid")}
                {...register("email")}
              />
            </Field>

            <Field id="edit-destination" label="Destino pretendido" error={errors.destination?.message}>
              <input
                id="edit-destination"
                type="text"
                autoComplete="off"
                aria-invalid={Boolean(errors.destination)}
                className={cn("input", errors.destination && "input-invalid")}
                {...register("destination")}
              />
            </Field>

            <Field id="edit-origin_country" label="Província de origem" error={errors.origin_country?.message}>
              <input
                id="edit-origin_country"
                type="text"
                list="edit-paises"
                autoComplete="off"
                aria-invalid={Boolean(errors.origin_country)}
                className={cn("input", errors.origin_country && "input-invalid")}
                {...register("origin_country")}
              />
              <datalist id="edit-paises">
                {ORIGIN_COUNTRIES.map((country) => (
                  <option key={country} value={country} />
                ))}
              </datalist>
            </Field>

            <Field
              id="edit-travel_date"
              label="Data prevista da viagem"
              error={errors.travel_date?.message}
              hint="Deixe em branco se o cliente ainda não tem data definida."
            >
              <input
                id="edit-travel_date"
                type="date"
                aria-invalid={Boolean(errors.travel_date)}
                className={cn("input", errors.travel_date && "input-invalid")}
                {...register("travel_date")}
              />
            </Field>

            <Field id="edit-passengers" label="Nº de passageiros" error={errors.passengers?.message}>
              <input
                id="edit-passengers"
                type="number"
                inputMode="numeric"
                min={1}
                max={30}
                step={1}
                aria-invalid={Boolean(errors.passengers)}
                className={cn("input", errors.passengers && "input-invalid")}
                {...register("passengers", { valueAsNumber: true })}
              />
            </Field>

            <Field id="edit-service_type" label="Tipo de serviço" error={errors.service_type?.message}>
              <select
                id="edit-service_type"
                aria-invalid={Boolean(errors.service_type)}
                className={cn("select", errors.service_type && "input-invalid")}
                {...register("service_type")}
              >
                <option value="">Seleccione uma opção</option>
                {serviceOptions.map((service) => (
                  <option key={service} value={service}>
                    {service}
                  </option>
                ))}
              </select>
            </Field>

            <Field id="edit-budget" label="Orçamento estimado" error={errors.budget?.message}>
              <select id="edit-budget" className="select" {...register("budget")}>
                <option value="">Ainda não definido</option>
                {budgetOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </Field>

            <Field
              id="edit-observations"
              label="Observações"
              error={errors.observations?.message}
              className="sm:col-span-2"
              hint="Máximo 1500 caracteres."
            >
              <textarea
                id="edit-observations"
                rows={5}
                aria-invalid={Boolean(errors.observations)}
                className={cn("textarea", errors.observations && "input-invalid")}
                {...register("observations")}
              />
            </Field>
          </div>
        </section>

        <section className="admin-card h-fit p-5 sm:p-7 xl:col-span-4" aria-labelledby="acompanhamento-edicao">
          <h2 id="acompanhamento-edicao" className="text-[15px] font-bold text-ink-950">
            Estado e responsável
          </h2>
          <p className="mt-0.5 text-[12.5px] text-slateink">As mudanças ficam no histórico da lead.</p>

          <div className="mt-6 space-y-5">
            <Field id="edit-status" label="Estado da lead" error={errors.status?.message}>
              <select id="edit-status" className="select" {...register("status")}>
                {LEAD_STATUSES.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </Field>

            <Field id="edit-assigned_to" label="Responsável" error={errors.assigned_to?.message}>
              <select id="edit-assigned_to" className="select" {...register("assigned_to")}>
                <option value="">Sem responsável</option>
                {profiles.map((profile) => (
                  <option key={profile.id} value={profile.id}>
                    {profile.full_name}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div className="mt-7 flex flex-col gap-2.5 border-t border-ink-900/[0.07] pt-6">
            <button type="submit" disabled={isSubmitting || saved} className="btn btn-navy btn-lg w-full justify-center">
              {isSubmitting || saved ? (
                <Loader2 className="h-[18px] w-[18px] animate-spin" aria-hidden="true" />
              ) : (
                <Save className="h-[18px] w-[18px]" aria-hidden="true" />
              )}
              {saved ? "Guardado! A redirecionar…" : isSubmitting ? "A guardar…" : "Guardar alterações"}
            </button>
            <Link href={`/admin/leads/${lead.id}`} className="btn btn-outline w-full justify-center">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Cancelar
            </Link>
            <p className="mt-1 text-center text-[12px] text-slateink">
              {isDirty ? "Tem alterações por guardar." : "Sem alterações pendentes."}
            </p>
          </div>
        </section>
      </div>
    </form>
  );
}
