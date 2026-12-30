-- ============================================================================
-- Okwenda — seed inicial (gerado por scripts/generate-supabase-seed.ts)
-- Execute DEPOIS de supabase/migrations/0001_init.sql.
-- Não inclui testemunhos: apenas depoimentos reais devem ser publicados no painel.
-- ============================================================================

-- Destinos iniciais
insert into public.destinations (id, name, country, slug, description, image_url, featured, published, sort_order, created_at)
values
  ('10000000-0000-4000-8000-000000000001', 'Lubango', 'Huíla', 'lubango', 'Serra da Leba, Tundavala, Miradouro da Lua e o Cristo Rei: em Lubango a Huíla mostra-se em miradouros, serras e uma mesa cheia de sabores. O ponto de partida ideal para conhecer o sul de Angola.', '/images/destino-lubango.jpg', true, true, 1, '2026-01-01T00:00:00.000Z'::timestamptz),
  ('10000000-0000-4000-8000-000000000002', 'Namibe', 'Namibe', 'namibe', 'Dunas vermelhas do Deserto do Iona, a Praia do Bero e o mar frio do Atlântico: o Namibe é um país de contrastes entre deserto e costa, a poucas horas de Lubango.', '/images/destino-namibe.jpg', true, true, 2, '2026-01-01T00:00:00.000Z'::timestamptz),
  ('10000000-0000-4000-8000-000000000003', 'Lobito', 'Benguela', 'lobito', 'Uma baía em forma de crescente, a Restinga e o ritmo tranquilo da cidade jardim: o Lobito é praia, pôr do sol e boa mesa à beira-mar.', '/images/destino-lobito.jpg', true, true, 3, '2026-01-01T00:00:00.000Z'::timestamptz),
  ('10000000-0000-4000-8000-000000000004', 'Benguela', 'Benguela', 'benguela', 'Praia Morena, o Forte de São Filipe e as águas mornas da baía: Benguela combina história colonial, pesca e dias de sol na costa mais antiga do país.', '/images/destino-benguela.jpg', true, true, 4, '2026-01-01T00:00:00.000Z'::timestamptz),
  ('10000000-0000-4000-8000-000000000005', 'Luanda', 'Luanda', 'luanda', 'A Marginal, a Ilha do Mussulo, a Cidade Velha e a Fortaleza de São Miguel: a capital é o ponto de partida de quase todas as viagens pelo país.', '/images/destino-luanda.jpg', true, true, 5, '2026-01-01T00:00:00.000Z'::timestamptz),
  ('10000000-0000-4000-8000-000000000006', 'Malanje', 'Malanje', 'malanje', 'A Cascata do Kalandula, uma das maiores de África, e o verde fértil do Cuanza: Malanje é natureza em grande escala a poucas horas de Luanda.', '/images/destino-malanje.jpg', true, true, 6, '2026-01-01T00:00:00.000Z'::timestamptz),
  ('10000000-0000-4000-8000-000000000007', 'Huambo', 'Huambo', 'huambo', 'O Planalto Central, a floresta do Kumbira e as serras do Huambo: frescor, café e paisagens de altitude no coração de Angola.', '/images/destino-huambo.jpg', false, true, 7, '2026-01-01T00:00:00.000Z'::timestamptz),
  ('10000000-0000-4000-8000-000000000008', 'M''banza Kongo', 'Zaire', 'mbanza-kongo', 'Cidade real e Património Mundial da UNESCO: em M''banza Kongo ficam as ruínas da sé, a Fortaleza de São Miguel e a história do Reino do Kongo.', '/images/destino-mbanza-kongo.jpg', false, true, 8, '2026-01-01T00:00:00.000Z'::timestamptz)
on conflict (id) do nothing;

