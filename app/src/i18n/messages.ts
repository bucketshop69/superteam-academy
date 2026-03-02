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
    streakDays: string;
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
};

export const DEFAULT_LOCALE: Locale = "en";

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
      streakDays: "7 days",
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
      streakDays: "7 dias",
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
      streakDays: "7 días",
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
  },
};
