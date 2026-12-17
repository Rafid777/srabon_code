/**
 * ============================================================================
 * ACS Course Catalog — Default Courses & Static Data
 * ============================================================================
 * Edit or add courses and class videos directly in `defaultCourses` below.
 * Any courses or videos you add via the "+ Add Course / Video" UI modal are
 * saved in browser localStorage and merged with this array automatically.
 *
 * Course schema:
 * {
 *   id: string,           // Unique course slug/id (e.g. "hsc28-physics-cycle1")
 *   title: string,        // Full course title
 *   batch: string,        // e.g. "HSC 28", "HSC 27", "SSC 27", "Admission 26"
 *   exam: string,         // "HSC" | "SSC" | "Others"
 *   subject: string,      // e.g. "Physics", "Chemistry", "Higher Math", "Biology", "ICT", "English"
 *   teacher: string,      // Faculty / Instructor name
 *   enrolled: number,     // Student enrollment count
 *   featuredOrder: number,// Lower number = higher in "Recommended" sort
 *   createdAt: string,    // ISO date string (YYYY-MM-DD) for "Newest" sort
 *   theme: string,        // Visual banner theme: "emerald" | "indigo" | "amber" | "rose" | "teal" | "slate"
 *   code: string,         // Short badge text displayed on banner (e.g. "PHY-01")
 *   description: string,  // Brief summary shown in classroom view
 *   videos: [
 *     {
 *       id: string,       // Unique video id across the app (used for completion tracking)
 *       title: string,    // Class / Lecture title
 *       url: string,      // Standard YouTube watch, youtu.be share, shorts, or embed URL
 *       duration: string  // Duration label, e.g. "42:15"
 *     }
 *   ]
 * }
 */

