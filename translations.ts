import type { LanguageCode } from '../types';

export interface TranslationDict {
  navHome: string;
  navGames: string;
  navSports: string;
  navChat: string;
  navSettings: string;
  navAbout: string;
  navSchool: string;
  signIn: string;
  guest: string;
  back: string;
  save: string;
  cancel: string;
  delete: string;
  close: string;
  search: string;
  play: string;
  pause: string;
  resume: string;
  restart: string;
  playAgain: string;
  finish: string;
  saveAndExit: string;
  time: string;
  points: string;
  best: string;
  offlineLabel: string;
  all: string;
  homeTitle: string;
  homeSubtitle: string;
  highlightsToday: string;
  seeAll: string;
  moreTools: string;
  btnGames: string;
  btnGamesSub: string;
  btnImage: string;
  btnImageSub: string;
  btnMusic: string;
  btnMusicSub: string;
  btnSports: string;
  btnSportsSub: string;
  btnNews: string;
  btnNewsSub: string;
  btnChat: string;
  btnChatSub: string;
  btnSchool: string;
  btnSchoolSub: string;
  btnTranslator: string;
  btnVoice: string;
  btnVideo: string;
  btnStory: string;
  btnLearn: string;
  btnCalculator: string;
  btnWeather: string;
  btnCalendar: string;
  btnRadio: string;
  btnSettings: string;
  gamesTitle: string;
  gamesSubtitle: string;
  bestScores: string;
  noScoresYet: string;
  imageTitle: string;
  imageSubtitle: string;
  imagePromptLabel: string;
  imageStyleLabel: string;
  createImageBtn: string;
  recentCreations: string;
  musicTitle: string;
  musicSubtitle: string;
  createMusicBtn: string;
  searchMusicPlaceholder: string;
  sportsTitle: string;
  sportsSubtitle: string;
  resultsAndFixtures: string;
  sportsHighlights: string;
  newsTitle: string;
  newsSubtitle: string;
  readFullArticle: string;
  backToNews: string;
  chatTitle: string;
  chatSubtitle: string;
  newChat: string;
  chatPlaceholder: string;
  send: string;
  schoolTitle: string;
  schoolSubtitle: string;
  newTask: string;
  subjectLabel: string;
  dueDateLabel: string;
  taskTitleLabel: string;
  addTaskBtn: string;
  askAiHelp: string;
  attachPhoto: string;
  studyTips: string;
  tasksAndWork: string;
  pending: string;
  completed: string;
  total: string;
  settingsTitle: string;
  settingsSubtitle: string;
  languageLabel: string;
  languageSavedNote: string;
  accountLabel: string;
  editAccount: string;
  aboutTitle: string;
  aboutDescription: string;
  privacy: string;
  terms: string;
  welcomeTitle: string;
  welcomeSubtitle: string;
  registerTitle: string;
  registerSubtitle: string;
  fullName: string;
  emailOrPhone: string;
  password: string;
  createAccountBtn: string;
  continueGuest: string;
  continueGoogle: string;
  googleNotice: string;
  onboardingSkip: string;
  // Game names & descriptions
  navSearch: string;
  navVideos: string;
  navCommunity: string;
  searchGlobalPlaceholder: string;
  btnVideos: string;
  btnVideosSub: string;
  btnCommunity: string;
  btnCommunitySub: string;
  diffEasy: string;
  diffMedium: string;
  diffHard: string;
  diffExtreme: string;
  soundOn: string;
  soundOff: string;
  tryAgain: string;
  lives: string;
  g_runner: string;
  d_runner: string;
  g_acao: string;
  d_acao: string;
  g_tiro: string;
  d_tiro: string;
  g_zumbi: string;
  d_zumbi: string;
  g_guerra: string;
  d_guerra: string;
  g_memoria: string;
  d_memoria: string;
  g_puzzle: string;
  d_puzzle: string;
  g_cobrinha: string;
  d_cobrinha: string;
  g_corrida: string;
  d_corrida: string;
  g_alvo: string;
  d_alvo: string;
  g_numero: string;
  d_numero: string;
  g_palavras: string;
  d_palavras: string;
  g_calculo: string;
  d_calculo: string;
  g_xadrez: string;
  d_xadrez: string;
  g_damas: string;
  d_damas: string;
  g_cartas: string;
  d_cartas: string;
  g_futebol: string;
  d_futebol: string;
  g_luta: string;
  d_luta: string;
  g_blocos: string;
  d_blocos: string;
}

