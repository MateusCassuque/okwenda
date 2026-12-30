"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertCircle, CheckCircle2, Loader2, MessageCircle, Send } from "lucide-react";
import { z } from "zod";
import {
  BUDGET_OPTIONS,
  DEFAULT_SERVICE_TYPES,
  LEAD_SUCCESS_MESSAGE,
  ORIGIN_COUNTRIES,
  whatsappUrl,
} from "@/lib/constants";
import { cn } from "@/lib/utils";

const digitsOnly = (value: string) => value.replace(/\D/g, "");

function isTodayOrFuture(value: string) {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date.getTime() >= today.getTime();
}

const leadFormClientSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(3, "Indique o seu nome completo.")
    .max(120, "O nome é demasiado longo.")
    .regex(/^[\p{L}\s'.-]+$/u, "Use apenas letras, espaços, hífenes e apóstrofos."),
  phone: z
    .string()
    .trim()
    .min(7, "Indique o seu número de telefone ou WhatsApp.")
    .max(24, "O número de telefone é demasiado longo.")
    .regex(/^\+?[0-9\s().-]{7,24}$/, "Indique um número válido (ex.: +244 947 823 260).")
    .refine((value) => {
      const count = digitsOnly(value).length;
      return count >= 7 && count <= 15;
    }, "Indique um número válido com indicativo do país."),
  email: z
    .string()
    .trim()
    .min(1, "Indique o seu email.")
    .email("Indique um endereço de email válido.")
    .max(160, "O email é demasiado longo."),
  destination: z
    .string()
    .trim()
    .min(2, "Indique o destino pretendido.")
    .max(120, "O destino é demasiado longo."),
  origin_country: z
    .string()
    .trim()
    .min(2, "Indique a província de origem.")
    .max(80, "A província de origem é demasiado longa."),
  travel_date: z
    .string()
    .min(1, "Indique a data prevista da viagem.")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Indique uma data válida.")
    .refine(isTodayOrFuture, "A data prevista deve ser hoje ou uma data futura."),
  passengers: z.coerce
    .number({ invalid_type_error: "Indique um número de passageiros válido." })
    .int("O número de passageiros deve ser inteiro.")
    .min(1, "Indique pelo menos 1 passageiro.")
    .max(30, "Para grupos com mais de 30 pessoas, fale connosco directamente."),
  service_type: z.string().min(1, "Seleccione o tipo de serviço pretendido.").max(120),
  budget: z.string().max(120, "O orçamento é demasiado longo.").optional().or(z.literal("")),
  observations: z
    .string()
    .max(1500, "As observações não podem exceder 1500 caracteres.")
    .optional()
    .or(z.literal("")),
  accepted_terms: z.boolean().refine((value) => value === true, {
    message: "É necessário autorizar o tratamento dos dados para enviarmos a proposta.",
  }),
  website: z.string().max(0).optional().or(z.literal("")),
});

type FormValues = z.infer<typeof leadFormClientSchema>;

interface LeadFormProps {
  initialToken: string;
  destinations: string[];
  whatsapp: string;
  phoneDisplay: string;
  defaultDestination?: string;
  defaultService?: string;
  minDate: string;
}

