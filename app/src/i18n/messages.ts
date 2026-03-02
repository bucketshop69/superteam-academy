export type Locale = "en" | "pt-BR" | "es";

type LearningPathMessage = {
  name: string;
  level: string;
  duration: string;
  xp: string;
};

type HowItWorksMessage = {
  title: string;
  description: string;
};

type FeaturedCourseMessage = {
  title: string;
  lessons: string;
  difficulty: string;
  xp: string;
};

type MetricMessage = {
  label: string;
  value: string;
};

type Phase2Messages = {
  courses: {
    title: string;
    description: string;
    searchPlaceholder: string;
    allLevels: string;
    allTracks: string;
    sortRelevance: string;
    sortHighestXp: string;
    sortShortestDuration: string;
    emptyState: string;
    resetFilters: string;
    loadError: string;
  };
  courseCard: {
    duration: string;
    xp: string;
    certificate: string;
    yes: string;
    no: string;
    progress: string;
    openCourse: string;
    continue: string;
  };
  courseDetail: {
    title: string;
    loadError: string;
    notFound: string;
    duration: string;
    lessons: string;
    xpReward: string;
    instructor: string;
    progress: string;
    enrolled: string;
    enroll: string;
    startFirstLesson: string;
    modules: string;
    completed: string;
    openLesson: string;
    minuteLabel: string;
  };
  lesson: {
    title: string;
    loadError: string;
    notFound: string;
    lessonMeta: string;
    notEnrolled: string;
    enrollToContinue: string;
    contentTitle: string;
    hintsTitle: string;
    workspaceTitle: string;
    workspaceDescription: string;
    runTests: string;
    runningTests: string;
    markComplete: string;
    completed: string;
    resetCode: string;
    runIdle: string;
    runInProgress: string;
    noValidator: string;
    runPass: string;
    runFailPrefix: string;
    testCases: string;
    output: string;
    previousLesson: string;
    nextLesson: string;
    backToCourse: string;
    lockedByTests: string;
  };
  dashboard: {
    title: string;
    description: string;
    loadError: string;
    totalXp: string;
    currentLevel: string;
    currentStreak: string;
    progressToLevel: string;
    myCourses: string;
    emptyState: string;
    browseCourses: string;
    lessonsCompleted: string;
    viewCourse: string;
    continue: string;
  };
  profile: {
    title: string;
    subtitle: string;
    joined: string;
    visibility: string;
    achievements: string;
    credentials: string;
    completedCourses: string;
    noCompletions: string;
  };
  settings: {
    title: string;
    subtitle: string;
    save: string;
    saved: string;
    profileSection: string;
    preferencesSection: string;
    notificationsSection: string;
    visibilitySection: string;
  };
};

type Messages = {
  header: {
    brand: string;
    nav: {
      courses: string;
      dashboard: string;
      leaderboard: string;
      profile: string;
      settings: string;
    };
    connectWallet: string;
    connectingWallet: string;
    disconnectWallet: string;
    languageLabel: string;
    openMenu: string;
    closeMenu: string;
  };
  sidebar: {
    myDashboard: string;
    myCourses: string;
    leaderboard: string;
    achievements: string;
    settings: string;
    currentStreak: string;
    streakUnit: string;
  };
  footer: {
    brand: string;
    tagline: string;
  };
  common: {
    backToLanding: string;
    goToCourses: string;
  };
  landing: {
    badge: string;
    title: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    tracks: string;
    learners: string;
    xpDistributed: string;
    tracksValue: string;
    learnersValue: string;
    xpDistributedValue: string;
    learningPathsTitle: string;
    learningPathsDescription: string;
    learningPaths: LearningPathMessage[];
    howItWorksTitle: string;
    howItWorksStepLabel: string;
    howItWorks: HowItWorksMessage[];
    featuredCoursesTitle: string;
    featuredCourses: FeaturedCourseMessage[];
    gamificationTitle: string;
    gamificationDescription: string;
    gamificationStats: MetricMessage[];
    credentialTitle: string;
    credentialDescription: string;
    credentialPoints: string[];
    finalCtaTitle: string;
    finalCtaDescription: string;
    finalCtaButton: string;
  };
  phase2: Phase2Messages;
};

export const DEFAULT_LOCALE: Locale = "en";