const PT: TranslationDict = {
  navHome: 'Início',
  navGames: 'Jogos',
  navSports: 'Desporto',
  navChat: 'Conversa IA',
  navSettings: 'Configurações',
  navAbout: 'Sobre',
  navSchool: 'Escola',
  signIn: 'Entrar',
  guest: 'Convidado',
  back: 'Voltar',
  save: 'Guardar',
  cancel: 'Cancelar',
  delete: 'Apagar',
  close: 'Fechar',
  search: 'Procurar',
  play: 'Jogar',
  pause: 'Pausar',
  resume: 'Continuar',
  restart: 'Reiniciar',
  playAgain: 'Jogar de novo',
  finish: 'Terminar',
  saveAndExit: 'Guardar e sair',
  time: 'Tempo',
  points: 'Pontos',
  best: 'Recorde',
  offlineLabel: 'Sem internet',
  all: 'Todos',
  homeTitle: 'Explora o VIVA+',
  homeSubtitle: 'Jogos sem internet, criação, notícias, estudo e ferramentas inteligentes num só lugar.',
  highlightsToday: 'Destaques de hoje',
  seeAll: 'Ver todas',
  moreTools: 'Mais ferramentas',
  btnGames: 'Jogos',
  btnGamesSub: '8 jogos de ação + Play Store',
  btnImage: 'Criar Imagem',
  btnImageSub: 'Arte instantânea',
  btnMusic: 'Criar Música',
  btnMusicSub: 'Batidas e melodias',
  btnSports: 'Desporto',
  btnSportsSub: 'Resultados e jogos',
  btnNews: 'Notícias na Hora',
  btnNewsSub: 'Atualidade de hoje',
  btnChat: 'Conversa IA',
  btnChatSub: 'Inteligência imediata',
  btnSchool: 'Ajuda na Escola',
  btnSchoolSub: 'Tarefas, fotos e apoio escolar',
  btnTranslator: 'Tradutor',
  btnVoice: 'Voz / Falar',
  btnVideo: 'Criar Vídeo',
  btnStory: 'Criar História',
  btnLearn: 'Aprender Línguas',
  btnCalculator: 'Calculadora',
  btnWeather: 'Clima Hoje',
  btnCalendar: 'Calendário',
  btnRadio: 'Rádio e Música',
  btnSettings: 'Configurações',
  gamesTitle: 'Jogos',
  gamesSubtitle: '8 jogos de ação rápidos com som, níveis difíceis e atalho direto para a Play Store.',
  bestScores: 'Melhores Pontuações',
  noScoresYet: 'Ainda não há pontuações guardadas.',
  imageTitle: 'Criar Imagem',
  imageSubtitle: 'Descreve o que queres, escolhe o estilo e cria na hora.',
  imagePromptLabel: 'O que queres criar?',
  imageStyleLabel: 'Estilo visual',
  createImageBtn: 'Criar Imagem',
  recentCreations: 'Criações recentes',
  musicTitle: 'Criar Música',
  musicSubtitle: 'Cria faixas por género e ouve imediatamente no teu dispositivo.',
  createMusicBtn: 'Criar Música',
  searchMusicPlaceholder: 'Procurar música...',
  sportsTitle: 'Desporto',
  sportsSubtitle: 'Resultados, próximos jogos e destaques desportivos.',
  resultsAndFixtures: 'Resultados e Jogos',
  sportsHighlights: 'Destaques Desportivos',
  newsTitle: 'Notícias na Hora',
  newsSubtitle: 'Informação clara e atualizada para leres a qualquer momento.',
  readFullArticle: 'Ler artigo completo',
  backToNews: 'Voltar às notícias',
  chatTitle: 'Conversa IA',
  chatSubtitle: 'Inteligente, rápida e na língua que escolheste.',
  newChat: 'Nova conversa',
  chatPlaceholder: 'Pergunta qualquer coisa...',
  send: 'Enviar',
  schoolTitle: 'Ajuda na Escola',
  schoolSubtitle: 'Organiza tarefas, junta fotos dos exercícios e pede ajuda à IA.',
  newTask: 'Nova tarefa',
  subjectLabel: 'Matéria',
  dueDateLabel: 'Data de entrega',
  taskTitleLabel: 'Título da tarefa ou trabalho',
  addTaskBtn: 'Adicionar Tarefa',
  askAiHelp: 'Pedir ajuda à IA',
  attachPhoto: 'Foto da tarefa',
  studyTips: 'Dicas de estudo',
  tasksAndWork: 'Tarefas e Trabalhos',
  pending: 'Pendentes',
  completed: 'Concluídas',
  total: 'Total',
  settingsTitle: 'Configurações',
  settingsSubtitle: 'Personaliza a língua e a tua conta VIVA+.',
  languageLabel: 'Língua / Language',
  languageSavedNote: 'A tua língua fica guardada automaticamente no dispositivo.',
  accountLabel: 'Conta ativa',
  editAccount: 'Gerir conta',
  aboutTitle: 'Sobre o VIVA+',
  aboutDescription: 'O aplicativo completo, rápido e moderno que reúne jogos sem internet, criação de imagens, música e vídeo, tradutor, voz, desporto, notícias, conversa IA e ajuda escolar para o mundo todo.',
  privacy: 'Privacidade',
  terms: 'Termos de utilização',
  welcomeTitle: 'Bem-vindo ao VIVA+ / Welcome to VIVA+',
  welcomeSubtitle: 'Escolhe a tua língua / Choose your language',
  registerTitle: 'Cadastro Rápido',
  registerSubtitle: 'Entra em segundos ou continua como convidado sem cadastro.',
  fullName: 'Nome',
  emailOrPhone: 'E-mail ou Telefone',
  password: 'Palavra-passe',
  createAccountBtn: 'Continuar com conta',
  continueGuest: 'Entrar como convidado',
  continueGoogle: 'Entrar com Google',
  googleNotice: 'O início de sessão Google requer configuração externa de OAuth. Usa E-mail/Telefone ou entra como convidado em 1 toque.',
  onboardingSkip: 'Entrar agora',
  navSearch: 'Pesquisa',
  navVideos: 'Vídeos',
  navCommunity: 'Conversas',
  searchGlobalPlaceholder: 'Pesquisar no VIVA+...',
  btnVideos: 'Vídeos',
  btnVideosSub: 'YouTube, TikTok, Reels e mais',
  btnCommunity: 'Conversas',
  btnCommunitySub: 'Grupos e ponte WhatsApp',
  diffEasy: 'Fácil',
  diffMedium: 'Médio',
  diffHard: 'Difícil',
  diffExtreme: 'Muito Difícil',
  soundOn: 'Som ligado',
  soundOff: 'Som desligado',
  tryAgain: 'Tenta de novo',
  lives: 'Vidas',
  g_runner: 'Metro Dash',
  d_runner: 'Corre em 3 faixas, salta comboios, rola, apanha moedas e ativa turbo e escudo!',
  g_acao: 'Ação Urbana',
  d_acao: 'Corre, salta, dispara e derruba drones e inimigos em alta velocidade.',
  g_tiro: 'Tiro Rápido',
  d_tiro: 'Alvos rápidos em movimento, blindados, bombas e combos explosivos.',
  g_zumbi: 'Apocalipse Zumbi',
  d_zumbi: 'Sobrevive a ondas de zumbis rápidos e chefes numa arena 360°.',
  g_guerra: 'Guerra Aérea',
  d_guerra: 'Pilota o caça, desvia de mísseis e destrói tanques e fortalezas.',
  g_memoria: 'Jogo da Memória',
  d_memoria: 'Encontra os 8 pares escondidos com poucas jogadas.',
  g_puzzle: 'Quebra-Cabeça 3×3',
  d_puzzle: 'Desliza as peças até ordenares de 1 a 8.',
  g_cobrinha: 'Jogo da Cobrinha',
  d_cobrinha: 'Come os frutos e cresce sem bater nas paredes.',
  g_corrida: 'Corrida Turbo',
  d_corrida: 'Alta velocidade, curvas, nitro, desvios e batidas explosivas.',
  g_alvo: 'Tiro ao Alvo',
  d_alvo: 'Acerta nos alvos antes de desaparecerem.',
  g_numero: 'Adivinhar Número',
  d_numero: 'Descobre o número secreto entre 1 e 100.',
  g_palavras: 'Jogo de Palavras',
  d_palavras: 'Organiza as letras e descobre a palavra certa.',
  g_calculo: 'Matemática Rápida',
  d_calculo: 'Resolve 12 contas rápidas para somar bónus.',
  g_xadrez: 'Xadrez Simples',
  d_xadrez: 'Enfrenta o adversário num tabuleiro tático 6×6.',
  g_damas: 'Damas',
  d_damas: 'Captura as peças adversárias e faz damas.',
  g_cartas: 'Jogo de Cartas 21',
  d_cartas: 'Aproxima-te de 21 sem ultrapassar a banca.',
  g_futebol: 'Futebol Pro',
  d_futebol: 'Remates com força e efeito contra barreira e guarda-redes.',
  g_luta: 'Combate Arena',
  d_luta: 'Duelo real com movimento, salto, soco, chute, defesa e golpe especial.',
  g_blocos: 'Puzzle de Blocos',
  d_blocos: 'Combina grupos de cores iguais para pontuar.',
};

