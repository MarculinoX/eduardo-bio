/* =========================================================
   CONFIGURAÇÃO — edite aqui preços, prazos, contatos e portfólio.
   Todos os valores em R$. "days" = dias úteis somados ao prazo.
   ========================================================= */
window.EM_CONFIG = {
  whatsapp: '5588997054523',
  instagram: 'eduardomarculinox',
  installments: 10,          // parcelamento exibido ("ou 10x de ...")
  expressMultiplier: 1.25,   // entrega expressa: +25% no valor

  /* ---------- 01. Tipo de projeto ---------- */
  types: [
    {
      id: 'bio', name: 'Página de links', tag: 'link na bio',
      desc: 'Uma página como esta, com a sua cara, para o link do Instagram.',
      price: 290, days: 3,
      base: ['links', 'footer'],
      defaults: { about: 1 }
    },
    {
      id: 'landing', name: 'Landing page', tag: '1 página que converte',
      desc: 'Página única focada em transformar visita em contato ou venda.',
      price: 690, days: 7,
      base: ['hero', 'footer'],
      defaults: { about: 1, services: 1, testimonials: 1, cta: 1, contact: 1 }
    },
    {
      id: 'site', name: 'Site institucional', tag: 'até 3 páginas inclusas',
      desc: 'Presença completa: home, sobre, contato e o que mais precisar.',
      price: 1490, days: 15,
      base: ['hero', 'footer'],
      pages: { included: 3, extraPrice: 220, extraDays: 2, max: 12 },
      defaults: { about: 1, services: 1, portfolio: 1, testimonials: 1, contact: 1 }
    }
  ],

  /* ---------- 02. Seções (blocos da página) ----------
     max > 1 mostra seletor de quantidade.
     types: em quais tipos de projeto a seção aparece. */
  sections: [
    { id: 'about',        name: 'Sobre',               desc: 'Sua história e o que te diferencia.',          price: 90,  days: 0.5, max: 1, types: ['bio','landing','site'] },
    { id: 'services',     name: 'Serviços',            desc: 'Cards com o que você oferece.',                price: 120, days: 1,   max: 3, types: ['landing','site'] },
    { id: 'portfolio',    name: 'Portfólio / Galeria', desc: 'Fotos dos seus trabalhos ou produtos.',        price: 140, days: 1,   max: 2, types: ['bio','landing','site'] },
    { id: 'testimonials', name: 'Depoimentos',         desc: 'Prova social: clientes falando de você.',     price: 110, days: 0.5, max: 1, types: ['landing','site'] },
    { id: 'numbers',      name: 'Números',             desc: 'Resultados e conquistas em destaque.',         price: 70,  days: 0.5, max: 1, types: ['landing','site'] },
    { id: 'pricing',      name: 'Planos e preços',     desc: 'Tabela comparativa de pacotes.',               price: 130, days: 1,   max: 1, types: ['landing','site'] },
    { id: 'video',        name: 'Vídeo',               desc: 'Apresentação em vídeo incorporado.',           price: 90,  days: 0.5, max: 2, types: ['bio','landing','site'] },
    { id: 'team',         name: 'Equipe',              desc: 'Quem faz o seu negócio acontecer.',            price: 100, days: 0.5, max: 1, types: ['landing','site'] },
    { id: 'faq',          name: 'Perguntas frequentes',desc: 'Quebra objeções antes do contato.',            price: 80,  days: 0.5, max: 1, types: ['landing','site'] },
    { id: 'cta',          name: 'Chamada para ação',   desc: 'Faixa de destaque com botão de contato.',      price: 50,  days: 0.25,max: 3, types: ['landing','site'] },
    { id: 'contact',      name: 'Contato',             desc: 'Endereço, horários e canais.',                 price: 90,  days: 0.5, max: 1, types: ['bio','landing','site'] }
  ],

  /* ---------- 03. Funcionalidades ---------- */
  features: [
    { id: 'whats',     name: 'Botão flutuante de WhatsApp', desc: 'Sempre à vista, a um toque.',            price: 60,  days: 0,   icon: '◉', types: ['bio','landing','site'] },
    { id: 'form',      name: 'Formulário de contato',        desc: 'Leads chegando no seu e-mail.',          price: 120, days: 1,   icon: '▤', types: ['landing','site'] },
    { id: 'maps',      name: 'Mapa do Google',               desc: 'Cliente chega até você sem erro.',       price: 60,  days: 0,   icon: '◎', types: ['landing','site'] },
    { id: 'anim',      name: 'Animações premium',            desc: 'Movimento que prende a atenção.',        price: 220, days: 2,   icon: '✦', types: ['bio','landing','site'] },
    { id: 'seo',       name: 'SEO básico',                   desc: 'Preparado para aparecer no Google.',     price: 150, days: 1,   icon: '⌕', types: ['landing','site'] },
    { id: 'pixel',     name: 'Pixel Meta + Analytics',       desc: 'Meça visitas e rode anúncios melhor.',   price: 120, days: 0.5, icon: '▥', types: ['bio','landing','site'] },
    { id: 'schedule',  name: 'Agendamento online',           desc: 'Cliente marca horário sozinho.',         price: 380, days: 3,   icon: '▦', types: ['landing','site'] },
    { id: 'blog',      name: 'Blog',                         desc: 'Conteúdo que atrai visitas do Google.',  price: 450, days: 3,   icon: '✎', types: ['site'] },
    { id: 'lang',      name: 'Versão em inglês',             desc: 'Site bilíngue PT | EN.',                 price: 350, days: 3,   icon: '⇄', types: ['landing','site'] },
    { id: 'cms',       name: 'Painel para editar textos',    desc: 'Você mesmo atualiza o conteúdo.',        price: 600, days: 4,   icon: '⚙', types: ['landing','site'] }
  ],

  /* ---------- 04. Extras ---------- */
  extras: [
    { id: 'copy',    name: 'Textos persuasivos (copy)',      desc: 'Eu escrevo os textos da página.',          price: 250, days: 2 },
    { id: 'domain',  name: 'Domínio + hospedagem (1º ano)',  desc: 'Tudo no ar sem você se preocupar.',        price: 240, days: 0 },
    { id: 'social',  name: 'Kit de artes de lançamento',     desc: '3 posts + 3 stories anunciando o site.',   price: 180, days: 1 },
    { id: 'ads',     name: 'Setup de tráfego pago',          desc: 'Campanha no Instagram/Google pronta para trazer clientes.', price: 350, days: 2 },
    { id: 'express', name: 'Entrega expressa',               desc: 'Prioridade na fila: prazo reduzido.',      multiplier: true },
    { id: 'care',    name: 'Manutenção mensal',              desc: 'Atualizações, backup e suporte.',          monthly: 79 }
  ],

  /* Cores para personalizar a prévia */
  palettes: [
    { name: 'Verde',   accent: '#00E57A' },
    { name: 'Azul',    accent: '#3D5AFE' },
    { name: 'Coral',   accent: '#FF6B5A' },
    { name: 'Dourado', accent: '#F5B841' },
    { name: 'Lilás',   accent: '#A77BFF' }
  ],

  /* ---------- Portfólio ----------
     SOCIAL: cat 'social' + img (caminho da arte em assets/portfolio/).
     SITES (abrem no visualizador desktop/mobile): cat 'site' + uma destas opções:
       url:   endereço do site — carrega o site inteiro, navegável, ao vivo.
       shots: { desktop: 'print-desktop.jpg', mobile: 'print-mobile.jpg' }
              prints de página inteira — use quando o site não permite
              ser incorporado (alguns bloqueiam iframe) ou já saiu do ar.
       videos: { desktop: 'video-desktop.mp4', mobile: 'video-mobile.mp4' }
              gravação da navegação, para mostrar as animações de um site
              que não pode ser incorporado. Com videos + shots, o visualizador
              oferece "animação" e "página inteira".
     Opcionais para sites: thumb (imagem do card), client, year, desc, services.
     Exemplo:
     { cat: 'site', title: 'Clínica Sorriso', tag: 'Landing page • Odontologia',
       url: 'https://clinicasorriso.com.br', client: 'Clínica Sorriso', year: '2026',
       desc: 'Landing page para agendamentos com tráfego pago.',
       services: ['Landing page', 'Tráfego pago', 'SEO'], accent: '#3D5AFE' }, */
  portfolio: [
    { cat: 'social', title: 'Sua imagem online está te fazendo perder clientes', tag: 'Post • Posicionamento', img: 'assets/portfolio/post-imagem-online.jpg', accent: '#00E57A' },
    { cat: 'social', title: 'Seleção de fontes que encantam no Dia das Mães',    tag: 'Carrossel • Tipografia', img: 'assets/portfolio/post-fontes.jpg', accent: '#1f8a4c' },
    { cat: 'social', title: 'Seu negócio aparece quando alguém procura?',         tag: 'Carrossel • Google Meu Negócio', img: 'assets/portfolio/post-google.jpg', accent: '#3D5AFE' },
    { cat: 'social', title: 'Postfolio — design para social media',               tag: 'Carrossel • Portfólio', img: 'assets/portfolio/post-postfolio.jpg', accent: '#A77BFF' },
    { cat: 'site',   title: 'Andréa Balduino',                                    tag: 'Site institucional • Marketing', accent: '#F5B841',
      url: 'https://andreabalduino.netlify.app/',
      // este site bloqueia ser exibido dentro de outra página → visualização por prints
      shots: { desktop: 'assets/portfolio/sites/andrea-desktop.jpg', mobile: 'assets/portfolio/sites/andrea-mobile.jpg' },
      thumb: 'assets/portfolio/sites/andrea-thumb.jpg',
      client: 'Andréa Balduino — AB Marketing Estratégico', budget: 'site',
      desc: 'Site da estrategista de conteúdo e fundadora da AB Marketing Estratégico: serviços, palestras, parcerias, portfólio e contato em etapas.',
      services: ['Site institucional', 'Design', 'Desenvolvimento'] },
    { cat: 'site',   title: 'Geovana Lainara',                                    tag: 'Site pessoal • Psicologia', accent: '#7BC47F',
      url: 'https://geovanalainara.netlify.app/',
      client: 'Geovana Lainara', budget: 'site',
      desc: 'Site pessoal de uma estudante de Psicologia: gaveta de arquivos, estante de livros interativa, sessão de cinema e um exercício de respiração guiada.',
      services: ['Site pessoal', 'Design', 'Interações'] },
    { cat: 'site',   title: 'O próximo pode ser o seu',                           tag: 'Vaga aberta na agenda', img: '', accent: '#3D5AFE', slot: true }
  ]
};
