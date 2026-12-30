import type { Metadata } from "next";
import { LegalDocument } from "@/components/site/legal-document";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Política de Privacidade",
  description:
    "Saiba como a Okwenda — Agência de Turismo recolhe, utiliza e protege os dados pessoais enviados através do formulário de pedido de orçamento.",
  path: "/privacidade",
});

export default function PrivacidadePage() {
  return (
    <LegalDocument
      title="Política de"
      highlight="Privacidade."
      description="A sua confiança importa-nos. Esta política explica, de forma simples, que dados recolhemos, para que servem e quais os seus direitos."
      crumbLabel="Política de Privacidade"
    >
      <h2>1. Quem é responsável pelos seus dados</h2>
      <p>
        O responsável pelo tratamento dos dados pessoais recolhidos através deste website é a{" "}
        <strong>Okwenda — Agência de Turismo</strong>, com endereço em Nossa Senhora do Monte, Lubango, Huíla, Angola.
        Pode contactar-nos através do telefone <strong>+244 947 823 260</strong> (chamadas e WhatsApp).
      </p>

      <h2>2. Que dados recolhemos</h2>
      <p>Recolhemos apenas os dados necessários para responder aos seus pedidos:</p>
      <ul>
        <li>
          <strong>Dados do formulário de orçamento:</strong> nome completo, telefone/WhatsApp, email, destino pretendido,
          província de origem, data prevista da viagem, número de passageiros, tipo de serviço, orçamento estimado e
          observações que decida partilhar.
        </li>
        <li>
          <strong>Dados técnicos de segurança:</strong> endereço IP e data/hora da submissão, utilizados para prevenir
          abuso e submissões automáticas.
        </li>
        <li>
          <strong>Dados de navegação estritamente necessários:</strong> cookies essenciais da área reservada, quando
          aplicável (ver <a href="/cookies">Política de Cookies</a>).
        </li>
      </ul>
      <p>Não solicitamos dados sensíveis nem dados de pagamento através deste website.</p>

      <h2>3. Para que utilizamos os seus dados e com que fundamento</h2>
      <ul>
        <li>
          <strong>Responder ao seu pedido e preparar uma proposta de viagem</strong> — com base no seu consentimento e
          em diligências pré-contratuais a seu pedido.
        </li>
        <li>
          <strong>Entrar em contacto consigo</strong> por telefone, WhatsApp ou email, sobre o pedido que submeteu.
        </li>
        <li>
          <strong>Organizar e gerir a sua viagem</strong>, caso decida contratar os nossos serviços, incluindo a
          comunicação de dados estritamente necessários a fornecedores (transportadoras, hotéis, seguradoras,
          prestadores de guias ou operadores locais) para esse efeito.
        </li>
        <li>
          <strong>Garantir a segurança do website</strong> e prevenir abusos, com base no nosso interesse legítimo.
        </li>
      </ul>
      <p>Não utilizamos os seus dados para publicidade nem os vendemos a terceiros.</p>

      <h2>4. Durante quanto tempo conservamos os dados</h2>
      <p>
        Conservamos os dados do pedido apenas durante o tempo necessário para lhe responder e, se não houver contratação,
        por um período máximo de 24 meses após o último contacto. Se contratar os nossos serviços, os dados necessários à
        execução do contrato são conservados pelos prazos legais e contratuais aplicáveis.
      </p>

      <h2>5. Com quem podem ser partilhados</h2>
      <ul>
        <li>
          <strong>Prestadores de tecnologia:</strong> alojamento do website e base de dados (por exemplo, Supabase),
          que tratam os dados por nossa conta e mediante garantias adequadas.
        </li>
        <li>
          <strong>Fornecedores de viagem:</strong> apenas quando necessário para apresentar propostas ou efetuar reservas
          que autorize.
        </li>
        <li>
          <strong>Autoridades públicas:</strong> quando exista uma obrigação legal de comunicação.
        </li>
      </ul>

      <h2>6. Os seus direitos</h2>
      <p>
        Nos termos da legislação angolana de proteção de dados pessoais (Lei n.º 22/11, de 17 de junho), pode, a qualquer
        momento, pedir-nos:
      </p>
      <ul>
        <li>o acesso aos dados que temos sobre si e informação sobre o seu tratamento;</li>
        <li>a retificação de dados inexatos ou incompletos;</li>
        <li>o apagamento dos dados, quando não exista fundamento para os manter;</li>
        <li>a limitação ou a oposição ao tratamento;</li>
        <li>a portabilidade dos dados que nos forneceu, quando aplicável;</li>
        <li>a retirada do consentimento, sem prejuízo da licitude do tratamento já realizado.</li>
      </ul>
      <p>
        Para exercer estes direitos, contacte-nos através do telefone <strong>+244 947 823 260</strong> ou
        presencialmente no nosso endereço. Responderemos no prazo legalmente aplicável. Tem também o direito de apresentar
        reclamação junto da autoridade de proteção de dados competente.
      </p>

      <h2>7. Segurança da informação</h2>
      <p>
        Adoptamos medidas técnicas e organizativas adequadas para proteger os seus dados, incluindo ligação segura
        (HTTPS), controlo de acesso restrito ao painel interno, palavras-passe protegidas por encriptação irreversível e
        políticas de acesso ao nível da base de dados.
      </p>

      <h2>8. Alterações a esta política</h2>
      <p>
        Podemos atualizar esta política para refletir alterações nos nossos serviços ou na legislação aplicável. A data
        da última atualização está indicada no topo desta página. Recomendamos que a consulte periodicamente.
      </p>
    </LegalDocument>
  );
}