const EN: TranslationDict = {
  ...PT,
  navHome: 'Home',
  navGames: 'Games',
  navSports: 'Sports',
  navChat: 'AI Chat',
  navSettings: 'Settings',
  navAbout: 'About',
  navSchool: 'School',
  signIn: 'Sign in',
  guest: 'Guest',
  back: 'Back',
  save: 'Save',
  cancel: 'Cancel',
  delete: 'Delete',
  close: 'Close',
  search: 'Search',
  play: 'Play',
  pause: 'Pause',
  resume: 'Resume',
  restart: 'Restart',
  playAgain: 'Play again',
  finish: 'Finish',
  saveAndExit: 'Save & exit',
  time: 'Time',
  points: 'Points',
  best: 'Best',
  offlineLabel: 'Offline',
  all: 'All',
  homeTitle: 'Explore VIVA+',
  homeSubtitle: 'Offline games, creative studio, news, study help, and smart tools in one place.',
  highlightsToday: "Today's Highlights",
  seeAll: 'See all',
  moreTools: 'More tools',
  btnGames: 'Games',
  btnGamesSub: '8 action games + Play Store',
  btnImage: 'Create Image',
  btnImageSub: 'Instant artwork',
  btnMusic: 'Create Music',
  btnMusicSub: 'Beats & melodies',
  btnSports: 'Sports',
  btnSportsSub: 'Scores & fixtures',
  btnNews: 'Breaking News',
  btnNewsSub: "Today's stories",
  btnChat: 'AI Chat',
  btnChatSub: 'Instant answers',
  btnSchool: 'School Help',
  btnSchoolSub: 'Tasks, photos & study help',
  btnTranslator: 'Translator',
  btnVoice: 'Voice / Speak',
  btnVideo: 'Create Video',
  btnStory: 'Create Story',
  btnLearn: 'Learn Languages',
  btnCalculator: 'Calculator',
  btnWeather: 'Weather Today',
  btnCalendar: 'Calendar',
  btnRadio: 'Radio & Music',
  btnSettings: 'Settings',
  gamesTitle: 'Games',
  gamesSubtitle: '8 fast action games with sound, difficulty levels, and Google Play Store links.',
  bestScores: 'Best Scores',
  noScoresYet: 'No saved scores yet.',
  imageTitle: 'Create Image',
  imageSubtitle: 'Describe your idea, pick a style, and generate instantly.',
  imagePromptLabel: 'What do you want to create?',
  imageStyleLabel: 'Visual style',
  createImageBtn: 'Create Image',
  recentCreations: 'Recent creations',
  musicTitle: 'Create Music',
  musicSubtitle: 'Create tracks by genre and listen right away.',
  createMusicBtn: 'Create Music',
  searchMusicPlaceholder: 'Search music...',
  sportsTitle: 'Sports',
  sportsSubtitle: 'Scores, upcoming fixtures, and highlights.',
  resultsAndFixtures: 'Scores & Fixtures',
  sportsHighlights: 'Sports Highlights',
  newsTitle: 'Breaking News',
  newsSubtitle: 'Clear, fast updates ready to read anytime.',
  readFullArticle: 'Read full article',
  backToNews: 'Back to news',
  chatTitle: 'AI Chat',
  chatSubtitle: 'Smart, fast, and in your chosen language.',
  newChat: 'New chat',
  chatPlaceholder: 'Ask anything...',
  send: 'Send',
  schoolTitle: 'School Help',
  schoolSubtitle: 'Organize homework, attach task photos, and ask AI for help.',
  newTask: 'New task',
  subjectLabel: 'Subject',
  dueDateLabel: 'Due date',
  taskTitleLabel: 'Task title',
  addTaskBtn: 'Add Task',
  askAiHelp: 'Ask AI help',
  attachPhoto: 'Task photo',
  studyTips: 'Study tips',
  tasksAndWork: 'Tasks & Homework',
  pending: 'Pending',
  completed: 'Completed',
  total: 'Total',
  settingsTitle: 'Settings',
  settingsSubtitle: 'Customize your language and VIVA+ account.',
  languageLabel: 'Language / Língua',
  languageSavedNote: 'Your language is saved automatically on this device.',
  accountLabel: 'Active account',
  editAccount: 'Manage account',
  aboutTitle: 'About VIVA+',
  aboutDescription: 'The fast, modern all-in-one app bringing offline games, image, music & video creation, translator, voice, sports, news, AI chat, and school help to the world.',
  privacy: 'Privacy',
  terms: 'Terms of use',
  registerTitle: 'Quick Sign-Up',
  registerSubtitle: 'Join in seconds or continue as a guest.',
  fullName: 'Name',
  emailOrPhone: 'Email or Phone',
  password: 'Password',
  createAccountBtn: 'Continue with account',
  continueGuest: 'Continue as guest',
  continueGoogle: 'Sign in with Google',
  googleNotice: 'Google sign-in requires external OAuth setup. Use Email/Phone or continue as guest in one tap.',
  onboardingSkip: 'Enter now',
  navSearch: 'Search',
  navVideos: 'Videos',
  navCommunity: 'Chats',
  searchGlobalPlaceholder: 'Search VIVA+...',
  btnVideos: 'Videos',
  btnVideosSub: 'YouTube, TikTok, Reels & more',
  btnCommunity: 'Chats',
  btnCommunitySub: 'Groups & WhatsApp bridge',
  diffEasy: 'Easy',
  diffMedium: 'Medium',
  diffHard: 'Hard',
  diffExtreme: 'Extreme',
  soundOn: 'Sound on',
  soundOff: 'Sound off',
  tryAgain: 'Try again',
  lives: 'Lives',
  g_runner: 'Metro Dash',
  d_runner: '3-lane endless runner: dodge trains, jump barriers, roll, collect coins & boost!',
  g_acao: 'Urban Action',
  d_acao: 'Run, jump, shoot, and blast drones and enemies at high speed.',
  g_tiro: 'Rapid Fire',
  d_tiro: 'Fast moving targets, shields, bombs, and explosive combos.',
  g_zumbi: 'Zombie Apocalypse',
  d_zumbi: 'Survive relentless waves of fast zombies and bosses in 360°.',
  g_guerra: 'Air & Tank War',
  d_guerra: 'Pilot your jet, dodge missiles, and destroy tanks and bunkers.',
  g_memoria: 'Memory Match',
  d_memoria: 'Find all 8 hidden pairs in fewer moves.',
  g_puzzle: 'Sliding Puzzle 3×3',
  d_puzzle: 'Slide tiles until ordered 1 to 8.',
  g_cobrinha: 'Snake',
  d_cobrinha: 'Eat fruit and grow without hitting walls.',
  g_corrida: 'Turbo Racing',
  d_corrida: 'High speed, curves, nitro boost, drifts, and explosive crashes.',
  g_alvo: 'Target Shoot',
  d_alvo: 'Hit moving targets before they vanish.',
  g_numero: 'Guess the Number',
  d_numero: 'Find the secret number between 1 and 100.',
  g_palavras: 'Word Scramble',
  d_palavras: 'Unscramble the letters to find the word.',
  g_calculo: 'Quick Math',
  d_calculo: 'Solve 12 fast equations for streak bonus.',
  g_xadrez: 'Simple Chess',
  d_xadrez: 'Outplay the opponent on a tactical 6×6 board.',
  g_damas: 'Checkers',
  d_damas: 'Capture opponent pieces and crown kings.',
  g_cartas: 'Card Game 21',
  d_cartas: 'Get closest to 21 without busting.',
  g_futebol: 'Football Pro',
  d_futebol: 'Curved free kicks & penalties past walls and agile keepers.',
  g_luta: 'Arena Combat',
  d_luta: 'Real-time duel with movement, jumps, punches, kicks, block & special.',
  g_blocos: 'Color Blocks',
  d_blocos: 'Match connected color groups to score.',
};