const defaultCourses = [
  {
    id: "hsc28-physics-academic",
    title: "HSC 28 Physics — Academic & Vector Foundation (Cycle 1)",
    batch: "HSC 28",
    exam: "HSC",
    subject: "Physics",
    teacher: "Apar Chinmoy & Mashrur Hossain",
    enrolled: 14820,
    featuredOrder: 1,
    createdAt: "2026-11-18",
    theme: "emerald",
    code: "PHY 1st",
    description:
      "Complete concept-first coverage of Physical World, Vector Calculus, and 1D/2D Kinematics tailored for HSC 28 board + admission readiness.",
    videos: [
      {
        id: "vid-phy28-01",
        title: "Lecture 01: Vectors, Dot & Cross Product Visual Intuition",
        url: "https://www.youtube.com/watch?v=fNk_zzaMoSs",
        duration: "09:52"
      },
      {
        id: "vid-phy28-02",
        title: "Lecture 02: One-Dimensional Motion, Displacement & Velocity Graphs",
        url: "https://www.youtube.com/watch?v=ZM8ECpBuQYE",
        duration: "11:28"
      },
      {
        id: "vid-phy28-03",
        title: "Lecture 03: Newton's Laws of Motion & Free Body Diagrams",
        url: "https://youtu.be/kKKM8Y-u7ds",
        duration: "11:04"
      },
      {
        id: "vid-phy28-04",
        title: "Lecture 04: Projectile Motion & Relative Velocity Problem Solving",
        url: "https://www.youtube.com/watch?v=8Yn4K4d6D4s",
        duration: "14:35"
      }
    ]
  },
  {
    id: "hsc28-chemistry-organic",
    title: "HSC 28 Chemistry — Quantitative & Periodic Trends Batch",
    batch: "HSC 28",
    exam: "HSC",
    subject: "Chemistry",
    teacher: "Sanjoy Chakraborty",
    enrolled: 11340,
    featuredOrder: 2,
    createdAt: "2026-11-25",
    theme: "teal",
    code: "CHEM 1st",
    description:
      "Atomic structure, quantum numbers, hybridization, and stoichiometry explained with board CQ & MCQ mastery.",
    videos: [
      {
        id: "vid-chem28-01",
        title: "Lecture 01: Atomic Structure, Orbitals & Quantum Numbers",
        url: "https://www.youtube.com/watch?v=FSyAehMdpyI",
        duration: "09:04"
      },
      {
        id: "vid-chem28-02",
        title: "Lecture 02: Periodic Table Trends & Ionization Energy",
        url: "https://youtu.be/0RRVV4Diomg",
        duration: "11:22"
      },
      {
        id: "vid-chem28-03",
        title: "Lecture 03: Chemical Bonding, VSEPR & Hybridization",
        url: "https://www.youtube.com/watch?v=QXT4OVM4vXI",
        duration: "09:34"
      }
    ]
  },
  {
    id: "hsc27-higher-math-calc",
    title: "HSC 27 Higher Math — Differential & Integral Calculus Masterclass",
    batch: "HSC 27",
    exam: "HSC",
    subject: "Higher Math",
    teacher: "Niaz Morshed",
    enrolled: 16490,
    featuredOrder: 3,
    createdAt: "2026-12-01",
    theme: "indigo",
    code: "HMATH",
    description:
      "Deep visual and problem-solving approach to Limits, Differentiation, Integration, and Conics for HSC 27.",
    videos: [
      {
        id: "vid-hm27-01",
        title: "Lecture 01: Essence of Calculus — Limits & Rate of Change",
        url: "https://www.youtube.com/watch?v=WUvTyaaNkzM",
        duration: "17:05"
      },
      {
        id: "vid-hm27-02",
        title: "Lecture 02: The Paradox of the Derivative & Power Rules",
        url: "https://youtu.be/9vKqVkMQHKk",
        duration: "18:40"
      },
      {
        id: "vid-hm27-03",
        title: "Lecture 03: Chain Rule, Product Rule & Implicit Differentiation",
        url: "https://www.youtube.com/watch?v=YG15m2VwSjA",
        duration: "16:55"
      },
      {
        id: "vid-hm27-04",
        title: "Lecture 04: Definite Integrals & Area Under Curves",
        url: "https://www.youtube.com/watch?v=rfG8ce4nNh0",
        duration: "19:30"
      },
      {
        id: "vid-hm27-05",
        title: "Lecture 05: Taylor Series & Board Exam Shortcuts",
        url: "https://www.youtube.com/watch?v=3d6DsjIBzJ4",
        duration: "22:20"
      }
    ]
  },
  {
    id: "hsc27-biology-genetics",
    title: "HSC 27 Biology — Cell Biology, Physiology & Genetics Full Course",
    batch: "HSC 27",
    exam: "HSC",
    subject: "Biology",
    teacher: "Dr. Tarek Mahmud",
    enrolled: 9850,
    featuredOrder: 4,
    createdAt: "2026-10-20",
    theme: "rose",
    code: "BIO",
    description:
      "High-yield diagrams, physiological flowcharts, and medical-oriented MCQ breakdowns across Botany & Zoology.",
    videos: [
      {
        id: "vid-bio27-01",
        title: "Lecture 01: Cell Organelles, Mitochondria & ATP Synthesis",
        url: "https://www.youtube.com/watch?v=URUJD5NEXC8",
        duration: "07:22"
      },
      {
        id: "vid-bio27-02",
        title: "Lecture 02: DNA Replication, Transcription & Translation",
        url: "https://youtu.be/itsb2SqR-R0",
        duration: "14:09"
      },
      {
        id: "vid-bio27-03",
        title: "Lecture 03: Mitosis vs Meiosis & Chromosomal Inheritance",
        url: "https://www.youtube.com/watch?v=qCLmR9-YY7o",
        duration: "11:44"
      }
    ]
  },
  {
    id: "ssc27-physics-foundation",
    title: "SSC 27 Science — Physics & Force Full Board Prep",
    batch: "SSC 27",
    exam: "SSC",
    subject: "Physics",
    teacher: "Hemel Chowdhury",
    enrolled: 8730,
    featuredOrder: 5,
    createdAt: "2026-11-10",
    theme: "amber",
    code: "SSC PHY",
    description:
      "Step-by-step SSC Physics preparation covering Motion, Force, Work-Power-Energy, Light Reflection, and Electricity.",
    videos: [
      {
        id: "vid-sscphy-01",
        title: "Lecture 01: Measurements, Vernier Scale & Motion Equations",
        url: "https://www.youtube.com/watch?v=ZM8ECpBuQYE",
        duration: "11:28"
      },
      {
        id: "vid-sscphy-02",
        title: "Lecture 02: Work, Energy, Power & Conservation Law",
        url: "https://youtu.be/w4QFJb9a8vo",
        duration: "09:55"
      },
      {
        id: "vid-sscphy-03",
        title: "Lecture 03: Waves, Sound & Optics Board Creative Questions",
        url: "https://www.youtube.com/watch?v=TfYCnOvNnFU",
        duration: "09:12"
      }
    ]
  },
  {
    id: "ssc27-higher-math-geometry",
    title: "SSC 27 Higher Math — Algebra, Trigonometry & Coordinate Geometry",
    batch: "SSC 27",
    exam: "SSC",
    subject: "Higher Math",
    teacher: "Tashdidul Islam",
    enrolled: 7420,
    featuredOrder: 6,
    createdAt: "2026-11-02",
    theme: "emerald",
    code: "SSC HM",
    description:
      "Crystal-clear SSC Higher Math problem sets covering Algebraic Expressions, Binomial Expansion, and Straight Lines.",
    videos: [
      {
        id: "vid-sschm-01",
        title: "Lecture 01: Functions, Domain-Range & Inverse Functions",
        url: "https://www.youtube.com/watch?v=52tpYl2tTqk",
        duration: "12:18"
      },
      {
        id: "vid-sschm-02",
        title: "Lecture 02: Trigonometric Identities & Quadrant Rules",
        url: "https://youtu.be/PUB0TaZ7bhA",
        duration: "13:45"
      },
      {
        id: "vid-sschm-03",
        title: "Lecture 03: Coordinate Geometry — Distance, Slope & Area",
        url: "https://www.youtube.com/watch?v=O5nskjZ_GoI",
        duration: "11:50"
      }
    ]
  },
  {
    id: "hsc28-ict-logic-gates",
    title: "HSC 28 ICT — Number Systems, Digital Logic & C Programming",
    batch: "HSC 28",
    exam: "HSC",
    subject: "ICT",
    teacher: "Rashedul Alam",
    enrolled: 10290,
    featuredOrder: 7,
    createdAt: "2026-12-06",
    theme: "slate",
    code: "ICT",
    description:
      "Master binary/hex conversions, Boolean algebra simplification, HTML tables, and C programming loops for full marks.",
    videos: [
      {
        id: "vid-ict28-01",
        title: "Lecture 01: Binary, Octal & Hexadecimal Conversions",
        url: "https://www.youtube.com/watch?v=1GSjbWt0c9M",
        duration: "11:36"
      },
      {
        id: "vid-ict28-02",
        title: "Lecture 02: Boolean Logic Gates & Truth Tables",
        url: "https://youtu.be/gI-qXk7XojA",
        duration: "10:15"
      },
      {
        id: "vid-ict28-03",
        title: "Lecture 03: How Computers Store Data & Registers",
        url: "https://www.youtube.com/watch?v=fpnE6UAfbtU",
        duration: "12:08"
      },
      {
        id: "vid-ict28-04",
        title: "Lecture 04: Introduction to C Programming & Control Flow",
        url: "https://www.youtube.com/watch?v=KJgsSFOSQv0",
        duration: "18:10"
      }
    ]
  },
  {
    id: "admission-english-varsity",
    title: "Varsity & Medical English — Grammar, Vocabulary & Passage Drill",
    batch: "Admission 26",
    exam: "Others",
    subject: "English",
    teacher: "Farhana Yasmin",
    enrolled: 6890,
    featuredOrder: 8,
    createdAt: "2026-12-10",
    theme: "indigo",
    code: "ENG+",
    description:
      "Targeted grammar rules, pin-point error detection, and Dhaka University / Medical admission question bank practice.",
    videos: [
      {
        id: "vid-eng-01",
        title: "Lecture 01: Subject-Verb Agreement & Clauses Mastery",
        url: "https://www.youtube.com/watch?v=Lfz246dG7fU",
        duration: "10:42"
      },
      {
        id: "vid-eng-02",
        title: "Lecture 02: Conditionals, Subjunctive & Tense Sequence",
        url: "https://youtu.be/Q7v6zR0b0vA",
        duration: "12:15"
      }
    ]
  }
];

