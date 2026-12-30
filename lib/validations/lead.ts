import { z } from "zod";
import { LEAD_STATUS_VALUES } from "@/lib/constants";

const phoneRegex = /^\+?[0-9\s().-]{7,24}$/;

function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

function isTodayOrFuture(value: string) {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date.getTime() >= today.getTime();
}

const passengersField = z.preprocess(
  (value) => {
    if (typeof value === "string") {
      const trimmed = value.trim();
      return trimmed === "" ? undefined : Number(trimmed);
    }
    return value;
  },
  z
    .number({
      required_error: "Indique o número de passageiros.",
      invalid_type_error: "Indique um número de passageiros válido.",
    })
    .int("O número de passageiros deve ser inteiro.")
    .min(1, "Indique pelo menos 1 passageiro.")
    .max(30, "Para grupos com mais de 30 pessoas, fale connosco directamente."),
);

export const leadFieldsSchema = z.object({
  full_name: z
    .string({ required_error: "Indique o seu nome completo." })
    .trim()
    .min(3, "Indique o seu nome completo.")
    .max(120, "O nome é demasiado longo.")
    .regex(/^[\p{L}\s'.-]+$/u, "Use apenas letras, espaços, hífenes e apóstrofos."),
  phone: z
    .string({ required_error: "Indique o seu número de telefone ou WhatsApp." })
    .trim()
    .min(7, "Indique o seu número de telefone ou WhatsApp.")
    .max(24, "O número de telefone é demasiado longo.")
    .regex(phoneRegex, "Indique um número válido (ex.: +244 947 823 260).")
    .refine((value) => {
      const count = digitsOnly(value).length;
      return count >= 7 && count <= 15;
    }, "Indique um número válido com indicativo do país."),
  email: z
    .string({ required_error: "Indique o seu email." })
    .trim()
    .min(1, "Indique o seu email.")
    .email("Indique um endereço de email válido.")
    .max(160, "O email é demasiado longo."),
  destination: z
    .string({ required_error: "Indique o destino pretendido." })
    .trim()
    .min(2, "Indique o destino pretendido.")
    .max(120, "O destino é demasiado longo."),
  origin_country: z
    .string({ required_error: "Indique a província de origem." })
    .trim()
    .min(2, "Indique a província de origem.")
    .max(80, "A província de origem é demasiado longa."),
  travel_date: z
    .string({ required_error: "Indique a data prevista da viagem." })
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Indique uma data válida (AAAA-MM-DD).")
    .refine(isTodayOrFuture, "A data prevista deve ser hoje ou uma data futura."),
  passengers: passengersField,
  service_type: z
    .string({ required_error: "Seleccione o tipo de serviço pretendido." })
    .trim()
    .min(2, "Seleccione o tipo de serviço pretendido.")
    .max(120, "O serviço é demasiado longo."),
  budget: z.string().trim().max(120, "O orçamento é demasiado longo.").optional().nullable(),
  observations: z
    .string()
    .trim()
    .max(1500, "As observações não podem exceder 1500 caracteres.")
    .optional()
    .nullable(),
});

export const leadFormSchema = leadFieldsSchema.extend({
  accepted_terms: z.literal(true, {
    errorMap: () => ({ message: "É necessário autorizar o tratamento dos dados para enviarmos a proposta." }),
  }),
});

export type LeadFormValues = z.input<typeof leadFormSchema>;
export type LeadFormOutput = z.output<typeof leadFormSchema>;

export const leadApiSchema = leadFieldsSchema.extend({
  formToken: z.string().min(10, "Sessão do formulário inválida. Recarregue a página."),
  website: z.string().max(0, "Submissão inválida.").optional().or(z.literal("")),
});

export type LeadApiInput = z.input<typeof leadApiSchema>;
export type LeadApiOutput = z.output<typeof leadApiSchema>;

export const leadUpdateSchema = leadFieldsSchema.partial().extend({
  // Em edição interna permitimos também datas passadas (correção de registos antigos).
  travel_date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Indique uma data válida (AAAA-MM-DD).")
    .nullable()
    .optional(),
  status: z.enum(LEAD_STATUS_VALUES).optional(),
  assigned_to: z.string().uuid("Responsável inválido.").nullable().optional(),
});

export type LeadUpdateInput = z.infer<typeof leadUpdateSchema>;

export const leadNoteSchema = z.object({
  note: z
    .string({ required_error: "Escreva uma nota." })
    .trim()
    .min(2, "A nota é demasiado curta.")
    .max(2000, "A nota não pode exceder 2000 caracteres."),
});

export const leadStatusOnlySchema = z.object({
  status: z.enum(LEAD_STATUS_VALUES),
});
