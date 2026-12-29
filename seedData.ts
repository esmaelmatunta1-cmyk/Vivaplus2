import type {
  Article,
  CalendarReminder,
  ChatMessage,
  CommunityGroup,
  CommunityMessage,
  Fixture,
  GameItem,
  GeneratedImage,
  ImageStyle,
  MusicGenre,
  MusicTrack,
  SavedStory,
  SavedVideo,
  SchoolTask,
  ScoreEntry,
  SocialVideo,
  SportsHighlight,
} from '../types';

export const IMAGE_STYLES: ImageStyle[] = [
  'Futurista',
  'Pintura Digital',
  'Realista',
  'Anime',
  'Geométrico',
  'Cinematográfico',
];

export const IMAGE_IDEAS: string[] = [
  'Cidade futurista roxa à noite',
  'Montanhas douradas ao pôr do sol',
  'Astronauta a observar uma galáxia azul',
  'Oceano luminoso sob estrelas',
];

export const MUSIC_GENRES: MusicGenre[] = [
  'Afrobeat',
  'Eletrónica',
  'Kizomba',
  'Lo-Fi',
  'Acústica',
  'Sintetizador',
];

export const SCHOOL_SUBJECTS: string[] = [
  'Matemática',
  'Português',
  'História',
  'Física',
  'Química',
  'Biologia',
  'Geografia',
  'Informática',
  'Inglês',
  'Educação Visual',
];

// 8 flagship high-action Canvas games (no boring basics!)
export const SEED_GAMES: GameItem[] = [
  { code: 'runner', nameKey: 'g_runner', descKey: 'd_runner', category: 'Ação', artworkKey: 'runner', actionFeatured: true, defaultLives: 3 },
  { code: 'acao', nameKey: 'g_acao', descKey: 'd_acao', category: 'Ação', artworkKey: 'acao', actionFeatured: true, defaultLives: 3 },
  { code: 'corrida', nameKey: 'g_corrida', descKey: 'd_corrida', category: 'Corrida', artworkKey: 'corrida', actionFeatured: true, defaultLives: 3 },
  { code: 'tiro', nameKey: 'g_tiro', descKey: 'd_tiro', category: 'Tiro', artworkKey: 'tiro', actionFeatured: true, defaultLives: 3 },
  { code: 'futebol', nameKey: 'g_futebol', descKey: 'd_futebol', category: 'Desporto', artworkKey: 'futebol', actionFeatured: true, defaultLives: 5 },
  { code: 'luta', nameKey: 'g_luta', descKey: 'd_luta', category: 'Luta', artworkKey: 'luta', actionFeatured: true, defaultLives: 1 },
  { code: 'zumbi', nameKey: 'g_zumbi', descKey: 'd_zumbi', category: 'Ação', artworkKey: 'zumbi', actionFeatured: true, defaultLives: 3 },
  { code: 'guerra', nameKey: 'g_guerra', descKey: 'd_guerra', category: 'Guerra', artworkKey: 'guerra', actionFeatured: true, defaultLives: 3 },
];

export const REAL_MUSIC_GENRES: string[] = [
  'Kizomba',
  'Afro House',
  'Rap',
  'Amapiano',
  'Gospel',
  'Semba',
  'Kuduro',
  'Afrobeat',
  'Pop',
];

export interface PlayStoreGame {
  id: string;
  name: string;
  genre: string;
  description: string;
  url: string;
  accent: string;
}

