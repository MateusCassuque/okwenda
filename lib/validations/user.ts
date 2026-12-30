import { z } from "zod";

export const createUserSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(3, "Indique o nome completo.")
    .max(120, "O nome é demasiado longo."),
  email: z.string().trim().email("Indique um email válido.").max(160),
  password: z
    .string()
    .min(8, "A palavra-passe deve ter pelo menos 8 caracteres.")
    .max(72, "A palavra-passe não pode exceder 72 caracteres.")
    .regex(/[A-Za-z]/, "A palavra-passe deve incluir letras.")
    .regex(/\d/, "A palavra-passe deve incluir pelo menos um número."),
  role: z.enum(["admin", "agent"]),
});

export type CreateUserInput = z.input<typeof createUserSchema>;
export type CreateUserOutput = z.output<typeof createUserSchema>;

export const updateUserSchema = z.object({
  full_name: z.string().trim().min(3, "Indique o nome completo.").max(120).optional(),
  role: z.enum(["admin", "agent"]).optional(),
  password: z
    .string()
    .min(8, "A palavra-passe deve ter pelo menos 8 caracteres.")
    .max(72, "A palavra-passe não pode exceder 72 caracteres.")
    .regex(/[A-Za-z]/, "A palavra-passe deve incluir letras.")
    .regex(/\d/, "A palavra-passe deve incluir pelo menos um número.")
    .optional()
    .or(z.literal("")),
});

export type UpdateUserInput = z.input<typeof updateUserSchema>;