const PHASE2_MESSAGES: Record<Locale, Phase2Messages> = {
  en: {
    courses: {
      title: "Course Catalog",
      description: "Search and filter courses by track, level, duration, and XP rewards.",
      searchPlaceholder: "Search by title, track, or keyword",
      allLevels: "All levels",
      allTracks: "All tracks",
      sortRelevance: "Sort: Relevance",
      sortHighestXp: "Sort: Highest XP",
      sortShortestDuration: "Sort: Shortest Duration",
      emptyState: "No courses match your current filters.",
      resetFilters: "Reset filters",
      loadError: "Failed to load course catalog.",
    },
    courseCard: {
      duration: "Duration",
      xp: "XP",
      certificate: "Certificate",
      yes: "Yes",
      no: "No",
      progress: "Progress",
      openCourse: "Open Course",
      continue: "Continue",
    },
    courseDetail: {
      title: "Course Detail",
      loadError: "Failed to load course detail.",
      notFound: "Course not found.",
      duration: "Duration",
      lessons: "Lessons",
      xpReward: "XP Reward",
      instructor: "Instructor",
      progress: "Progress",
      enrolled: "Enrolled",
      enroll: "Enroll in Course",
      startFirstLesson: "Start First Lesson",
      modules: "Modules",
      completed: "Completed",
      openLesson: "Open",
      minuteLabel: "min",
    },
    lesson: {
      title: "Lesson View",
      loadError: "Failed to load lesson.",
      notFound: "Lesson not found.",
      lessonMeta: "lesson",
      notEnrolled: "You are not enrolled in this course yet. Enroll to track progress and XP.",
      enrollToContinue: "Enroll to Continue",
      contentTitle: "Lesson Content",
      hintsTitle: "Hints",
      workspaceTitle: "Challenge Workspace",
      workspaceDescription: "Edit the starter code and run tests to validate your answer.",
      runTests: "Run Tests",
      runningTests: "Running...",
      markComplete: "Mark Complete",
      completed: "Completed",
      resetCode: "Reset Code",
      runIdle: "Run tests to validate your solution.",
      runInProgress: "Running test suite...",
      noValidator: "No strict validator configured. Looks good.",
      runPass: "All test cases passed. You can mark this lesson as complete.",
      runFailPrefix: "Test failed:",
      testCases: "Test Cases",
      output: "Output",
      previousLesson: "Previous Lesson",
      nextLesson: "Next Lesson",
      backToCourse: "Back to Course",
      lockedByTests: "Pass tests before marking this challenge complete.",
    },
    dashboard: {
      title: "Dashboard",
      description: "Track XP, level progression, and continue your enrolled courses.",
      loadError: "Failed to load dashboard.",
      totalXp: "Total XP",
      currentLevel: "Current Level",
      currentStreak: "Current Streak",
      progressToLevel: "Progress to Level",
      myCourses: "My Courses",
      emptyState: "You are not enrolled in any course yet.",
      browseCourses: "Browse Courses",
      lessonsCompleted: "lessons completed",
      viewCourse: "View Course",
      continue: "Continue",
    },
    profile: {
      title: "My Profile",
      subtitle: "Track your progress, credentials, and achievements.",
      joined: "Joined",
      visibility: "Visibility",
      achievements: "Achievements",
      credentials: "Credentials",
      completedCourses: "Completed Courses",
      noCompletions: "No completed courses yet. Keep learning to unlock credentials.",
    },
    settings: {
      title: "Settings",
      subtitle: "Manage profile information, preferences, and notifications.",
      save: "Save Settings",
      saved: "Settings saved",
      profileSection: "Profile",
      preferencesSection: "Preferences",
      notificationsSection: "Notifications",
      visibilitySection: "Privacy",
    },
  },
  "pt-BR": {
    courses: {
      title: "Catálogo de Cursos",
      description: "Busque e filtre cursos por trilha, nível, duração e recompensas de XP.",
      searchPlaceholder: "Buscar por título, trilha ou palavra-chave",
      allLevels: "Todos os níveis",
      allTracks: "Todas as trilhas",
      sortRelevance: "Ordenar: Relevância",
      sortHighestXp: "Ordenar: Maior XP",
      sortShortestDuration: "Ordenar: Menor duração",
      emptyState: "Nenhum curso corresponde aos filtros atuais.",
      resetFilters: "Limpar filtros",
      loadError: "Falha ao carregar catálogo de cursos.",
    },
    courseCard: {
      duration: "Duração",
      xp: "XP",
      certificate: "Certificado",
      yes: "Sim",
      no: "Não",
      progress: "Progresso",
      openCourse: "Abrir curso",
      continue: "Continuar",
    },
    courseDetail: {
      title: "Detalhe do Curso",
      loadError: "Falha ao carregar detalhes do curso.",
      notFound: "Curso não encontrado.",
      duration: "Duração",
      lessons: "Aulas",
      xpReward: "Recompensa XP",
      instructor: "Instrutor",
      progress: "Progresso",
      enrolled: "Inscrito",
      enroll: "Inscrever no curso",
      startFirstLesson: "Começar primeira aula",
      modules: "Módulos",
      completed: "Concluído",
      openLesson: "Abrir",
      minuteLabel: "min",
    },
    lesson: {
      title: "Visualização da Aula",
      loadError: "Falha ao carregar aula.",
      notFound: "Aula não encontrada.",
      lessonMeta: "aula",
      notEnrolled: "Você ainda não está inscrito neste curso. Inscreva-se para acompanhar progresso e XP.",
      enrollToContinue: "Inscrever para continuar",
      contentTitle: "Conteúdo da Aula",
      hintsTitle: "Dicas",
      workspaceTitle: "Workspace do Desafio",
      workspaceDescription: "Edite o código inicial e rode testes para validar sua resposta.",
      runTests: "Rodar testes",
      runningTests: "Executando...",
      markComplete: "Marcar como concluída",
      completed: "Concluída",
      resetCode: "Resetar código",
      runIdle: "Rode os testes para validar sua solução.",
      runInProgress: "Executando suíte de testes...",
      noValidator: "Sem validador estrito configurado. Parece correto.",
      runPass: "Todos os testes passaram. Você pode marcar esta aula como concluída.",
      runFailPrefix: "Teste falhou:",
      testCases: "Casos de teste",
      output: "Saída",
      previousLesson: "Aula anterior",
      nextLesson: "Próxima aula",
      backToCourse: "Voltar ao curso",
      lockedByTests: "Passe nos testes antes de concluir este desafio.",
    },
    dashboard: {
      title: "Painel",
      description: "Acompanhe XP, evolução de nível e continue seus cursos inscritos.",
      loadError: "Falha ao carregar painel.",
      totalXp: "XP total",
      currentLevel: "Nível atual",
      currentStreak: "Sequência atual",
      progressToLevel: "Progresso para nível",
      myCourses: "Meus cursos",
      emptyState: "Você ainda não está inscrito em nenhum curso.",
      browseCourses: "Explorar cursos",
      lessonsCompleted: "aulas concluídas",
      viewCourse: "Ver curso",
      continue: "Continuar",
    },
    profile: {
      title: "Meu Perfil",
      subtitle: "Acompanhe seu progresso, credenciais e conquistas.",
      joined: "Entrou em",
      visibility: "Visibilidade",
      achievements: "Conquistas",
      credentials: "Credenciais",
      completedCourses: "Cursos concluídos",
      noCompletions: "Nenhum curso concluído ainda. Continue aprendendo para desbloquear credenciais.",
    },
    settings: {
      title: "Configurações",
      subtitle: "Gerencie perfil, preferências e notificações.",
      save: "Salvar configurações",
      saved: "Configurações salvas",
      profileSection: "Perfil",
      preferencesSection: "Preferências",
      notificationsSection: "Notificações",
      visibilitySection: "Privacidade",
    },
  },
  es: {
    courses: {
      title: "Catálogo de Cursos",
      description: "Busca y filtra cursos por ruta, nivel, duración y recompensas XP.",
      searchPlaceholder: "Buscar por título, ruta o palabra clave",
      allLevels: "Todos los niveles",
      allTracks: "Todas las rutas",
      sortRelevance: "Ordenar: Relevancia",
      sortHighestXp: "Ordenar: Mayor XP",
      sortShortestDuration: "Ordenar: Menor duración",
      emptyState: "Ningún curso coincide con tus filtros actuales.",
      resetFilters: "Limpiar filtros",
      loadError: "Error al cargar el catálogo.",
    },
    courseCard: {
      duration: "Duración",
      xp: "XP",
      certificate: "Certificado",
      yes: "Sí",
      no: "No",
      progress: "Progreso",
      openCourse: "Abrir curso",
      continue: "Continuar",
    },
    courseDetail: {
      title: "Detalle del Curso",
      loadError: "Error al cargar detalle del curso.",
      notFound: "Curso no encontrado.",
      duration: "Duración",
      lessons: "Lecciones",
      xpReward: "Recompensa XP",
      instructor: "Instructor",
      progress: "Progreso",
      enrolled: "Inscrito",
      enroll: "Inscribirme al curso",
      startFirstLesson: "Comenzar primera lección",
      modules: "Módulos",
      completed: "Completado",
      openLesson: "Abrir",
      minuteLabel: "min",
    },
    lesson: {
      title: "Vista de Lección",
      loadError: "Error al cargar lección.",
      notFound: "Lección no encontrada.",
      lessonMeta: "lección",
      notEnrolled: "Aún no estás inscrito en este curso. Inscríbete para guardar progreso y XP.",
      enrollToContinue: "Inscribirme para continuar",
      contentTitle: "Contenido de la Lección",
      hintsTitle: "Pistas",
      workspaceTitle: "Workspace del Desafío",
      workspaceDescription: "Edita el código inicial y ejecuta pruebas para validar tu respuesta.",
      runTests: "Ejecutar pruebas",
      runningTests: "Ejecutando...",
      markComplete: "Marcar completada",
      completed: "Completada",
      resetCode: "Reiniciar código",
      runIdle: "Ejecuta pruebas para validar tu solución.",
      runInProgress: "Ejecutando suite de pruebas...",
      noValidator: "No hay validador estricto configurado. Parece correcto.",
      runPass: "Todas las pruebas pasaron. Ya puedes marcar esta lección como completada.",
      runFailPrefix: "Prueba fallida:",
      testCases: "Casos de prueba",
      output: "Salida",
      previousLesson: "Lección anterior",
      nextLesson: "Siguiente lección",
      backToCourse: "Volver al curso",
      lockedByTests: "Aprueba las pruebas antes de completar este desafío.",
    },
    dashboard: {
      title: "Panel",
      description: "Sigue XP, progreso de nivel y continúa tus cursos inscritos.",
      loadError: "Error al cargar el panel.",
      totalXp: "XP total",
      currentLevel: "Nivel actual",
      currentStreak: "Racha actual",
      progressToLevel: "Progreso al nivel",
      myCourses: "Mis cursos",
      emptyState: "Aún no estás inscrito en ningún curso.",
      browseCourses: "Explorar cursos",
      lessonsCompleted: "lecciones completadas",
      viewCourse: "Ver curso",
      continue: "Continuar",
    },
    profile: {
      title: "Mi Perfil",
      subtitle: "Sigue tu progreso, credenciales y logros.",
      joined: "Se unió en",
      visibility: "Visibilidad",
      achievements: "Logros",
      credentials: "Credenciales",
      completedCourses: "Cursos completados",
      noCompletions: "Aún no hay cursos completados. Sigue aprendiendo para desbloquear credenciales.",
    },
    settings: {
      title: "Configuración",
      subtitle: "Administra perfil, preferencias y notificaciones.",
      save: "Guardar configuración",
      saved: "Configuración guardada",
      profileSection: "Perfil",
      preferencesSection: "Preferencias",
      notificationsSection: "Notificaciones",
      visibilitySection: "Privacidad",
    },
  },
};

