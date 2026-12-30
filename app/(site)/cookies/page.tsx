import type { Metadata } from "next";
import { LegalDocument } from "@/components/site/legal-document";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Política de Cookies",
  description:
    "Saiba que cookies e armazenamento local são utilizados no website da Okwenda e como pode geri-los no seu navegador.",
  path: "/cookies",
});

export default function CookiesPage() {
  return (
    <LegalDocument
      title="Política de"
      highlight="Cookies."
      description="Usamos apenas o mínimo necessário para o website funcionar e para proteger os nossos formulários. Sem publicidade, sem rastreio."
      crumbLabel="Política de Cookies"
    >
      <h2>1. O que são cookies</h2>
      <p>
        Os cookies são pequenos ficheiros de texto guardados no seu dispositivo quando visita um website. Permitem, por
        exemplo, manter uma sessão iniciada ou recordar uma preferência. Tecnologias semelhantes, como o armazenamento
        local do navegador (<em>localStorage</em> / <em>sessionStorage</em>), funcionam de forma próxima.
      </p>

      <h2>2. O que utilizamos neste website</h2>
      <h3>Cookies estritamente necessários</h3>
      <ul>
        <li>
          <strong>Área reservada (painel interno):</strong> cookie de sessão autenticada, marcado como <code>HttpOnly</code>{" "}
          e <code>SameSite=Lax</code>, utilizado exclusivamente para manter o acesso dos utilizadores autorizados ao
          painel de gestão. Não é usado no website público nem para fins de marketing.
        </li>
      </ul>
      <h3>Armazenamento local do navegador</h3>
      <ul>
        <li>
          <strong>sessionStorage (“okwenda:promo-dismissed”):</strong> guarda apenas a indicação de que fechou uma barra
          de comunicado, para não a voltar a mostrar durante essa sessão. É eliminado quando fecha o separador.
        </li>
      </ul>
      <h3>O que não utilizamos</h3>
      <p>
        Este website não utiliza cookies de publicidade, píxeis de redes sociais nem ferramentas de análise de
        audiência. Não criamos perfis de visitantes.
      </p>

      <h2>3. Conteúdos incorporados de terceiros</h2>
      <p>
        Na página de contactos pode ser apresentado um mapa incorporado do Google Maps. Ao carregar esse conteúdo, a Google
        pode colocar cookies próprios e recolher dados de utilização, nos termos das políticas da Google. Se preferir
        evitar esse carregamento, pode utilizar as definições do seu navegador para bloquear cookies de terceiros.
      </p>

      <h2>4. Como gerir os cookies</h2>
      <p>
        Pode configurar o seu navegador para bloquear ou eliminar cookies a qualquer momento, através das definições de
        privacidade (Chrome, Edge, Firefox, Safari). Note que o bloqueio de cookies estritamente necessários pode impedir
        o funcionamento da área reservada.
      </p>

      <h2>5. Alterações e contactos</h2>
      <p>
        Podemos atualizar esta política caso sejam introduzidas novas funcionalidades. Para dúvidas, contacte-nos através
        do telefone <strong>+244 947 823 260</strong>. Consulte também a nossa <a href="/privacidade">Política de Privacidade</a>.
      </p>
    </LegalDocument>
  );
}