function Field({
  id,
  label,
  error,
  required,
  optional,
  className,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
  optional?: boolean;
  className?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {label}
        {required ? <span className="text-brand-red"> *</span> : null}
        {optional ? <span className="ml-1.5 font-normal text-slateink/70">(opcional)</span> : null}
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

export function LeadForm({
  initialToken,
  destinations,
  whatsapp,
  phoneDisplay,
  defaultDestination = "",
  defaultService = "",
  minDate,
}: LeadFormProps) {
  const reduceMotion = useReducedMotion();
  const [token, setToken] = useState(initialToken);
  const [status, setStatus] = useState<"idle" | "success">("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const successRef = useRef<HTMLHeadingElement>(null);

  const defaultValues: FormValues = {
    full_name: "",
    phone: "",
    email: "",
    destination: defaultDestination,
    origin_country: "Huíla",
    travel_date: "",
    passengers: 1,
    service_type: (DEFAULT_SERVICE_TYPES as readonly string[]).includes(defaultService) ? defaultService : "",
    budget: "",
    observations: "",
    accepted_terms: false,
    website: "",
  };

  const {
    register,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(leadFormClientSchema),
    defaultValues,
    mode: "onTouched",
  });

  const refreshToken = useCallback(async (): Promise<string | null> => {
    try {
      const response = await fetch("/api/form-token", { cache: "no-store" });
      if (!response.ok) return null;
      const data = (await response.json()) as { token?: string };
      if (data.token) {
        setToken(data.token);
        return data.token;
      }
    } catch {
      // sem rede: devolve null e mostramos mensagem amigável
    }
    return null;
  }, []);

  useEffect(() => {
    if (!token) void refreshToken();
  }, [token, refreshToken]);

  useEffect(() => {
    if (status === "success") {
      const timer = window.setTimeout(() => successRef.current?.focus(), 80);
      return () => window.clearTimeout(timer);
    }
  }, [status]);

  const observationsLength = (watch("observations") ?? "").length;

  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    let activeToken = token;
    if (!activeToken) {
      activeToken = (await refreshToken()) ?? "";
    }

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: values.full_name,
          phone: values.phone,
          email: values.email,
          destination: values.destination,
          origin_country: values.origin_country,
          travel_date: values.travel_date,
          passengers: values.passengers,
          service_type: values.service_type,
          budget: values.budget || null,
          observations: values.observations || null,
          accepted_terms: values.accepted_terms,
          website: values.website ?? "",
          formToken: activeToken,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (response.ok && data.ok) {
        setStatus("success");
        reset({ ...defaultValues, website: "" });
        void refreshToken();
        return;
      }

      if (data.fieldErrors) {
        let hasFormTokenError = false;
        for (const [field, message] of Object.entries(data.fieldErrors)) {
          if (!message) continue;
          if (field === "formToken") {
            hasFormTokenError = true;
            continue;
          }
          if (field in defaultValues) {
            setError(field as keyof FormValues, { type: "server", message });
          }
        }
        if (hasFormTokenError) {
          await refreshToken();
        }
      }

      setServerError(
        data.error ||
          (response.status === 429
            ? "Demasiados pedidos em pouco tempo. Aguarde alguns minutos e tente novamente."
            : "Não foi possível enviar o pedido. Verifique os dados e tente novamente."),
      );
    } catch {
      setServerError(
        "Não foi possível enviar o pedido. Verifique a sua ligação à Internet e tente novamente, ou fale connosco pelo WhatsApp.",
      );
    }
  };

  const startNewRequest = () => {
    setServerError(null);
    setStatus("idle");
    void refreshToken();
  };

  const whatsappHref = whatsappUrl(
    whatsapp,
    "Olá, Okwenda! Acabei de enviar um pedido de orçamento pelo site e gostaria de falar convosco.",
  );

  if (status === "success") {
    return (
      <div className="card p-6 sm:p-10" aria-live="polite">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center py-6 text-center sm:py-10"
        >
          <motion.span
            initial={reduceMotion ? false : { scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 210, damping: 16, delay: 0.08 }}
            className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/70"
          >
            <CheckCircle2 className="h-10 w-10" aria-hidden="true" />
          </motion.span>
          <h2
            ref={successRef}
            tabIndex={-1}
            className="mt-7 font-display text-[2.2rem] font-medium leading-tight tracking-[-0.015em] text-ink-950 outline-none sm:text-[2.6rem]"
          >
            Pedido enviado com sucesso
          </h2>
          <p className="mt-4 max-w-md text-pretty text-[16px] leading-relaxed text-ink-800">
            {LEAD_SUCCESS_MESSAGE}
          </p>
          <div className="mt-8 flex w-full max-w-sm flex-col gap-3">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-lg w-full bg-[#1FA855] text-white shadow-[0_16px_40px_-16px_rgba(31,168,85,0.8)] hover:-translate-y-0.5 hover:bg-[#178f47]"
            >
              <MessageCircle className="h-[18px] w-[18px]" aria-hidden="true" />
              Falar agora no WhatsApp
            </a>
            <button type="button" onClick={startNewRequest} className="btn btn-outline btn-lg w-full">
              Enviar outro pedido
            </button>
          </div>
          <p className="mt-6 text-[13px] text-slateink">Também pode ligar-nos para {phoneDisplay}.</p>
        </motion.div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      aria-busy={isSubmitting}
      className="card p-6 sm:p-9"
      aria-label="Formulário de pedido de orçamento"
    >
      <div className="mb-7">
        <p className="eyebrow text-brand-blue">
          <span aria-hidden="true" className="h-px w-7 bg-brand-blue" />
          Pedido de orçamento
        </p>
        <h2 className="mt-3 font-display text-[2rem] font-medium leading-tight tracking-[-0.015em] text-ink-950 sm:text-[2.35rem]">
          Conte-nos a viagem que tem em mente
        </h2>
        <p className="mt-2 text-[14.5px] leading-relaxed text-slateink">
          Os campos marcados com <span className="font-semibold text-brand-red">*</span> são obrigatórios. Respondemos o
          mais breve possível.
        </p>
      </div>

      {serverError ? (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-[14px] font-medium leading-snug text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-[18px] w-[18px] shrink-0 text-rose-600" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      ) : null}

      <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
        <Field id="full_name" label="Nome completo" required error={errors.full_name?.message} className="sm:col-span-2">
          <input
            id="full_name"
            type="text"
            autoComplete="name"
            placeholder="Ex.: Ana Manuel dos Santos"
            aria-invalid={Boolean(errors.full_name)}
            aria-describedby={errors.full_name ? "full_name-error" : undefined}
            className={cn("input", errors.full_name && "input-invalid")}
            {...register("full_name")}
          />
        </Field>

        <Field id="phone" label="Telefone / WhatsApp" required error={errors.phone?.message}>
          <input
            id="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            placeholder="+244 9XX XXX XXX"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "phone-error" : undefined}
            className={cn("input", errors.phone && "input-invalid")}
            {...register("phone")}
          />
        </Field>

        <Field id="email" label="Email" required error={errors.email?.message}>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="nome@exemplo.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            className={cn("input", errors.email && "input-invalid")}
            {...register("email")}
          />
        </Field>

        <Field id="destination" label="Destino pretendido" required error={errors.destination?.message}>
          <input
            id="destination"
            type="text"
            list="okwenda-destinos"
            autoComplete="off"
            placeholder="Ex.: Lubango, Namibe, Lobito…"
            aria-invalid={Boolean(errors.destination)}
            aria-describedby={errors.destination ? "destination-error" : undefined}
            className={cn("input", errors.destination && "input-invalid")}
            {...register("destination")}
          />
          <datalist id="okwenda-destinos">
            {destinations.map((destination) => (
              <option key={destination} value={destination} />
            ))}
          </datalist>
        </Field>

        <Field id="origin_country" label="Província de origem" required error={errors.origin_country?.message}>
          <input
            id="origin_country"
            type="text"
            list="okwenda-provincias"
            autoComplete="address-level1"
            placeholder="Ex.: Huíla"
            aria-invalid={Boolean(errors.origin_country)}
            aria-describedby={errors.origin_country ? "origin_country-error" : undefined}
            className={cn("input", errors.origin_country && "input-invalid")}
            {...register("origin_country")}
          />
          <datalist id="okwenda-provincias">
            {ORIGIN_COUNTRIES.map((country) => (
              <option key={country} value={country} />
            ))}
          </datalist>
        </Field>

        <Field id="travel_date" label="Data prevista da viagem" required error={errors.travel_date?.message}>
          <input
            id="travel_date"
            type="date"
            min={minDate}
            aria-invalid={Boolean(errors.travel_date)}
            aria-describedby={errors.travel_date ? "travel_date-error" : undefined}
            className={cn("input", errors.travel_date && "input-invalid")}
            {...register("travel_date")}
          />
        </Field>

        <Field id="passengers" label="Nº de passageiros" required error={errors.passengers?.message}>
          <input
            id="passengers"
            type="number"
            inputMode="numeric"
            min={1}
            max={30}
            step={1}
            aria-invalid={Boolean(errors.passengers)}
            aria-describedby={errors.passengers ? "passengers-error" : undefined}
            className={cn("input", errors.passengers && "input-invalid")}
            {...register("passengers", { valueAsNumber: true })}
          />
        </Field>

        <Field id="service_type" label="Tipo de serviço" required error={errors.service_type?.message}>
          <select
            id="service_type"
            aria-invalid={Boolean(errors.service_type)}
            aria-describedby={errors.service_type ? "service_type-error" : undefined}
            className={cn("select", errors.service_type && "input-invalid")}
            {...register("service_type")}
          >
            <option value="">Seleccione uma opção</option>
            {DEFAULT_SERVICE_TYPES.map((service) => (
              <option key={service} value={service}>
                {service}
              </option>
            ))}
          </select>
        </Field>

        <Field id="budget" label="Orçamento estimado" optional error={errors.budget?.message}>
          <select id="budget" className={cn("select", errors.budget && "input-invalid")} {...register("budget")}>
            <option value="">Ainda não definido</option>
            {BUDGET_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </Field>

        <Field
          id="observations"
          label="Observações"
          optional
          className="sm:col-span-2"
          error={errors.observations?.message}
          hint="Conte-nos preferências de datas, hotel, roteiro ou qualquer detalhe especial."
        >
          <textarea
            id="observations"
            rows={4}
            maxLength={1500}
            placeholder="Ex.: Viagem em família, 2 adultos e 1 criança. Gostaríamos de incluir seguro de viagem."
            aria-invalid={Boolean(errors.observations)}
            aria-describedby={errors.observations ? "observations-error" : "observations-hint"}
            className={cn("textarea", errors.observations && "input-invalid")}
            {...register("observations")}
          />
          <p id="observations-hint" className="mt-1.5 text-right text-[12px] tabular-nums text-slateink/75">
            {observationsLength}/1500
          </p>
        </Field>

        {/* Honeypot anti-spam — invisível para pessoas, ignorado por leitores de ecrã */}
        <div className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
          <label htmlFor="website">Não preencher este campo</label>
          <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="accepted_terms" className="flex cursor-pointer items-start gap-3 text-[13.5px] leading-relaxed text-ink-800">
            <input
              id="accepted_terms"
              type="checkbox"
              aria-invalid={Boolean(errors.accepted_terms)}
              aria-describedby={errors.accepted_terms ? "accepted_terms-error" : undefined}
              className="mt-0.5 h-[18px] w-[18px] shrink-0 cursor-pointer rounded border-ink-900/25 text-brand-blue accent-[#0C6FE8] focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2"
              {...register("accepted_terms")}
            />
            <span>
              Autorizo a Okwenda a tratar os meus dados para responder a este pedido, nos termos da{" "}
              <Link
                href="/privacidade"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-brand-navy underline decoration-brand-navy/30 underline-offset-2 hover:decoration-brand-navy"
              >
                Política de Privacidade
              </Link>
              .
            </span>
          </label>
          {errors.accepted_terms ? (
            <p id="accepted_terms-error" role="alert" className="field-error">
              <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {errors.accepted_terms.message}
            </p>
          ) : null}
        </div>

        <div className="sm:col-span-2">
          <button type="submit" disabled={isSubmitting} className="btn btn-navy btn-lg group w-full">
            {isSubmitting ? (
              <>
                <Loader2 className="h-[18px] w-[18px] animate-spin" aria-hidden="true" />
                A enviar pedido…
              </>
            ) : (
              <>
                Enviar pedido de orçamento
                <Send
                  className="h-[17px] w-[17px] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </>
            )}
          </button>
          <p className="mt-3 text-center text-[12.5px] leading-relaxed text-slateink">
            Sem compromisso. Os seus dados são usados apenas para responder a este pedido.
          </p>
        </div>
      </div>
    </form>
  );
}