/**
 * Sample items for the "ACS Shop" top-nav view (books, practice sheets, kits).
 */
const acsShopItems = [
  {
    id: "shop-physics-qbank",
    title: "ACS Physics Master Q-Bank (HSC 1st & 2nd Paper)",
    category: "Printed Book",
    price: "৳ 480",
    badge: "Bestseller",
    description: "Chapter-wise board CQ, engineering MCQ, and solved archive with QR video explanations."
  },
  {
    id: "shop-chem-handbook",
    title: "Organic Chemistry Reaction Map & Pocket Guide",
    category: "Study Kit",
    price: "৳ 290",
    badge: "HSC 27 / 28",
    description: "Laminated reaction roadmaps, named reactions, and reagent quick-reference sheets."
  },
  {
    id: "shop-math-formula",
    title: "Higher Math Formula & Shortcut Compendium",
    category: "Printed Book",
    price: "৳ 360",
    badge: "New Edition",
    description: "Complete calculus, matrix, and conics formulas with step-by-step solved examples."
  },
  {
    id: "shop-ssc-bundle",
    title: "SSC 27 Complete Science Test Paper Bundle",
    category: "Bundle",
    price: "৳ 650",
    badge: "Save 20%",
    description: "Physics, Chemistry, Higher Math & Biology board model tests with OMR practice sheets."
  }
];