export const PLAY_STORE_TOP_GAMES: PlayStoreGame[] = [
  { id: 'ps-subway', name: 'Subway Surfers', genre: 'Corrida & Fuga', description: 'Corre pelos carris, desvia de comboios e apanha moedas sem parar.', url: 'https://play.google.com/store/apps/details?id=com.kiloo.subwaysurf', accent: 'from-amber-500/25 to-orange-600/20' },
  { id: 'ps-ff', name: 'Free Fire', genre: 'Ação & Tiro', description: 'Sobrevivência intensa de 50 jogadores em partidas rápidas.', url: 'https://play.google.com/store/apps/details?id=com.dts.freefireth', accent: 'from-rose-500/25 to-orange-500/20' },
  { id: 'ps-fc', name: 'EA SPORTS FC Mobile', genre: 'Futebol', description: 'Equipas reais, ligas mundiais, remates e torneios online.', url: 'https://play.google.com/store/apps/details?id=com.ea.gp.fifamobile', accent: 'from-emerald-500/25 to-teal-600/20' },
  { id: 'ps-asphalt', name: 'Asphalt Legends', genre: 'Corrida Turbo', description: 'Supercarros em alta velocidade com nitro e saltos acrobáticos.', url: 'https://play.google.com/store/apps/details?id=com.gameloft.android.ANMP.GloftA9HM', accent: 'from-blue-500/25 to-cyan-500/20' },
  { id: 'ps-cod', name: 'Call of Duty: Mobile', genre: 'Guerra & Tiro', description: 'Multijogador tático, Battle Royale e armas personalizáveis.', url: 'https://play.google.com/store/apps/details?id=com.activision.callofduty.shooter', accent: 'from-slate-500/30 to-amber-500/20' },
  { id: 'ps-pubg', name: 'PUBG Mobile', genre: 'Guerra & Ação', description: 'Batalhas épicas de sobrevivência com mapas gigantes e esquadrões.', url: 'https://play.google.com/store/apps/details?id=com.tencent.ig', accent: 'from-yellow-500/25 to-slate-600/20' },
  { id: 'ps-brawl', name: 'Brawl Stars', genre: 'Ação Arena', description: 'Combates rápidos 3v3 com heróis únicos e modos competitivos.', url: 'https://play.google.com/store/apps/details?id=com.supercell.brawlstars', accent: 'from-purple-500/25 to-fuchsia-500/20' },
  { id: 'ps-temple', name: 'Temple Run 2', genre: 'Corrida & Aventura', description: 'Foge por templos antigos, curvas perigosas e obstáculos rápidos.', url: 'https://play.google.com/store/apps/details?id=com.imangi.templerun2', accent: 'from-emerald-600/25 to-amber-500/20' },
];

export interface GoogleAppLink {
  id: string;
  name: string;
  subtitle: string;
  url: string;
  searchUrl?: (q: string) => string;
  color: string;
}

