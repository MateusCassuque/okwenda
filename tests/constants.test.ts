import { describe, expect, it } from "vitest";
import {
  LEAD_STATUSES,
  LEAD_STATUS_VALUES,
  LEAD_SUCCESS_MESSAGE,
  ROLE_LABELS,
  getStatusMeta,
  whatsappUrl,
} from "@/lib/constants";

describe("constantes de negócio", () => {
  it("mantém a mensagem de sucesso exata exigida pelo cliente", () => {
    expect(LEAD_SUCCESS_MESSAGE).toBe(
      "Obrigado por contactar a Okwenda! Recebemos o seu pedido. A nossa equipa entrará em contacto consigo brevemente.",
    );
  });

  it("define exatamente 6 estados de pipeline e metadados completos", () => {
    expect(LEAD_STATUS_VALUES).toEqual([
      "nova",
      "contactada",
      "em_negociacao",
      "proposta_enviada",
      "convertida",
      "perdida",
    ]);
    expect(LEAD_STATUSES).toHaveLength(6);
    for (const status of LEAD_STATUSES) {
      expect(status.label.length).toBeGreaterThan(2);
      expect(getStatusMeta(status.value).value).toBe(status.value);
    }
    expect(getStatusMeta("nova").label).toBe("Nova");
    expect(getStatusMeta("convertida").label).toBe("Convertida");
  });

  it("tem apenas os papéis admin e agent", () => {
    expect(Object.keys(ROLE_LABELS).sort()).toEqual(["admin", "agent"]);
  });
});

describe("whatsappUrl", () => {
  it("gera link wa.me apenas com dígitos", () => {
    expect(whatsappUrl("+244 947 823 260", "Olá Okwenda!")).toBe(
      "https://wa.me/244947823260?text=Ol%C3%A1%20Okwenda!",
    );
  });

  it("omite a query quando não há mensagem", () => {
    expect(whatsappUrl("244947823260")).toBe("https://wa.me/244947823260");
    expect(whatsappUrl("244947823260", "")).toBe("https://wa.me/244947823260");
  });

  it("codifica caracteres especiais incluindo quebras de linha", () => {
    expect(whatsappUrl("244947823260", "Linha 1\nLinha 2 & mais")).toBe(
      "https://wa.me/244947823260?text=Linha%201%0ALinha%202%20%26%20mais",
    );
  });
});