-- Serviços iniciais
insert into public.services (id, title, description, image_url, icon, published, sort_order, created_at)
values
  ('20000000-0000-4000-8000-000000000001', 'Roteiros e pacotes nacionais', 'Criamos roteiros fechados ou à medida para Lubango, Namibe, Lobito, Benguela e resto do país — com dias, paragens e ritmo a definir consigo.', '/images/servico-pacotes.jpg', 'Palmtree', true, 1, '2026-01-01T00:00:00.000Z'::timestamptz),
  ('20000000-0000-4000-8000-000000000002', 'Reservas de hotéis e alojamento', 'Seleccionamos hotéis, guesthouses e lodges adequados ao seu orçamento, perto da praia, da serra ou do centro da cidade.', '/images/servico-hoteis.jpg', 'Hotel', true, 2, '2026-01-01T00:00:00.000Z'::timestamptz),
  ('20000000-0000-4000-8000-000000000003', 'Transporte e transfers', 'Voo doméstico, viatura com condutor, transfer para o aeroporto e deslocações entre cidades: organizamos o trajecto para chegar sempre a horas.', '/images/servico-transporte.jpg', 'Route', true, 3, '2026-01-01T00:00:00.000Z'::timestamptz),
  ('20000000-0000-4000-8000-000000000004', 'Guias e experiências locais', 'Guias que conhecem os miradouros, as praias e as histórias de cada sítio: passeios a pé, gastronomia, cultura e natureza ao ritmo de quem visita.', '/images/servico-guias.jpg', 'Compass', true, 4, '2026-01-01T00:00:00.000Z'::timestamptz),
  ('20000000-0000-4000-8000-000000000005', 'Passagens aéreas nacionais', 'Comparamos horários e tarifas das ligações domésticas — Luanda, Lubango, Benguela, Namibe, Huambo — e emitimos a sua passagem.', '/images/servico-passagens.jpg', 'Plane', true, 5, '2026-01-01T00:00:00.000Z'::timestamptz),
  ('20000000-0000-4000-8000-000000000006', 'Viagens de negócios', 'Deslocações nacionais para empresas: voos, alojamento, transporte e documentação de facturação, com o acompanhamento que a agenda exige.', '/images/servico-negocios.jpg', 'BriefcaseBusiness', true, 6, '2026-01-01T00:00:00.000Z'::timestamptz),
  ('20000000-0000-4000-8000-000000000007', 'Seguros e assistência em viagem', 'Seguro de viagem, assistência em estrada e apoio 24 horas — antes, durante e depois da viagem, para viajar com tranquilidade.', '/images/servico-seguros.jpg', 'ShieldCheck', true, 7, '2026-01-01T00:00:00.000Z'::timestamptz)
on conflict (id) do nothing;

