# OKWENDA — Website & CRM

Website institucional/comercial e painel administrativo **Okwenda Admin** da **Okwenda — Agência de Turismo** (Nossa Senhora do Monte, Lubango, Huíla — Angola).

- **Site público:** `/`, `/sobre`, `/destinos`, `/destinos/[slug]`, `/servicos`, `/contactos`, `/orcamento` e páginas legais (`/privacidade`, `/termos`, `/cookies`).
- **Painel:** `/admin` (dashboard, leads, pipeline Kanban, destinos, serviços, testemunhos, utilizadores, configurações) e `/admin/login`.

## Stack

- **Next.js 15** (App Router) + **TypeScript**
- **Tailwind CSS**
- **Framer Motion** + **GSAP / ScrollTrigger** (com respeito a `prefers-reduced-motion`)
- **Lucide React**
- **React Hook Form + Zod**
- **Recharts** (dashboard) e exportação CSV própria
- **Supabase** (PostgreSQL, Auth, Storage e RLS) — produção
- **SQLite local** (via `better-sqlite3`) como fallback automático de desenvolvimento quando o Supabase ainda não está configurado

## Começar localmente

Requisitos: **Node.js 20+** e npm.

```bash
npm install
cp .env.example .env.local   # opcional em desenvolvimento
npm run dev
```

Abra `http://localhost:3000`.

### Modo local (sem Supabase)

Se `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` não estiverem definidos, a aplicação usa
uma base SQLite local em `data/okwenda.db`, criada e populada automaticamente no primeiro acesso
(1 administrador, 8 destinos, 7 serviços e as 8 configurações do site).

Credenciais locais (configuráveis em `.env.local` através de `ADMIN_EMAIL` / `ADMIN_PASSWORD`):

- **Email:** `admin@okwenda.local`
- **Palavra-passe:** `Okwenda@2026`
- **Painel:** `http://localhost:3000/admin`

Para apagar e recriar a base local (elimina leads, notas, utilizadores e conteúdos editados):

```bash
npm run local:reset
```

> O modo local destina-se a desenvolvimento/demonstração. Em produção use Supabase (ver abaixo).

## Configurar Supabase (produção)

