/** Utilitário de fetch para o browser (painel e formulários). */

export class ApiClientError extends Error {
  status: number;
  fieldErrors?: Record<string, string>;

  constructor(message: string, status: number, fieldErrors?: Record<string, string>) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

interface ApiFetchOptions extends Omit<RequestInit, "body"> {
  json?: unknown;
  body?: BodyInit;
}

export async function apiFetch<T>(url: string, options: ApiFetchOptions = {}): Promise<T> {
  const { json, headers, ...rest } = options;
  const init: RequestInit = { ...rest, headers };
  if (json !== undefined) {
    init.body = JSON.stringify(json);
    init.headers = { "Content-Type": "application/json", ...(headers ?? {}) };
  }

  let response: Response;
  try {
    response = await fetch(url, init);
  } catch {
    throw new ApiClientError("Não foi possível contactar o servidor. Verifique a sua ligação.", 0);
  }

  const data = (await response.json().catch(() => ({}))) as {
    error?: string;
    fieldErrors?: Record<string, string>;
  } & Record<string, unknown>;

  if (!response.ok) {
    throw new ApiClientError(
      data.error || "Ocorreu um erro inesperado. Tente novamente.",
      response.status,
      data.fieldErrors,
    );
  }

  return data as T;
}