-- Configurações do site (JSON)
insert into public.site_settings (id, setting_key, setting_value, updated_at)
values
  ('30000000-0000-4000-8000-000000000001', 'home_hero', $json${
  "eyebrow": "Agência de Turismo • Lubango, Angola",
  "title": "Angola está",
  "highlight": "à sua espera.",
  "subtitle": "Descubra o seu país: da Serra da Leba ao Deserto do Iona, das praias do Lobito às cachoeiras do Kalandula. Deixe o planeamento da sua viagem connosco.",
  "primary_cta_label": "Planear a minha viagem",
  "primary_cta_href": "/orcamento",
  "secondary_cta_label": "Explorar destinos",
  "secondary_cta_href": "/destinos",
  "slides": [
    {
      "image": "/images/hero-lubango.jpg",
      "location": "Lubango",
      "caption": "Huíla"
    },
    {
      "image": "/images/hero-namibe.jpg",
      "location": "Namibe",
      "caption": "Deserto do Iona"
    },
    {
      "image": "/images/hero-lobito.jpg",
      "location": "Lobito",
      "caption": "Benguela"
    }
  ]
}$json$::jsonb, now()),
  ('30000000-0000-4000-8000-000000000002', 'home_about', $json${
  "eyebrow": "Quem somos",
  "title": "Mais do que viagens,",
  "highlight": "criamos experiências.",
  "paragraphs": [
    "A Okwenda é uma agência de turismo sediada em Lubango, Huíla, criada para aproximar quem sonha viajar de quem sabe transformar esse sonho num plano real — aqui mesmo, em Angola.",
    "De Lubango ao Namibe, do Lobito ao Kalandula, tratamos do transporte, dos alojamentos, dos guias e de cada detalhe do itinerário. Em cada etapa, o compromisso é o mesmo: clareza, proximidade e tranquilidade para que só tenha de aproveitar a viagem."
  ],
  "image_primary": "/images/sobre-principal.jpg",
  "image_secondary": "/images/sobre-secundaria.jpg",
  "badge_value": "1",
  "badge_label": "equipa dedicada a cada etapa da sua viagem",
  "cta_label": "Conheça a Okwenda",
  "cta_href": "/sobre"
}$json$::jsonb, now()),
  ('30000000-0000-4000-8000-000000000003', 'home_experience', $json${
  "slides": [
    {
      "image": "/images/experiencia-lugares.jpg",
      "eyebrow": "Lugares",
      "location": "Lubango",
      "title": "Há lugares que merecem ser",
      "highlight": "descobertos."
    },
    {
      "image": "/images/experiencia-experiencias.jpg",
      "eyebrow": "Experiências",
      "location": "Namibe",
      "title": "Há experiências que merecem ser",
      "highlight": "vividas."
    },
    {
      "image": "/images/experiencia-memorias.jpg",
      "eyebrow": "Memórias",
      "location": "Benguela",
      "title": "Há viagens que ficam",
      "highlight": "para sempre."
    }
  ]
}$json$::jsonb, now()),
  ('30000000-0000-4000-8000-000000000004', 'home_cta', $json${
  "eyebrow": "A sua próxima partida",
  "title": "A sua próxima viagem",
  "highlight": "começa aqui.",
  "text": "Conte-nos aonde quer ir e com quem viaja. A Okwenda transforma o seu plano nacional num roteiro real, claro e sem surpresas.",
  "button_label": "Solicitar proposta de viagem",
  "button_href": "/orcamento",
  "image": "/images/cta-viagem.jpg"
}$json$::jsonb, now()),
  ('30000000-0000-4000-8000-000000000005', 'promo', $json${
  "enabled": false,
  "label": "Novidade",
  "text": "Novos roteiros nacionais disponíveis. Fale connosco para saber mais.",
  "link_label": "Falar com a equipa",
  "link_href": "/contactos"
}$json$::jsonb, now()),
  ('30000000-0000-4000-8000-000000000006', 'site_contact', $json${
  "phone": "+244947823260",
  "phone_display": "+244 947 823 260",
  "whatsapp": "244947823260",
  "address": "Nossa Senhora do Monte",
  "city": "Lubango, Huíla — Angola",
  "hours": "Aberto 24 horas, todos os dias",
  "map_url": "https://www.google.com/maps/place/Okwenda+-+Ag%C3%AAncia+de+Turismo,+Nossa+Senhora+do+Monte,+Lubango/data=!4m2!3m1!1s0x1ba34bdb477d9441:0x754967b3afc83414",
  "map_embed_url": "https://www.google.com/maps?q=Okwenda%20-%20Ag%C3%AAncia%20de%20Turismo%2C%20Nossa%20Senhora%20do%20Monte%2C%20Lubango&z=15&output=embed",
  "coordinates": {
    "lat": -14.918614,
    "lng": 13.532123
  }
}$json$::jsonb, now()),
  ('30000000-0000-4000-8000-000000000007', 'site_social', $json${
  "facebook": "",
  "instagram": "",
  "linkedin": "",
  "tiktok": "",
  "youtube": "",
  "x": ""
}$json$::jsonb, now()),
  ('30000000-0000-4000-8000-000000000008', 'seo', $json${
  "title": "Okwenda — Agência de Turismo em Lubango, Angola | Viagens nacionais",
  "description": "A Okwenda é a sua agência de turismo em Lubango, Huíla. Roteiros nacionais, hotéis, transporte e guias para Lubango, Namibe, Lobito, Benguela e todo o país.",
  "og_image": "/images/og-okwenda.jpg"
}$json$::jsonb, now())
on conflict (setting_key) do nothing;

-- ============================================================================
-- Promover o primeiro administrador (executar manualmente, após criar o utilizador
-- em Authentication → Users, ou através do primeiro registo):
--
--   update public.profiles set role = 'admin' where email = 'o-seu-email@exemplo.com';
--
-- O trigger handle_new_user cria sempre os perfis como 'agent'; a promoção a
-- administrador é intencionalmente manual (ou feita por um admin existente no painel).
-- ============================================================================