1. Crie um projecto em [supabase.com](https://supabase.com).
2. No **SQL Editor**, execute `supabase/migrations/0001_init.sql` e depois `supabase/seed.sql`.
   - `0001_init.sql` cria tabelas, funções (`is_staff()`, `is_admin()`, `handle_new_user`, `log_lead_created`, `set_updated_at`), políticas RLS, triggers, grants e o bucket de Storage `media`.
   - `seed.sql` é gerado por `npx tsx scripts/generate-supabase-seed.ts` a partir dos conteúdos por defeito (destinos, serviços e configurações; **sem testemunhos**).
3. Copie `.env.example` para `.env.local` (ou configure as variáveis na Vercel/hospedagem) e preencha:

   | Variável | Obrigatória | Descrição |
   | --- | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Sim (produção) | URL do projecto Supabase. Sem ela, usa o modo local. |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Sim (produção) | Chave anónima pública (usada no browser e no servidor com RLS). |
   | `SUPABASE_SERVICE_ROLE_KEY` | Sim (produção) | Só no servidor: criar/eliminar utilizadores e upload para o Storage. Nunca expor com prefixo `NEXT_PUBLIC_`. |
   | `APP_SECRET` | Recomendada | String longa e aleatória para assinar tokens do formulário público e a sessão local. |
   | `NEXT_PUBLIC_SITE_URL` | Recomendada | URL pública do site (canonical, sitemap, robots, Open Graph). Por defeito `http://localhost:3000`. |
   | `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Só modo local | Credenciais do administrador criado no primeiro arranque do SQLite. |
   | `LOCAL_DB_PATH` | Não | Caminho alternativo da base SQLite (por defeito `./data/okwenda.db`). |

4. Crie o primeiro administrador em **Authentication → Users → Add user** (marque *Auto Confirm User*).
   O trigger `handle_new_user` cria o perfil automaticamente como `agent`.
   Depois, no SQL Editor:

   ```sql
   update public.profiles set role = 'admin' where email = 'seu-email@exemplo.com';
   ```

5. O bucket `media` é criado pela migração (com políticas de leitura pública e escrita apenas para administradores). Em modo Supabase, o upload do painel envia imagens convertidas em WebP para este bucket.

> **Nota:** o SQL foi escrito e revisto, mas **não foi executado contra um projecto Supabase real** (não havia credenciais disponíveis no ambiente de desenvolvimento). Todo o fluxo de runtime foi testado em modo local/SQLite.

## Segurança

- **RLS activado em todas as tabelas.**
- `anon` só pode **inserir** em `leads` (o formulário público), apenas com os campos do formulário (`status='nova'`, `assigned_to=null` e datas preenchidas por defeito no servidor). Não consegue ler, alterar nem apagar leads.
- Utilizadores autenticados com perfil em `profiles` gerem leads, notas e histórico; **agentes** não têm acesso a conteúdos, configurações, utilizadores nem upload.
- **Administradores** têm acesso total: conteúdos (CRUD + publicar/despublicar), configurações, utilizadores (criar/editar/repor palavra-passe/eliminar) e eliminação de leads.
- Proteções adicionais na gestão de utilizadores: um administrador não se pode eliminar a si próprio nem alterar o seu próprio perfil, e o último administrador não pode ser eliminado ou despromovido.
- A chave `SUPABASE_SERVICE_ROLE_KEY` só é usada em rotas de servidor (criar utilizadores / upload) e nunca chega ao browser.
- **Sessão local:** cookie `okwenda_session` `HttpOnly`, `SameSite=Lax`, assinado com HS256 (`jose`) e `secure` quando `NODE_ENV=production` (requer HTTPS). Em produção com Supabase é usada a sessão do `@supabase/ssr`.
- **Middleware:** `/admin/*` (excepto `/admin/login`) exige sessão válida; o parâmetro `next` do login só aceita caminhos `/admin…` (bloqueia open redirects e traversal codificado).
- **Formulário público:** honeypot (`website`), token HMAC assinado com validade de 4 horas, tempo mínimo de preenchimento e limite de 6 submissões por IP a cada 10 minutos + validação Zod no cliente e no servidor.
- **Upload:** apenas administradores; JPEG/PNG/WebP/AVIF até 6 MB; reconversão para WebP com `sharp` (máx. 2200 px, remove metadados).
- **Cabeçalhos:** `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` e `poweredByHeader: false`.
- Páginas públicas usam `dynamic = "force-dynamic"` para refletir imediatamente conteúdos e configurações editados no painel.

## Funcionalidades

### Site público

- Home com hero animado (GSAP + Framer Motion), destinos em destaque, experiência, serviços, CTA, testemunhos (a secção só aparece quando existem testemunhos publicados) e barra de promoção opcional.
- Cabeçalho fixo transparente no topo que passa a sólido após scroll; menu móvel acessível.
- Páginas de destinos com listagem e detalhe por `slug`; página de serviços; contactos com telefone, WhatsApp, morada e mapa; páginas legais.
- Formulário de orçamento (`/orcamento`) com validação, estados de carregamento/erro/sucesso, honeypot e botão de WhatsApp após sucesso. Mensagem de sucesso exata:
  > Obrigado por contactar a Okwenda! Recebemos o seu pedido. A nossa equipa entrará em contacto consigo brevemente.
- SEO: metadata por página, canonical, Open Graph/Twitter, JSON-LD, `sitemap.xml`, `robots.txt` (com `Disallow: /admin`), `manifest.webmanifest` e página 404 personalizada.

### Painel `/admin`

- **Login/logout** e sessão; navegação filtrada por perfil (RBAC).
- **Dashboard:** KPIs (total, novas, em negociação, convertidas, taxa de conversão, etc.) e gráficos Recharts; pedidos recentes.
- **Leads:** pesquisa, filtros (estado, destino, período), ordenação, paginação, exportação CSV, edição interna, eliminação com confirmação (apenas administradores), ligação direta a WhatsApp/telefone.
- **Detalhe da lead:** dados completos, alteração de estado e responsável, notas internas e histórico de atividades.
- **Pipeline Kanban:** 6 etapas (`nova`, `contactada`, `em_negociacao`, `proposta_enviada`, `convertida`, `perdida`) com arrastar-e-largar e seletor acessível no cartão (móvel/teclado), filtro rápido e atualização otimista.
- **Conteúdos:** CRUD e publicar/despublicar de destinos, serviços e testemunhos, refletido de imediato no site público.
- **Utilizadores:** criar (admin/agent), editar nome/perfil, repor palavra-passe, eliminar; salvaguardas do próprio utilizador e do último administrador.
- **Configurações:** 8 separadores (Hero, Sobre nós, Experiência, CTA final, Promoção, Contactos, Redes sociais, SEO) com rascunhos por separador, deteção de alterações não guardadas, validação cliente/servidor com erros mapeados por caminho (`slides.0.image`), pré-visualização de imagens e upload.

## Conteúdo e dados reais

- Contactos, morada, horário e coordenadas da Okwenda foram obtidos a partir do percurso público do Google Maps fornecido: telefone/WhatsApp `+244 947 823 260`, Nossa Senhora do Monte, Lubango, Huíla, Angola; aberto 24 horas, todos os dias.
- **Não** foram inventados testemunhos, email, redes sociais, número de clientes, prémios ou anos de experiência. A secção de testemunhos só é renderizada quando existem depoimentos publicados no painel.
- Destinos e serviços iniciais são conteúdos editoriais genéricos, totalmente editáveis no painel.

## Estrutura

```
app/
  (site)/             site público (home, sobre, destinos, servicos, contactos, orcamento, legal)
  admin/
    login/            autenticação
    (panel)/          dashboard, leads, pipeline, destinos, servicos, testemunhos, utilizadores, configuracoes
  api/                rotas públicas e administrativas
components/
  ui/ layout/ sections/ animations/ forms/ admin/ seo/
lib/
  supabase/           clientes browser/server/admin
  data/               camada de acesso a dados (Supabase + fallback local)
  local/              SQLite, sessão local, seed
  validations/        esquemas Zod
  security/           token do formulário, rate limit
  content/            conteúdos iniciais editáveis
supabase/
  migrations/0001_init.sql
  seed.sql
scripts/
  generate-supabase-seed.ts
  reset-local-db.ts
tests/                testes unitários (Vitest) e E2E (Playwright)
types/
```

## Scripts

- `npm run dev` — desenvolvimento
- `npm run build` / `npm start` — produção
- `npm run typecheck` — verificação TypeScript
- `npm run test` — testes unitários (Vitest)
- `npm run local:reset` — apaga e recria a base local
- `npm run test:e2e:public` — E2E do site público e API pública
- `npm run test:e2e:admin` — E2E do painel, RBAC e API administrativa

## Testes

### Unitários (Vitest)

```bash
npm run test
```

Cobrem utilitários (incluindo `safeNextPath`), validações Zod, segurança (tokens, rate limit), filtros/ordenação de leads e constantes.

### E2E (Playwright)

Os scripts em `tests/e2e/` correm contra um servidor de desenvolvimento em `http://localhost:3100` (o cookie de sessão local só é `secure` em produção, pelo que os testes não correm sobre `next build && next start` em HTTP) e usam o **Chrome do sistema** (`channel: "chrome"`). Requerem o modo local (SQLite) e uma base limpa:

```bash
npm run local:reset
# num terminal: npm run dev -- -p 3100
# noutro terminal, com o servidor pronto:
npm run test:e2e:public   # cria uma lead de teste + capturas de ecrã
npm run test:e2e:admin    # CRUD, pipeline, RBAC, configurações, upload, logout...
```

- `test:e2e:admin` pressupõe que `test:e2e:public` criou a lead `e2e.cliente@example.com`.
- Os testes escrevem capturas de ecrã em `E2E_SHOT_DIR` (por defeito `%TEMP%/okwenda-e2e`). Outras variáveis: `E2E_BASE_URL` e `E2E_CHANNEL`.
- No fim, execute novamente `npm run local:reset` para deixar a base local limpa.
- O teste público usa `domcontentloaded` em `/contactos` porque o iframe do Google Maps (terceiros) pode impedir `networkidle`.
- `npm run test:e2e:admin` verifica, entre outros: login inválido/válido, dashboard com a lead criada, pesquisa/filtros/ordenação, exportação CSV, detalhe (nota, estado, responsável, edição), movimento no Kanban, CRUD e publicar/despublicar de destinos/serviços/testemunhos com reflexo no site, upload WebP, configurações (rascunho entre separadores, validação cliente/servidor, erros aninhados, promoção), utilizadores (validações, duplicados, reposição de palavra-passe), RBAC do agente (navegação, páginas, APIs 403, gestão de leads sem eliminação), logout e ausência de erros de consola.

### Estado da verificação

- `npm run typecheck` — sem erros.
- `npm run test` — **64/64** testes unitários passaram.
- `npm run test:e2e:public` — **20/20** verificações passaram (site público, formulário, base de dados, API pública, SEO, acessibilidade básica e ausência de erros de consola).
- `npm run test:e2e:admin` — **40/40** verificações passaram (login, dashboard, leads, Kanban, conteúdos, upload, configurações, utilizadores, RBAC do agente, logout e limpeza).
- `npm run build` — compilação de produção concluída com sucesso.

## Limitações conhecidas

- **Supabase não validado em runtime:** o esquema, RLS e seed estão versionados em `supabase/`, mas não foram executados contra um projecto real neste ambiente; os testes de runtime cobrem apenas o modo local.
- **Rate limit em memória:** por instância do servidor. Em produção multi-instância, complementar com Vercel Firewall/WAF, Upstash ou equivalente.
- **Email e redes sociais:** não existem dados verificados; os campos ficam vazios/omissos até serem preenchidos nas Configurações. O sistema não envia emails transacionais (não há provider configurado).
- **Upload em modo local:** escreve em `public/uploads/`, que não persiste em ambientes serverless (ex.: Vercel). Em produção use Supabase Storage (`media`).
- **Mapa:** o iframe do Google Maps em `/contactos` depende de um serviço de terceiros e pode demorar a carregar.
- **Fontes:** carregadas via `next/font/google` (Cormorant Garamond e Manrope); em ambientes sem acesso à Internet no momento do build podem não ser obtidas.