export const MESSAGES: Record<Locale, Messages> = {
  en: {
    header: {
      brand: "Superteam Academy",
      nav: {
        courses: "Courses",
        dashboard: "Dashboard",
        leaderboard: "Leaderboard",
        profile: "Profile",
        settings: "Settings",
      },
      connectWallet: "Connect Wallet",
      connectingWallet: "Connecting...",
      disconnectWallet: "Disconnect",
      languageLabel: "Language",
      openMenu: "Open menu",
      closeMenu: "Close menu",
    },
    sidebar: {
      myDashboard: "My Dashboard",
      myCourses: "My Courses",
      leaderboard: "Leaderboard",
      achievements: "Achievements",
      settings: "Settings",
      currentStreak: "Current streak",
      streakUnit: "days",
    },
    footer: {
      brand: "Superteam Academy",
      tagline: "Built for Solana-native developers",
    },
    common: {
      backToLanding: "Back to Landing",
      goToCourses: "Go to Courses",
    },
    landing: {
      badge: "Build. Learn. Earn.",
      title:
        "The Solana learning platform where your progress becomes an on-chain credential.",
      description:
        "Move from fundamentals to production-ready dApps with project-based lessons, challenge-driven learning, and a gamified developer journey.",
      primaryCta: "Start Learning",
      secondaryCta: "Explore Courses",
      tracks: "Tracks",
      learners: "Learners",
      xpDistributed: "XP Distributed",
      tracksValue: "5 active",
      learnersValue: "500+",
      xpDistributedValue: "1.2M",
      learningPathsTitle: "Learning Paths",
      learningPathsDescription:
        "Pick a path based on your current level and ship your first Solana product faster.",
      learningPaths: [
        {
          name: "Solana Fundamentals",
          level: "Beginner",
          duration: "4 weeks",
          xp: "1,800 XP",
        },
        {
          name: "Anchor Builder",
          level: "Intermediate",
          duration: "6 weeks",
          xp: "2,600 XP",
        },
        {
          name: "DeFi Engineering",
          level: "Advanced",
          duration: "8 weeks",
          xp: "3,200 XP",
        },
      ],
      howItWorksTitle: "How It Works",
      howItWorksStepLabel: "Step",
      howItWorks: [
        {
          title: "Enroll",
          description: "Connect wallet and enroll in your selected learning path.",
        },
        {
          title: "Complete Lessons",
          description: "Work through modules and interactive coding challenges.",
        },
        {
          title: "Earn XP",
          description: "Gain soulbound XP as you complete lessons and milestones.",
        },
        {
          title: "Claim Credential",
          description: "Receive an on-chain credential NFT that upgrades as you progress.",
        },
      ],
      featuredCoursesTitle: "Featured Courses",
      featuredCourses: [
        {
          title: "Build a Solana Wallet Dashboard",
          lessons: "12 lessons",
          difficulty: "Intermediate",
          xp: "900 XP",
        },
        {
          title: "Anchor Program Security Basics",
          lessons: "10 lessons",
          difficulty: "Advanced",
          xp: "1,100 XP",
        },
        {
          title: "Token-2022 in Practice",
          lessons: "8 lessons",
          difficulty: "Intermediate",
          xp: "780 XP",
        },
      ],
      gamificationTitle: "Gamification That Keeps You Shipping",
      gamificationDescription:
        "Track levels, maintain streaks, unlock badges, and stay consistent with measurable daily progress.",
      gamificationStats: [
        { label: "Current Level", value: "Level 6" },
        { label: "Current Streak", value: "7 days" },
        { label: "Badges Unlocked", value: "14" },
      ],
      credentialTitle: "On-Chain Credential Proof",
      credentialDescription:
        "Every completed track upgrades your credential NFT. Verifiable, portable, and wallet-visible.",
      credentialPoints: [
        "Metaplex Core credential NFTs",
        "Explorer verification links",
        "Track + XP attributes upgraded in place",
      ],
      finalCtaTitle: "Ready to become a production Solana builder?",
      finalCtaDescription:
        "Start your first track today and turn every completed lesson into verifiable progress.",
      finalCtaButton: "Launch My Learning Path",
    },
    phase2: PHASE2_MESSAGES.en,
  },
  "pt-BR": {
    header: {
      brand: "Superteam Academy",
      nav: {
        courses: "Cursos",
        dashboard: "Painel",
        leaderboard: "Ranking",
        profile: "Perfil",
        settings: "Configurações",
      },
      connectWallet: "Conectar carteira",
      connectingWallet: "Conectando...",
      disconnectWallet: "Desconectar",
      languageLabel: "Idioma",
      openMenu: "Abrir menu",
      closeMenu: "Fechar menu",
    },
    sidebar: {
      myDashboard: "Meu painel",
      myCourses: "Meus cursos",
      leaderboard: "Ranking",
      achievements: "Conquistas",
      settings: "Configurações",
      currentStreak: "Sequência atual",
      streakUnit: "dias",
    },
    footer: {
      brand: "Superteam Academy",
      tagline: "Feito para desenvolvedores nativos de Solana",
    },
    common: {
      backToLanding: "Voltar para início",
      goToCourses: "Ir para cursos",
    },
    landing: {
      badge: "Construa. Aprenda. Ganhe.",
      title:
        "A plataforma de aprendizado Solana onde seu progresso vira credencial on-chain.",
      description:
        "Evolua dos fundamentos para dApps prontos para produção com cursos baseados em projetos, desafios interativos e progressão gamificada.",
      primaryCta: "Começar agora",
      secondaryCta: "Explorar cursos",
      tracks: "Trilhas",
      learners: "Alunos",
      xpDistributed: "XP distribuído",
      tracksValue: "5 ativas",
      learnersValue: "500+",
      xpDistributedValue: "1,2M",
      learningPathsTitle: "Trilhas de Aprendizado",
      learningPathsDescription:
        "Escolha uma trilha pelo seu nível atual e acelere sua entrega do primeiro produto em Solana.",
      learningPaths: [
        {
          name: "Fundamentos de Solana",
          level: "Iniciante",
          duration: "4 semanas",
          xp: "1.800 XP",
        },
        {
          name: "Builder com Anchor",
          level: "Intermediário",
          duration: "6 semanas",
          xp: "2.600 XP",
        },
        {
          name: "Engenharia DeFi",
          level: "Avançado",
          duration: "8 semanas",
          xp: "3.200 XP",
        },
      ],
      howItWorksTitle: "Como Funciona",
      howItWorksStepLabel: "Etapa",
      howItWorks: [
        {
          title: "Inscreva-se",
          description: "Conecte sua carteira e entre na trilha escolhida.",
        },
        {
          title: "Conclua as aulas",
          description: "Avance por módulos e desafios de código interativos.",
        },
        {
          title: "Ganhe XP",
          description: "Receba XP soulbound ao concluir aulas e marcos.",
        },
        {
          title: "Receba credencial",
          description: "Ganhe um NFT de credencial que evolui com seu progresso.",
        },
      ],
      featuredCoursesTitle: "Cursos em Destaque",
      featuredCourses: [
        {
          title: "Painel de Carteira em Solana",
          lessons: "12 aulas",
          difficulty: "Intermediário",
          xp: "900 XP",
        },
        {
          title: "Segurança de Programas Anchor",
          lessons: "10 aulas",
          difficulty: "Avançado",
          xp: "1.100 XP",
        },
        {
          title: "Token-2022 na Prática",
          lessons: "8 aulas",
          difficulty: "Intermediário",
          xp: "780 XP",
        },
      ],
      gamificationTitle: "Gamificação para manter ritmo de entrega",
      gamificationDescription:
        "Acompanhe níveis, mantenha sequências, desbloqueie badges e evolua com metas diárias claras.",
      gamificationStats: [
        { label: "Nível atual", value: "Nível 6" },
        { label: "Sequência atual", value: "7 dias" },
        { label: "Badges desbloqueadas", value: "14" },
      ],
      credentialTitle: "Prova de credencial on-chain",
      credentialDescription:
        "Cada trilha concluída evolui seu NFT de credencial. Verificável, portátil e visível na carteira.",
      credentialPoints: [
        "Credenciais em NFT Metaplex Core",
        "Links de verificação no Explorer",
        "Atributos de trilha + XP atualizados no mesmo NFT",
      ],
      finalCtaTitle: "Pronto para virar builder Solana em produção?",
      finalCtaDescription:
        "Comece sua primeira trilha hoje e transforme cada aula concluída em progresso verificável.",
      finalCtaButton: "Iniciar minha trilha",
    },
    phase2: PHASE2_MESSAGES["pt-BR"],
  },
  es: {
    header: {
      brand: "Superteam Academy",
      nav: {
        courses: "Cursos",
        dashboard: "Panel",
        leaderboard: "Clasificación",
        profile: "Perfil",
        settings: "Configuración",
      },
      connectWallet: "Conectar billetera",
      connectingWallet: "Conectando...",
      disconnectWallet: "Desconectar",
      languageLabel: "Idioma",
      openMenu: "Abrir menú",
      closeMenu: "Cerrar menú",
    },
    sidebar: {
      myDashboard: "Mi panel",
      myCourses: "Mis cursos",
      leaderboard: "Clasificación",
      achievements: "Logros",
      settings: "Configuración",
      currentStreak: "Racha actual",
      streakUnit: "días",
    },
    footer: {
      brand: "Superteam Academy",
      tagline: "Creado para desarrolladores nativos de Solana",
    },
    common: {
      backToLanding: "Volver al inicio",
      goToCourses: "Ir a cursos",
    },
    landing: {
      badge: "Construye. Aprende. Gana.",
      title:
        "La plataforma de aprendizaje Solana donde tu progreso se convierte en credencial on-chain.",
      description:
        "Avanza desde fundamentos hasta dApps listas para producción con cursos basados en proyectos, desafíos interactivos y progreso gamificado.",
      primaryCta: "Comenzar ahora",
      secondaryCta: "Explorar cursos",
      tracks: "Rutas",
      learners: "Estudiantes",
      xpDistributed: "XP distribuido",
      tracksValue: "5 activas",
      learnersValue: "500+",
      xpDistributedValue: "1.2M",
      learningPathsTitle: "Rutas de Aprendizaje",
      learningPathsDescription:
        "Elige una ruta según tu nivel actual y acelera la entrega de tu primer producto en Solana.",
      learningPaths: [
        {
          name: "Fundamentos de Solana",
          level: "Principiante",
          duration: "4 semanas",
          xp: "1,800 XP",
        },
        {
          name: "Builder con Anchor",
          level: "Intermedio",
          duration: "6 semanas",
          xp: "2,600 XP",
        },
        {
          name: "Ingeniería DeFi",
          level: "Avanzado",
          duration: "8 semanas",
          xp: "3,200 XP",
        },
      ],
      howItWorksTitle: "Cómo Funciona",
      howItWorksStepLabel: "Paso",
      howItWorks: [
        {
          title: "Inscríbete",
          description: "Conecta tu billetera y únete a la ruta elegida.",
        },
        {
          title: "Completa lecciones",
          description: "Avanza por módulos y desafíos de código interactivos.",
        },
        {
          title: "Gana XP",
          description: "Obtén XP soulbound al completar lecciones y hitos.",
        },
        {
          title: "Obtén credencial",
          description:
            "Recibe un NFT de credencial que se actualiza a medida que progresas.",
        },
      ],
      featuredCoursesTitle: "Cursos Destacados",
      featuredCourses: [
        {
          title: "Panel de Wallet en Solana",
          lessons: "12 lecciones",
          difficulty: "Intermedio",
          xp: "900 XP",
        },
        {
          title: "Seguridad en Programas Anchor",
          lessons: "10 lecciones",
          difficulty: "Avanzado",
          xp: "1,100 XP",
        },
        {
          title: "Token-2022 en Práctica",
          lessons: "8 lecciones",
          difficulty: "Intermedio",
          xp: "780 XP",
        },
      ],
      gamificationTitle: "Gamificación para mantener ritmo de entrega",
      gamificationDescription:
        "Sigue niveles, mantén rachas, desbloquea insignias y progresa con objetivos diarios claros.",
      gamificationStats: [
        { label: "Nivel actual", value: "Nivel 6" },
        { label: "Racha actual", value: "7 días" },
        { label: "Insignias desbloqueadas", value: "14" },
      ],
      credentialTitle: "Prueba de credenciales on-chain",
      credentialDescription:
        "Cada ruta completada mejora tu NFT de credencial. Verificable, portable y visible en tu wallet.",
      credentialPoints: [
        "Credenciales NFT en Metaplex Core",
        "Enlaces de verificación en Explorer",
        "Atributos de ruta + XP actualizados en el mismo NFT",
      ],
      finalCtaTitle: "¿Listo para ser un builder de Solana en producción?",
      finalCtaDescription:
        "Empieza hoy tu primera ruta y convierte cada lección completada en progreso verificable.",
      finalCtaButton: "Iniciar mi ruta",
    },
    phase2: PHASE2_MESSAGES.es,
  },
};