const PARTIAL_OVERRIDES: Partial<Record<LanguageCode, Partial<TranslationDict>>> = {
  fr: {
    navHome: 'Accueil', navGames: 'Jeux', navSports: 'Sport', navChat: 'Chat IA', navSettings: 'Paramètres', navAbout: 'À propos', navSchool: 'École',
    signIn: 'Connexion', guest: 'Invité', back: 'Retour', save: 'Enregistrer', delete: 'Supprimer', play: 'Jouer', finish: 'Terminer', playAgain: 'Rejouer',
    homeTitle: 'Explorez VIVA+', homeSubtitle: 'Jeux hors ligne, création, actualités, études et outils intelligents.',
    highlightsToday: 'À la une', moreTools: 'Plus d’outils', btnGames: 'Jeux', btnImage: 'Créer Image', btnMusic: 'Créer Musique',
    btnSports: 'Sport', btnNews: 'Actualités', btnChat: 'Chat IA', btnSchool: 'Aide Scolaire', btnTranslator: 'Traducteur',
    btnVoice: 'Voix', btnVideo: 'Créer Vidéo', btnStory: 'Créer Histoire', btnLearn: 'Apprendre', btnCalculator: 'Calculatrice',
    btnWeather: 'Météo', btnCalendar: 'Calendrier', btnRadio: 'Radio', btnSettings: 'Paramètres',
    settingsTitle: 'Paramètres', languageLabel: 'Langue / Language', chatPlaceholder: 'Posez une question...', send: 'Envoyer',
    registerTitle: 'Inscription rapide', continueGuest: 'Entrer en invité', continueGoogle: 'Continuer avec Google',
    offlineLabel: 'Hors ligne', time: 'Temps', points: 'Points', best: 'Record',
  },
  es: {
    navHome: 'Inicio', navGames: 'Juegos', navSports: 'Deportes', navChat: 'Chat IA', navSettings: 'Ajustes', navAbout: 'Acerca de', navSchool: 'Escuela',
    signIn: 'Entrar', guest: 'Invitado', back: 'Volver', save: 'Guardar', delete: 'Eliminar', play: 'Jugar', finish: 'Terminar', playAgain: 'Jugar de nuevo',
    homeTitle: 'Explora VIVA+', homeSubtitle: 'Juegos sin internet, creación, noticias, estudio y herramientas inteligentes.',
    highlightsToday: 'Destacados de hoy', moreTools: 'Más herramientas', btnGames: 'Juegos', btnImage: 'Crear Imagen', btnMusic: 'Crear Música',
    btnSports: 'Deportes', btnNews: 'Noticias', btnChat: 'Chat IA', btnSchool: 'Ayuda Escolar', btnTranslator: 'Traductor',
    btnVoice: 'Voz / Hablar', btnVideo: 'Crear Vídeo', btnStory: 'Crear Historia', btnLearn: 'Aprender Idiomas', btnCalculator: 'Calculadora',
    btnWeather: 'Clima Hoy', btnCalendar: 'Calendario', btnRadio: 'Radio y Música', btnSettings: 'Ajustes',
    settingsTitle: 'Ajustes', languageLabel: 'Idioma / Language', chatPlaceholder: 'Pregunta cualquier cosa...', send: 'Enviar',
    registerTitle: 'Registro rápido', continueGuest: 'Entrar como invitado', continueGoogle: 'Entrar con Google',
    offlineLabel: 'Sin internet', time: 'Tiempo', points: 'Puntos', best: 'Récord',
  },
  de: {
    navHome: 'Start', navGames: 'Spiele', navSports: 'Sport', navChat: 'KI-Chat', navSettings: 'Einstellungen', navAbout: 'Über', navSchool: 'Schule',
    signIn: 'Anmelden', guest: 'Gast', back: 'Zurück', play: 'Spielen', finish: 'Beenden', playAgain: 'Nochmal',
    homeTitle: 'Entdecke VIVA+', highlightsToday: 'Heute im Fokus', moreTools: 'Mehr Werkzeuge',
    btnGames: 'Spiele', btnImage: 'Bild erstellen', btnMusic: 'Musik erstellen', btnSports: 'Sport', btnNews: 'Nachrichten', btnChat: 'KI-Chat', btnSchool: 'Schulhilfe',
    btnTranslator: 'Übersetzer', btnVoice: 'Stimme', btnVideo: 'Video', btnStory: 'Geschichte', btnLearn: 'Sprachen', btnCalculator: 'Rechner', btnWeather: 'Wetter', btnCalendar: 'Kalender', btnRadio: 'Radio',
    settingsTitle: 'Einstellungen', languageLabel: 'Sprache / Language', chatPlaceholder: 'Frag etwas...', send: 'Senden',
  },
  it: {
    navHome: 'Home', navGames: 'Giochi', navSports: 'Sport', navChat: 'Chat IA', navSettings: 'Impostazioni', navAbout: 'Info', navSchool: 'Scuola',
    signIn: 'Accedi', guest: 'Ospite', back: 'Indietro', play: 'Gioca', finish: 'Termina', playAgain: 'Rigioca',
    homeTitle: 'Esplora VIVA+', highlightsToday: 'In evidenza oggi', moreTools: 'Altri strumenti',
    btnGames: 'Giochi', btnImage: 'Crea Immagine', btnMusic: 'Crea Musica', btnSports: 'Sport', btnNews: 'Notizie', btnChat: 'Chat IA', btnSchool: 'Aiuto Scuola',
    btnTranslator: 'Traduttore', btnVoice: 'Voce', btnVideo: 'Crea Video', btnStory: 'Crea Storia', btnLearn: 'Impara Lingue', btnCalculator: 'Calcolatrice', btnWeather: 'Meteo', btnCalendar: 'Calendario', btnRadio: 'Radio',
    settingsTitle: 'Impostazioni', languageLabel: 'Lingua / Language', chatPlaceholder: 'Chiedi qualsiasi cosa...', send: 'Invia',
  },
  zh: {
    navHome: '首页', navGames: '游戏', navSports: '体育', navChat: 'AI对话', navSettings: '设置', navAbout: '关于', navSchool: '学习',
    signIn: '登录', guest: '访客', back: '返回', play: '开始', finish: '结束', playAgain: '再玩一次',
    homeTitle: '探索 VIVA+', highlightsToday: '今日热点', moreTools: '更多工具',
    btnGames: '游戏', btnImage: '生成图片', btnMusic: '创作音乐', btnSports: '体育', btnNews: '实时新闻', btnChat: 'AI对话', btnSchool: '学习助手',
    btnTranslator: '翻译', btnVoice: '语音朗读', btnVideo: '生成视频', btnStory: '创作故事', btnLearn: '学习语言', btnCalculator: '计算器', btnWeather: '今日天气', btnCalendar: '日历', btnRadio: '电台',
    settingsTitle: '设置', languageLabel: '语言 / Language', chatPlaceholder: '输入任何问题...', send: '发送',
  },
  ja: {
    navHome: 'ホーム', navGames: 'ゲーム', navSports: 'スポーツ', navChat: 'AIチャット', navSettings: '設定', navAbout: '概要', navSchool: '学習',
    signIn: 'ログイン', guest: 'ゲスト', back: '戻る', play: 'プレイ', finish: '終了', playAgain: 'もう一度',
    homeTitle: 'VIVA+ を探索', highlightsToday: '今日の注目', moreTools: 'その他のツール',
    btnGames: 'ゲーム', btnImage: '画像作成', btnMusic: '音楽作成', btnSports: 'スポーツ', btnNews: '最新ニュース', btnChat: 'AIチャット', btnSchool: '学習サポート',
    btnTranslator: '翻訳', btnVoice: '音声', btnVideo: '動画作成', btnStory: '物語作成', btnLearn: '語学学習', btnCalculator: '電卓', btnWeather: '天気', btnCalendar: 'カレンダー', btnRadio: 'ラジオ',
    settingsTitle: '設定', languageLabel: '言語 / Language', chatPlaceholder: '何でも質問してください...', send: '送信',
  },
  ko: {
    navHome: '홈', navGames: '게임', navSports: '스포츠', navChat: 'AI 채팅', navSettings: '설정', navAbout: '정보', navSchool: '학습',
    signIn: '로그인', guest: '게스트', back: '뒤로', play: '시작', finish: '종료', playAgain: '다시 하기',
    homeTitle: 'VIVA+ 탐색', highlightsToday: '오늘의 주요 소식', moreTools: '더 많은 도구',
    btnGames: '게임', btnImage: '이미지 생성', btnMusic: '음악 만들기', btnSports: '스포츠', btnNews: '실시간 뉴스', btnChat: 'AI 채팅', btnSchool: '학습 도우미',
    btnTranslator: '번역기', btnVoice: '음성', btnVideo: '비디오', btnStory: '스토리', btnLearn: '언어 학습', btnCalculator: '계산기', btnWeather: '오늘 날씨', btnCalendar: '달력', btnRadio: '라디오',
    settingsTitle: '설정', languageLabel: '언어 / Language', chatPlaceholder: '무엇이든 물어보세요...', send: '전송',
  },
  ar: {
    navHome: 'الرئيسية', navGames: 'الألعاب', navSports: 'الرياضة', navChat: 'محادثة ذكية', navSettings: 'الإعدادات', navAbout: 'حول', navSchool: 'المدرسة',
    signIn: 'دخول', guest: 'زائر', back: 'رجوع', play: 'العب', finish: 'إنهاء', playAgain: 'العب مجدداً',
    homeTitle: 'استكشف VIVA+', highlightsToday: 'أبرز الأخبار اليوم', moreTools: 'المزيد من الأدوات',
    btnGames: 'الألعاب', btnImage: 'إنشاء صورة', btnMusic: 'إنشاء موسيقى', btnSports: 'الرياضة', btnNews: 'أخبار عاجلة', btnChat: 'محادثة ذكية', btnSchool: 'مساعدة المدرسة',
    btnTranslator: 'مترجم', btnVoice: 'الصوت', btnVideo: 'إنشاء فيديو', btnStory: 'إنشاء قصة', btnLearn: 'تعلم اللغات', btnCalculator: 'آلة حاسبة', btnWeather: 'الطقس اليوم', btnCalendar: 'التقويم', btnRadio: 'راديو',
    settingsTitle: 'الإعدادات', languageLabel: 'اللغة / Language', chatPlaceholder: 'اسأل أي شيء...', send: 'إرسال',
  },
  ru: {
    navHome: 'Главная', navGames: 'Игры', navSports: 'Спорт', navChat: 'ИИ Чат', navSettings: 'Настройки', navAbout: 'О приложении', navSchool: 'Школа',
    signIn: 'Войти', guest: 'Гость', back: 'Назад', play: 'Играть', finish: 'Завершить', playAgain: 'Ещё раз',
    homeTitle: 'Открой VIVA+', highlightsToday: 'Главное сегодня', moreTools: 'Ещё инструменты',
    btnGames: 'Игры', btnImage: 'Создать фото', btnMusic: 'Создать музыку', btnSports: 'Спорт', btnNews: 'Новости', btnChat: 'ИИ Чат', btnSchool: 'Помощь школе',
    btnTranslator: 'Переводчик', btnVoice: 'Голос', btnVideo: 'Видео', btnStory: 'История', btnLearn: 'Языки', btnCalculator: 'Калькулятор', btnWeather: 'Погода', btnCalendar: 'Календарь', btnRadio: 'Радио',
    settingsTitle: 'Настройки', languageLabel: 'Язык / Language', chatPlaceholder: 'Спросите что угодно...', send: 'Отправить',
  },
  hi: {
    navHome: 'होम', navGames: 'गेम्स', navSports: 'खेल', navChat: 'AI चैट', navSettings: 'सेटिंग्स', navAbout: 'परिचय', navSchool: 'स्कूल',
    signIn: 'साइन इन', guest: 'मेहमान', back: 'वापस', play: 'खेलें', finish: 'समाप्त', playAgain: 'फिर खेलें',
    homeTitle: 'VIVA+ खोजें', highlightsToday: 'आज की मुख्य बातें', moreTools: 'अधिक टूल्स',
    btnGames: 'गेम्स', btnImage: 'इमेज बनाएं', btnMusic: 'म्यूज़िक बनाएं', btnSports: 'खेल', btnNews: 'ताज़ा ख़बरें', btnChat: 'AI चैट', btnSchool: 'स्कूल सहायता',
    btnTranslator: 'अनुवादक', btnVoice: 'आवाज़', btnVideo: 'वीडियो', btnStory: 'कहानी', btnLearn: 'भाषा सीखें', btnCalculator: 'कैलकुलेटर', btnWeather: 'आज का मौसम', btnCalendar: 'कैलेंडर', btnRadio: 'रेडियो',
    settingsTitle: 'सेटिंग्स', languageLabel: 'भाषा / Language', chatPlaceholder: 'कुछ भी पूछें...', send: 'भेजें',
  },
  ln: {
    navHome: 'Ebandeli', navGames: 'Masano', navSports: 'Bale', navChat: 'Lisolo IA', navSettings: 'Bibongisi', navAbout: 'Pona app', navSchool: 'Kelasi',
    signIn: 'Kota', guest: 'Mopaya', back: 'Zonga', play: 'Bɛta', finish: 'Silisa', playAgain: 'Bɛta lisusu',
    homeTitle: 'Tala VIVA+', highlightsToday: 'Makambo ya lelo', moreTools: 'Bisaleli mosusu',
    btnGames: 'Masano', btnImage: 'Sala Elilingi', btnMusic: 'Sala Miziki', btnSports: 'Bale', btnNews: 'Sango ya Lelo', btnChat: 'Lisolo IA', btnSchool: 'Lisungi ya Kelasi',
    btnTranslator: 'Mobongoli', btnVoice: 'Mongongo', btnVideo: 'Sala Video', btnStory: 'Sala Lisolo', btnLearn: 'Yekola Nkótá', btnCalculator: 'Kalke', btnWeather: 'Tango ya lelo', btnCalendar: 'Manaka', btnRadio: 'Radio',
    settingsTitle: 'Bibongisi', languageLabel: 'Lokóta / Language', chatPlaceholder: 'Tuna nyonso...', send: 'Tinda',
  },
  kg: {
    navHome: 'Lubantiku', navGames: 'Nsaka', navSports: 'Desporto', navChat: 'Nsamu IA', navSettings: 'Nsongi', navAbout: 'Diambu ya app', navSchool: 'Kalasi',
    signIn: 'Kota', guest: 'Nzenza', back: 'Vutuka', play: 'Saka', finish: 'Manisa',
    homeTitle: 'Tala VIVA+', highlightsToday: 'Mambu ya lumbu', moreTools: 'Bisadilu yankaka',
    btnGames: 'Nsaka', btnImage: 'Vanga Foto', btnMusic: 'Vanga Miziki', btnChat: 'Nsamu IA', btnSchool: 'Lusadisu Kalasi',
  },
  umb: {
    navHome: 'Efetiko', navGames: 'Oku-nyaka', navSports: 'Desporto', navChat: 'Esapulo IA', navSettings: 'Ovipako', navAbout: 'Kokolomoko', navSchool: 'Osikola',
    signIn: 'Iñila', guest: 'Ukundi', back: 'Tiuka', play: 'Nyaka', finish: 'Mala',
    homeTitle: 'Tala VIVA+', highlightsToday: 'Olondaka viovulo', moreTools: 'Ovikuata vikuavo',
    btnGames: 'Oku-nyaka', btnImage: 'Tunga Eluvilo', btnMusic: 'Tunga Ocisungo', btnChat: 'Esapulo IA', btnSchool: 'Ekuatiso Osikola',
  },
  kmb: {
    navHome: 'Kimateko', navGames: 'Kukina', navSports: 'Desporto', navChat: 'Kuzwela IA', navSettings: 'Kiyudika', navAbout: 'Kya app', navSchool: 'Xikola',
    signIn: 'Bokona', guest: 'Mugenyi', back: 'Vutuka', play: 'Kina', finish: 'Zuka',
    homeTitle: 'Tala VIVA+', highlightsToday: 'Milonga ya lelu', moreTools: 'Ikuata yamukua',
    btnGames: 'Kukina', btnImage: 'Banga Foto', btnMusic: 'Banga Muzika', btnChat: 'Kuzwela IA', btnSchool: 'Kukwatesa Xikola',
  },
  sw: {
    navHome: 'Mwanzo', navGames: 'Michezo', navSports: 'Michezo ya Klabu', navChat: 'Mazungumzo AI', navSettings: 'Mipangilio', navAbout: 'Kuhusu', navSchool: 'Shule',
    signIn: 'Ingia', guest: 'Mgeni', back: 'Rudi', play: 'Cheza', finish: 'Maliza', playAgain: 'Cheza tena',
    homeTitle: 'Gundua VIVA+', highlightsToday: 'Habari Kuu Leo', moreTools: 'Zana zaidi',
    btnGames: 'Michezo', btnImage: 'Unda Picha', btnMusic: 'Unda Muziki', btnSports: 'Michezo', btnNews: 'Habari', btnChat: 'AI Chat', btnSchool: 'Msaada wa Shule',
    btnTranslator: 'Mtafsiri', btnVoice: 'Sauti', btnWeather: 'Hali ya Hewa', btnCalendar: 'Kalenda',
    settingsTitle: 'Mipangilio', languageLabel: 'Lugha / Language',
  },
  nl: {
    navHome: 'Home', navGames: 'Spellen', navSports: 'Sport', navChat: 'AI Chat', navSettings: 'Instellingen', navAbout: 'Over', navSchool: 'School',
    homeTitle: 'Ontdek VIVA+', highlightsToday: 'Hoogtepunten vandaag', btnGames: 'Spellen', btnImage: 'Afbeelding maken', btnMusic: 'Muziek maken', settingsTitle: 'Instellingen',
  },
  tr: {
    navHome: 'Ana Sayfa', navGames: 'Oyunlar', navSports: 'Spor', navChat: 'YZ Sohbet', navSettings: 'Ayarlar', navAbout: 'Hakkında', navSchool: 'Okul',
    homeTitle: "VIVA+'ı Keşfet", highlightsToday: 'Günün Öne Çıkanları', btnGames: 'Oyunlar', btnImage: 'Görsel Oluştur', btnMusic: 'Müzik Oluştur', settingsTitle: 'Ayarlar',
  },
  pl: {
    navHome: 'Start', navGames: 'Gry', navSports: 'Sport', navChat: 'Czat AI', navSettings: 'Ustawienia', navAbout: 'O aplikacji', navSchool: 'Szkoła',
    homeTitle: 'Odkryj VIVA+', highlightsToday: 'Najważniejsze dziś', btnGames: 'Gry', btnImage: 'Utwórz obraz', btnMusic: 'Utwórz muzykę', settingsTitle: 'Ustawienia',
  },
};

export function getTranslations(code: LanguageCode): TranslationDict {
  if (code === 'pt') return PT;
  if (code === 'en') return EN;
  const override = PARTIAL_OVERRIDES[code];
  const base = ['ln', 'kg', 'umb', 'kmb'].includes(code) ? PT : EN;
  if (!override) return base;
  return { ...base, ...override };
}
