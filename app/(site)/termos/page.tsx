import type { Metadata } from "next";
import { LegalDocument } from "@/components/site/legal-document";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Termos e Condições",
  description:
    "Termos e condições de utilização do website da Okwenda — Agência de Turismo e dos pedidos de orçamento submetidos através do formulário online.",
  path: "/termos",
});

export default function TermosPage() {
  return (
    <LegalDocument
      title="Termos e"
      highlight="Condições."
      description="Ao utilizar este website e ao submeter um pedido de orçamento, aceita as condições descritas nesta página."
      crumbLabel="Termos e Condições"
    >
      <h2>1. Objeto e âmbito</h2>
      <p>
        Estes Termos e Condições regulam a utilização do website da <strong>Okwenda — Agência de Turismo</strong> e a
        submissão de pedidos de orçamento através do formulário online. A informação apresentada no site tem carácter
        informativo e não constitui, por si só, uma oferta contratual vinculativa.
      </p>

      <h2>2. Serviços</h2>
      <p>A Okwenda presta serviços de agência de turismo, incluindo, entre outros:</p>
      <ul>
        <li>emissão de passagens aéreas e reservas de alojamento;</li>
        <li>assistência na preparação de documentação e seguro de viagem;</li>
        <li>organização de pacotes turísticos e roteiros personalizados;</li>
        <li>organização de viagens de negócios e apoio logístico a deslocações profissionais.</li>
      </ul>
      <p>
        As condições específicas de cada serviço — âmbito, preço, prazos, condições de alteração e cancelamento — são
        apresentadas por escrito na proposta enviada ao cliente e nas condições do respetivo fornecedor.
      </p>

      <h2>3. Documentação e seguros</h2>
      <p>
        Cada viagem exige a documentação própria do destino e do meio de transporte utilizado. A Okwenda presta
        orientação sobre os documentos, seguros e autorizações necessários, mas a emissão e validação de documentos
        compete às autoridades e entidades competentes, pelo que não garante a sua obtenção nem se responsabiliza por
        atrasos, recusas ou exigências adicionais.
      </p>

      <h2>4. Orçamentos e pagamentos</h2>
      <ul>
        <li>
          Os orçamentos são personalizados e válidos pelo prazo indicado na proposta, estando sujeitos à disponibilidade
          de lugares e tarifas no momento da confirmação.
        </li>
        <li>
          Os preços podem variar em função de alterações de tarifas, câmbio, taxas de serviço ou condições impostas pelos
          fornecedores.
        </li>
        <li>
          Os pagamentos são efetuados nos prazos e meios indicados na proposta. A reserva só é considerada confirmada após
          a receção do pagamento exigido para o efeito.
        </li>
      </ul>

      <h2>5. Obrigações do cliente</h2>
      <ul>
        <li>Fornecer informação verdadeira, completa e atualizada no formulário e na comunicação com a Okwenda.</li>
        <li>
          Garantir que dispõe de documentação válida e suficiente para a viagem (documento de identificação, seguro,
          vacinas e autorizações), de acordo com o destino e o meio de transporte.
        </li>
        <li>Respeitar os prazos indicados para entrega de documentos e pagamentos.</li>
      </ul>

      <h2>6. Responsabilidade</h2>
      <p>
        A Okwenda atua com diligência na seleção dos seus fornecedores e no acompanhamento de cada processo. Não é
        responsável por atrasos, cancelamentos, alterações de horário, perda de bagagem ou outros incidentes imputáveis a
        terceiros (como companhias aéreas, hotéis ou autoridades), sem prejuízo do dever de prestar assistência ao
        cliente e de diligenciar as soluções disponíveis. Nada nestes termos exclui responsabilidades que não possam ser
        limitadas por lei.
      </p>

      <h2>7. Conteúdos e propriedade intelectual</h2>
      <p>
        A marca, o logótipo, os textos e os elementos gráficos deste website são propriedade da Okwenda ou utilizados com
        autorização. Não é permitida a sua reprodução, distribuição ou modificação sem consentimento prévio, salvo para
        uso pessoal e não comercial. As fotografias de destinos são utilizadas ao abrigo de licenças de bancos de imagens.
      </p>

      <h2>8. Ligações externas</h2>
      <p>
        O website pode conter ligações para páginas de terceiros (por exemplo, mapas ou serviços de mensagens). Não
        controlamos esses conteúdos nem as suas políticas de privacidade, pelo que a sua utilização é da responsabilidade
        dos respetivos titulares.
      </p>

      <h2>9. Lei aplicável e resolução de litígios</h2>
      <p>
        Estes termos regem-se pela lei angolana. Em caso de litígio, as partes comprometem-se a procurar uma solução
        amigável, recorrendo, quando necessário, aos tribunais competentes em Angola.
      </p>

      <h2>10. Contactos</h2>
      <p>
        Para qualquer questão sobre estes Termos e Condições, contacte a Okwenda através do telefone{" "}
        <strong>+244 947 823 260</strong> ou presencialmente em Nossa Senhora do Monte, Lubango, Huíla, Angola.
      </p>
    </LegalDocument>
  );
}
