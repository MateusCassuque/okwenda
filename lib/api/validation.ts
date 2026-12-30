import { NextResponse } from "next/server";
import type { ZodError } from "zod";

/** Converte erros do Zod em { campo: "primeira mensagem" }. */
export function firstZodErrors(error: ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.map(String).join(".") : "form";
    if (!fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return fieldErrors;
}

export function validationErrorResponse(error: ZodError, message = "Verifique os campos assinalados.") {
  return NextResponse.json(
    { error: message, fieldErrors: firstZodErrors(error) },
    { status: 422 },
  );
}