export const GOOGLE_APPS_DIRECTORY: GoogleAppLink[] = [
  { id: 'g-search', name: 'Google Pesquisa', subtitle: 'Pesquisa mundial instantânea', url: 'https://www.google.com/', searchUrl: (q) => `https://www.google.com/search?q=${encodeURIComponent(q)}`, color: 'bg-blue-500/20 text-blue-300' },
  { id: 'g-news', name: 'Google Notícias', subtitle: 'Manchetes reais do mundo', url: 'https://news.google.com/', searchUrl: (q) => `https://news.google.com/search?q=${encodeURIComponent(q)}`, color: 'bg-sky-500/20 text-sky-300' },
  { id: 'g-images', name: 'Google Imagens', subtitle: 'Fotos reais em alta resolução', url: 'https://images.google.com/', searchUrl: (q) => `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(q)}`, color: 'bg-emerald-500/20 text-emerald-300' },
  { id: 'g-maps', name: 'Google Maps', subtitle: 'Ruas, rotas e lugares reais', url: 'https://maps.google.com/', searchUrl: (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`, color: 'bg-green-500/20 text-green-300' },
  { id: 'g-translate', name: 'Google Tradutor', subtitle: 'Mais de 130 idiomas', url: 'https://translate.google.com/', searchUrl: (q) => `https://translate.google.com/?sl=auto&tl=pt&text=${encodeURIComponent(q)}`, color: 'bg-indigo-500/20 text-indigo-300' },
  { id: 'g-youtube', name: 'YouTube', subtitle: 'Vídeos, música e diretos', url: 'https://www.youtube.com/', searchUrl: (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`, color: 'bg-rose-500/20 text-rose-300' },
  { id: 'g-gmail', name: 'Gmail', subtitle: 'Teu correio eletrónico', url: 'https://mail.google.com/', color: 'bg-red-500/20 text-red-300' },
  { id: 'g-drive', name: 'Google Drive', subtitle: 'Ficheiros na nuvem', url: 'https://drive.google.com/', color: 'bg-amber-500/20 text-amber-300' },
  { id: 'g-docs', name: 'Google Docs', subtitle: 'Documentos e trabalhos', url: 'https://docs.google.com/', color: 'bg-blue-600/20 text-blue-200' },
  { id: 'g-sheets', name: 'Google Sheets', subtitle: 'Folhas de cálculo', url: 'https://sheets.google.com/', color: 'bg-emerald-600/20 text-emerald-200' },
  { id: 'g-slides', name: 'Google Slides', subtitle: 'Apresentações escolares', url: 'https://slides.google.com/', color: 'bg-yellow-500/20 text-yellow-200' },
  { id: 'g-calendar', name: 'Google Agenda', subtitle: 'Eventos e lembretes', url: 'https://calendar.google.com/', color: 'bg-cyan-500/20 text-cyan-300' },
  { id: 'g-photos', name: 'Google Fotos', subtitle: 'Galeria e cópia de segurança', url: 'https://photos.google.com/', color: 'bg-fuchsia-500/20 text-fuchsia-300' },
  { id: 'g-earth', name: 'Google Earth', subtitle: 'Explora o planeta em 3D', url: 'https://earth.google.com/', color: 'bg-teal-500/20 text-teal-300' },
  { id: 'g-scholar', name: 'Google Scholar', subtitle: 'Artigos científicos e teses', url: 'https://scholar.google.com/', searchUrl: (q) => `https://scholar.google.com/scholar?q=${encodeURIComponent(q)}`, color: 'bg-violet-500/20 text-violet-300' },
  { id: 'g-play', name: 'Google Play Store', subtitle: 'Jogos e apps oficiais', url: 'https://play.google.com/store/games', searchUrl: (q) => `https://play.google.com/store/search?q=${encodeURIComponent(q)}&c=apps`, color: 'bg-lime-500/20 text-lime-300' },
];

export const SEED_ARTICLES: Article[] = [
  {
    id: 'art-1',
    title: 'Nova geração de baterias promete carregar em 5 minutos',
    category: 'Tecnologia',
    summary: 'Cientistas desenvolvem células mais seguras e duradouras para telemóveis e carros elétricos.',
    body: [
      'Uma equipa internacional de engenheiros apresentou protótipos de baterias de estado sólido capazes de recuperar até 80% da carga em cinco minutos.',
      'Ao substituir o eletrólito líquido por um material cerâmico avançado, a tecnologia reduz o desgaste após milhares de ciclos.',
      'Os primeiros dispositivos móveis devem receber esta novidade dentro de dois anos, seguindo-se transportes urbanos e energia solar.',
    ],
    publishedLabel: 'Hoje · 10:15',
    readMinutes: 3,
    artworkKey: 'baterias',
  },
  {
    id: 'art-2',
    title: 'Telescópio espacial capta imagens inéditas de galáxia distante',
    category: 'Ciência',
    summary: 'Novos registos revelam a formação de estrelas a milhões de anos-luz com nitidez impressionante.',
    body: [
      'Astrónomos divulgaram fotografias de altíssima resolução que mostram berçários estelares numa galáxia espiral distante.',
      'Os sensores infravermelhos atravessaram densas nuvens de poeira cósmica, revelando milhares de estrelas jovens.',
    ],
    publishedLabel: 'Hoje · 08:40',
    readMinutes: 4,
    artworkKey: 'telescopio',
  },
  {
    id: 'art-3',
    title: 'Educação digital cresce rapidamente em África',
    category: 'Sociedade',
    summary: 'Ferramentas que funcionam sem internet ajudam estudantes a aprender matemática, ciências e línguas.',
    body: [
      'Escolas e projetos comunitários estão a adotar aplicações educativas leves que operam mesmo sem ligação permanente à rede.',
      'Com resumos claros, exercícios interativos e apoio inteligente, cada aluno aprende ao seu próprio ritmo.',
    ],
    publishedLabel: 'Ontem · 19:20',
    readMinutes: 3,
    artworkKey: 'educacao',
  },
  {
    id: 'art-4',
    title: 'Parques solares híbridos reforçam energia limpa nas cidades',
    category: 'Tecnologia',
    summary: 'Centrais combinam painéis solares com armazenamento inteligente para garantir energia à noite.',
    body: [
      'Vários municípios iniciaram a ligação de centrais solares automatizadas que ajustam o fornecimento conforme o consumo.',
    ],
    publishedLabel: 'Ontem · 14:10',
    readMinutes: 2,
    artworkKey: 'energia',
  },
  {
    id: 'art-5',
    title: 'Produtores misturam ritmos clássicos com sintetizadores',
    category: 'Cultura',
    summary: 'Jovens criadores fundem percussão africana, afrobeat e kizomba com eletrónica moderna.',
    body: [
      'Uma nova geração está a conquistar ouvintes no mundo todo com faixas curtas, melodiosas e criadas em estúdios digitais.',
    ],
    publishedLabel: 'Anteontem · 17:05',
    readMinutes: 3,
    artworkKey: 'musica_arte',
  },
  {
    id: 'art-6',
    title: 'Estádios modernos apostam em relvados inteligentes',
    category: 'Desporto',
    summary: 'Sensores de humidade e iluminação eficiente melhoram os jogos e o conforto dos adeptos.',
    body: [
      'As grandes arenas estão a instalar rega automatizada e acústica imersiva para elevar o espetáculo desportivo.',
    ],
    publishedLabel: 'Anteontem · 11:30',
    readMinutes: 2,
    artworkKey: 'desporto_estadio',
  },
];

export const SEED_FIXTURES: Fixture[] = [
  // Hoje
  {
    id: 'fix-h1',
    league: 'Girabola',
    sport: 'Futebol',
    home: 'Petro de Luanda',
    away: '1º de Agosto',
    score: '2 - 1',
    status: 'Em direto',
    timeLabel: '78 min',
    day: 'Hoje',
    scorers: ['Gilberto 23\'', 'Tiago Azulão 61\'', 'Dago 44\''],
    venue: 'Estádio 11 de Novembro',
  },
  {
    id: 'fix-h2',
    league: 'Liga dos Campeões',
    sport: 'Futebol',
    home: 'Arsenal',
    away: 'Inter Milão',
    score: '–',
    status: 'Agendado',
    timeLabel: '20:00',
    day: 'Hoje',
    venue: 'Emirates Stadium',
  },
  {
    id: 'fix-h3',
    league: 'NBA',
    sport: 'Basquetebol',
    home: 'LA Lakers',
    away: 'Golden State',
    score: '98 - 94',
    status: 'Em direto',
    timeLabel: '4.º Q · 02:41',
    day: 'Hoje',
    scorers: ['LeBron 29 pts', 'Curry 31 pts'],
    venue: 'Crypto.com Arena',
  },
  // Ontem
  {
    id: 'fix-o1',
    league: 'La Liga',
    sport: 'Futebol',
    home: 'Real Madrid',
    away: 'Barcelona',
    score: '3 - 2',
    status: 'Terminado',
    timeLabel: 'Final',
    day: 'Ontem',
    scorers: ['Vinícius Jr. 18\', 74\'', 'Bellingham 89\'', 'Yamal 31\'', 'Lewandowski 56\''],
    venue: 'Santiago Bernabéu',
  },
  {
    id: 'fix-o2',
    league: 'Premier League',
    sport: 'Futebol',
    home: 'Man City',
    away: 'Liverpool',
    score: '1 - 1',
    status: 'Terminado',
    timeLabel: 'Final',
    day: 'Ontem',
    scorers: ['Haaland 27\'', 'Salah 68\''],
    venue: 'Etihad Stadium',
  },
  {
    id: 'fix-o3',
    league: 'NBA',
    sport: 'Basquetebol',
    home: 'Boston Celtics',
    away: 'Milwaukee Bucks',
    score: '118 - 112',
    status: 'Terminado',
    timeLabel: 'Final',
    day: 'Ontem',
    scorers: ['Tatum 34 pts', 'Antetokounmpo 36 pts'],
    venue: 'TD Garden',
  },
  // Anteontem
  {
    id: 'fix-a1',
    league: 'Liga Portugal',
    sport: 'Futebol',
    home: 'FC Porto',
    away: 'Benfica',
    score: '2 - 0',
    status: 'Terminado',
    timeLabel: 'Final',
    day: 'Anteontem',
    scorers: ['Galeno 39\'', 'Evanilson 71\''],
    venue: 'Estádio do Dragão',
  },
  {
    id: 'fix-a2',
    league: 'Girabola',
    sport: 'Futebol',
    home: 'Sagrada Esperança',
    away: 'Wiliete SC',
    score: '1 - 0',
    status: 'Terminado',
    timeLabel: 'Final',
    day: 'Anteontem',
    scorers: ['Jó Paciência 54\''],
    venue: 'Estádio Sagrada Esperança',
  },
  {
    id: 'fix-a3',
    league: 'BAL',
    sport: 'Basquetebol',
    home: 'Petro Basquete',
    away: 'US Monastir',
    score: '86 - 79',
    status: 'Terminado',
    timeLabel: 'Final',
    day: 'Anteontem',
    scorers: ['Childe Dundão 22 pts', 'Carlos Morais 19 pts'],
    venue: 'Pavilhão Kilamba',
  },
  // Amanhã
  {
    id: 'fix-m1',
    league: 'Liga Portugal',
    sport: 'Futebol',
    home: 'Sporting CP',
    away: 'SC Braga',
    score: '–',
    status: 'Agendado',
    timeLabel: '18:30',
    day: 'Amanhã',
    venue: 'Estádio José Alvalade',
  },
  {
    id: 'fix-m2',
    league: 'Premier League',
    sport: 'Futebol',
    home: 'Chelsea',
    away: 'Man United',
    score: '–',
    status: 'Agendado',
    timeLabel: '20:45',
    day: 'Amanhã',
    venue: 'Stamford Bridge',
  },
  {
    id: 'fix-m3',
    league: 'NBA',
    sport: 'Basquetebol',
    home: 'Denver Nuggets',
    away: 'Phoenix Suns',
    score: '–',
    status: 'Agendado',
    timeLabel: '22:00',
    day: 'Amanhã',
    venue: 'Ball Arena',
  },
];

export const SEED_HIGHLIGHTS: SportsHighlight[] = [
  { id: 'hl-1', league: 'La Liga', title: 'Clássico emocionante termina com reviravolta', summary: 'Real Madrid e Barcelona protagonizaram um duelo intenso decidido por Bellingham aos 89 minutos.', publishedLabel: 'Ontem', artworkKey: 'classico' },
  { id: 'hl-2', league: 'Liga Portugal', title: 'Vitória sólida segura o topo da tabela', summary: 'FC Porto impôs ritmo elevado e garantiu um triunfo seguro por 2-0 frente ao Benfica.', publishedLabel: 'Anteontem', artworkKey: 'estadio' },
  { id: 'hl-3', league: 'Girabola', title: 'Dérbi de Luanda empolga as bancadas', summary: 'Petro de Luanda e 1º de Agosto mantêm um jogo aberto e disputado no 11 de Novembro.', publishedLabel: 'Agora', artworkKey: 'trofeu' },
];

// Fake sample videos removed! VideosScreen now loads 100% real YouTube videos from /api/youtube/videos.
export const SEED_VIDEOS_SOCIAL: SocialVideo[] = [];

export const SEED_COMMUNITY_GROUPS: CommunityGroup[] = [
  { id: 'grp-geral', name: 'Geral VIVA+', description: 'Conversa aberta da comunidade em qualquer língua.', membersCount: 1420, icon: 'globe' },
  { id: 'grp-desporto', name: 'Futebol & Desporto', description: 'Comentários ao vivo de jogos, golos e NBA.', membersCount: 890, icon: 'trophy' },
  { id: 'grp-musica', name: 'Música & Criadores', description: 'Partilha batidas, links e ideias criativas.', membersCount: 540, icon: 'music' },
  { id: 'grp-escola', name: 'Ajuda na Escola', description: 'Estudantes ajudam-se em Matemática, Física e História.', membersCount: 675, icon: 'school' },
];

export const SEED_COMMUNITY_MESSAGES: CommunityMessage[] = [
  { id: 'cm-1', groupId: 'grp-geral', sender: 'Kátia Mendes', fromMe: false, text: 'Olá a todos! Alguém já bateu o recorde no jogo Apocalipse Zumbi no modo Muito Difícil?', time: '12:40' },
  { id: 'cm-2', groupId: 'grp-geral', sender: 'Pedro Silva', fromMe: false, text: 'Ainda estou a tentar passar a onda 4! O modo Difícil é muito rápido.', time: '12:42' },
  { id: 'cm-3', groupId: 'grp-desporto', sender: 'André Domingos', fromMe: false, text: 'O golo do Bellingham aos 89 no clássico foi surreal!', time: '11:55' },
  { id: 'cm-4', groupId: 'grp-musica', sender: 'Sofia Costa', fromMe: false, text: 'A ouvir a rádio Afrobeat enquanto crio capas novas.', time: '10:30' },
  { id: 'cm-5', groupId: 'grp-escola', sender: 'Lucas Neto', fromMe: false, text: 'Dica rápida: usem a Conversa IA com foto do exercício para ver todos os passos.', time: '09:15' },
];

export const SEED_IMAGES: GeneratedImage[] = [
  { id: 'img-seed-1', prompt: 'Cidade futurista roxa à noite', style: 'Futurista', favorite: true, seed: 48291, createdAt: '2026-12-25' },
  { id: 'img-seed-2', prompt: 'Montanhas azuis sob céu estrelado', style: 'Pintura Digital', favorite: false, seed: 91734, createdAt: '2026-12-25' },
  { id: 'img-seed-3', prompt: 'Pôr do sol dourado sobre o oceano', style: 'Cinematográfico', favorite: true, seed: 15602, createdAt: '2026-12-24' },
];

export const SEED_TRACKS: MusicTrack[] = [
  { id: 'trk-seed-1', title: 'Ritmo de Luanda', genre: 'Afrobeat', seconds: 24, seed: 3102, createdAt: '2026-12-25' },
  { id: 'trk-seed-2', title: 'Noite Roxa', genre: 'Lo-Fi', seconds: 16, seed: 7741, createdAt: '2026-12-25' },
  { id: 'trk-seed-3', title: 'Brisa do Atlântico', genre: 'Kizomba', seconds: 24, seed: 5519, createdAt: '2026-12-24' },
];

export const SEED_STORIES: SavedStory[] = [
  {
    id: 'sty-seed-1',
    title: 'O Telescópio da Baía',
    genre: 'Aventura',
    topic: 'Exploração espacial',
    content: 'Numa noite tranquila em Luanda, uma jovem curiosa apontou o seu pequeno telescópio para o horizonte azul. Entre as nuvens, descobriu um brilho constante que ninguém tinha notado antes — o começo da maior descoberta da sua vida.',
    language: 'pt',
    createdAt: '2026-12-25',
  },
];

export const SEED_VIDEOS: SavedVideo[] = [
  { id: 'vid-seed-1', title: 'Aurora Galáctica', style: 'Futurista', durationSeconds: 6, seed: 52311, createdAt: '2026-12-25' },
];

export const SEED_TASKS: SchoolTask[] = [
  { id: 'tsk-seed-1', subject: 'Matemática', title: 'Resolver exercícios de equações do 1.º grau', dueDate: '2026-12-30', completed: false, createdAt: '2026-12-25' },
  { id: 'tsk-seed-2', subject: 'História', title: 'Resumo sobre a independência de Angola', dueDate: '2027-01-04', completed: false, createdAt: '2026-12-25' },
  { id: 'tsk-seed-3', subject: 'Português', title: 'Leitura e interpretação de texto narrativo', dueDate: '2027-01-06', completed: true, createdAt: '2026-12-24' },
];

export const SEED_REMINDERS: CalendarReminder[] = [
  { id: 'rem-seed-1', title: 'Rever exercícios de Matemática', date: '2026-12-26', time: '16:00', done: false },
  { id: 'rem-seed-2', title: 'Ver jogo da Liga dos Campeões', date: '2026-12-25', time: '20:00', done: false },
];

export const SEED_SCORES: ScoreEntry[] = [
  { id: 'scr-seed-1', gameCode: 'acao', gameName: 'Ação Urbana', player: 'Convidado', points: 420, durationSeconds: 58, difficulty: 'medium', createdAt: '2026-12-25' },
  { id: 'scr-seed-2', gameCode: 'corrida', gameName: 'Corrida Turbo', player: 'Convidado', points: 510, durationSeconds: 47, difficulty: 'hard', createdAt: '2026-12-25' },
  { id: 'scr-seed-3', gameCode: 'zumbi', gameName: 'Apocalipse Zumbi', player: 'Convidado', points: 680, durationSeconds: 74, difficulty: 'medium', createdAt: '2026-12-25' },
];

export const SEED_CHAT: ChatMessage[] = [
  {
    id: 'msg-welcome',
    fromAI: true,
    text: 'Olá! Sou a inteligência do VIVA+ com pesquisa em tempo real. Pergunta sobre jogos de hoje ou ontem, resultados, escola, matemática, ciência, música, traduções ou envia uma foto de um exercício!',
    date: 'Agora',
  },
];

export const STUDY_TIPS: { title: string; body: string }[] = [
  { title: 'Técnica dos 25 minutos', body: 'Estuda focado durante 25 minutos sem distrações e descansa 5 minutos. Repete para render mais.' },
  { title: 'Explica em voz alta', body: 'Explica a matéria como se ensinasses um amigo. Onde hesitares é o ponto que precisas de rever.' },
  { title: 'Divide tarefas grandes', body: 'Transforma trabalhos longos em três passos: pesquisar, esquematizar e escrever a versão final.' },
];

export const WEATHER_CITIES = [
  { name: 'Luanda', country: 'Angola', lat: -8.839, lon: 13.289, fallbackTemp: 28, condition: 'Parcialmente nublado', humidity: 72, wind: 14 },
  { name: 'Lisboa', country: 'Portugal', lat: 38.722, lon: -9.139, fallbackTemp: 15, condition: 'Céu limpo', humidity: 64, wind: 18 },
  { name: 'Maputo', country: 'Moçambique', lat: -25.969, lon: 32.573, fallbackTemp: 27, condition: 'Sol com nuvens', humidity: 70, wind: 15 },
  { name: 'São Paulo', country: 'Brasil', lat: -23.55, lon: -46.633, fallbackTemp: 24, condition: 'Chuva ligeira', humidity: 78, wind: 12 },
  { name: 'Paris', country: 'França', lat: 48.856, lon: 2.352, fallbackTemp: 9, condition: 'Nublado', humidity: 76, wind: 16 },
  { name: 'Londres', country: 'Reino Unido', lat: 51.507, lon: -0.127, fallbackTemp: 8, condition: 'Nublado', humidity: 81, wind: 20 },
  { name: 'Tóquio', country: 'Japão', lat: 35.676, lon: 139.65, fallbackTemp: 11, condition: 'Céu limpo', humidity: 52, wind: 10 },
  { name: 'Nova Iorque', country: 'EUA', lat: 40.712, lon: -74.006, fallbackTemp: 6, condition: 'Fresco e limpo', humidity: 58, wind: 17 },
];

export interface LessonCard {
  id: string;
  concept: string;
  translations: Partial<Record<'en' | 'fr' | 'es' | 'de' | 'it' | 'zh' | 'ja' | 'ar' | 'ln' | 'kg' | 'umb' | 'pt', string>>;
}

export const LANGUAGE_LESSONS: LessonCard[] = [
  { id: 'l1', concept: 'Olá', translations: { pt: 'Olá', en: 'Hello', fr: 'Bonjour', es: 'Hola', de: 'Hallo', it: 'Ciao', zh: '你好', ja: 'こんにちは', ar: 'مرحباً', ln: 'Mbote', kg: 'Mbote', umb: 'Kalunga' } },
  { id: 'l2', concept: 'Obrigado', translations: { pt: 'Obrigado', en: 'Thank you', fr: 'Merci', es: 'Gracias', de: 'Danke', it: 'Grazie', zh: '谢谢', ja: 'ありがとう', ar: 'شكراً', ln: 'Matondo', kg: 'Matondo', umb: 'Pandula' } },
  { id: 'l3', concept: 'Bom dia', translations: { pt: 'Bom dia', en: 'Good morning', fr: 'Bonjour', es: 'Buenos días', de: 'Guten Morgen', it: 'Buongiorno', zh: '早上好', ja: 'おはよう', ar: 'صباح الخير', ln: 'Mbote ya ntongo', kg: 'Mene mbote', umb: 'Wakola' } },
  { id: 'l4', concept: 'Como estás?', translations: { pt: 'Como estás?', en: 'How are you?', fr: 'Comment ça va ?', es: '¿Cómo estás?', de: 'Wie geht es dir?', it: 'Come stai?', zh: '你好吗？', ja: '元気ですか？', ar: 'كيف حالك؟', ln: 'Sango nini?', kg: 'Bwe?', umb: 'Oli ndati?' } },
  { id: 'l5', concept: 'Água', translations: { pt: 'Água', en: 'Water', fr: 'Eau', es: 'Agua', de: 'Wasser', it: 'Acqua', zh: '水', ja: '水', ar: 'ماء', ln: 'Mayi', kg: 'Maza', umb: 'Ovava' } },
  { id: 'l6', concept: 'Amigo', translations: { pt: 'Amigo', en: 'Friend', fr: 'Ami', es: 'Amigo', de: 'Freund', it: 'Amico', zh: '朋友', ja: '友達', ar: 'صديق', ln: 'Moninga', kg: 'Nkweno', umb: 'Ekamba' } },
  { id: 'l7', concept: 'Escola', translations: { pt: 'Escola', en: 'School', fr: 'École', es: 'Escuela', de: 'Schule', it: 'Scuola', zh: '学校', ja: '学校', ar: 'مدرسة', ln: 'Kelasi', kg: 'Kalasi', umb: 'Osikola' } },
  { id: 'l8', concept: 'Música', translations: { pt: 'Música', en: 'Music', fr: 'Musique', es: 'Música', de: 'Musik', it: 'Musica', zh: '音乐', ja: '音楽', ar: 'موسيقى', ln: 'Miziki', kg: 'Miziki', umb: 'Ocisungo' } },
];
