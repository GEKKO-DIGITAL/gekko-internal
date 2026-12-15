// All landing page copy lives here so every section can be refined without touching layout code.

export const site = {
  name: "QbitKernels",
  tagline: "Engineering automated digital systems across every layer of tech.",
  // Shown as the blue link in search results. Keep it under 60 characters.
  title: "Custom Software & Workflow Automation | QbitKernels",
  // Shown under the link in search results. Keep it under 160 characters.
  description:
    "QbitKernels builds custom software that automates manual business workflows: web and mobile apps, AI agents, system integrations, cloud and IoT.",
  // Other spellings people may search for.
  alternateNames: ["Qbit Kernels", "QbitKernels Software"],
  // Used in structured data for search engines.
  address: { locality: "Chattogram", country: "BD" },
  // Public profiles. Shown in the footer, and given to search engines so they
  // connect the profiles to this site.
  profiles: [
    {
      label: "LinkedIn",
      icon: "linkedin",
      href: "https://www.linkedin.com/company/qbit-kernels",
    },
    {
      label: "Facebook",
      icon: "facebook",
      href: "https://www.facebook.com/profile.php?id=61597206987700",
    },
    {
      label: "Instagram",
      icon: "instagram",
      href: "https://www.instagram.com/qbitkernels/",
    },
    {
      label: "Upwork",
      icon: "upwork",
      href: "https://www.upwork.com/agencies/2124132179565958277/",
    },
  ],
  // The group this company belongs to.
  parentCompany: "Gekko Group",
  // Production address, used for canonical links, the sitemap and social previews.
  url: "https://qbitkernels.com",
  // Short description for link previews (Slack, LinkedIn, X, WhatsApp).
  shareDescription:
    "We turn slow, manual business workflows into fast, automated software — across web, mobile, cloud, AI, and connected hardware.",
  email: "qbitkernels@gmail.com",
  location: "Chattogram, Bangladesh · Working globally",

  // Welcome sequence shown once per visit.
  intro: {
    tagline: "Analog workflows → automated systems",
    skip: "Skip intro",
  },

  // Every menu item is a real page, so search engines can list them under the
  // main result (sitelinks). On the home page a click scrolls to `section`.
  nav: [
    { label: "About", href: "/about", section: "#transform" },
    { label: "Services", href: "/services", section: "#capabilities" },
    { label: "Process", href: "/process", section: "#process" },
    { label: "Standards", href: "/standards", section: "#standards" },
    { label: "Work", href: "/work", section: "#work" },
  ],
  contactLink: { label: "Contact", href: "/contact", section: "#contact" },

  // One entry per page besides home. `title` is the browser and search
  // result title (the site name is added after it), `heading` is the page's
  // main heading, and `description` is the search result snippet.
  pages: {
    about: {
      path: "/about",
      crumb: "About",
      title: "About Us",
      heading: "About *QbitKernels*",
      description:
        "QbitKernels is a founder-led software studio in Chattogram, Bangladesh, turning manual business workflows into automated software for teams worldwide.",
      intro:
        "We are a founder-led software studio in Chattogram, Bangladesh, working with teams around the world. We take the work still running on paper, spreadsheets and manual handoffs, and turn it into software that runs itself.",
      facts: [
        { label: "Based in", value: "Chattogram, Bangladesh" },
        { label: "Works with", value: "Teams worldwide" },
        { label: "Builds", value: "Web, mobile, AI, cloud & IoT" },
        { label: "First reply", value: "Within 24 hours" },
      ],
      type: "AboutPage",
    },
    services: {
      path: "/services",
      crumb: "Services",
      title: "Services: Custom Software, AI & Automation",
      heading: "Services: *software for every layer*",
      description:
        "Custom software services from QbitKernels: internal systems and ERPs, web and mobile apps, AI agents, system integrations, cloud infrastructure and IoT.",
      intro:
        "Internal systems, web and mobile apps, AI automation, integrations, cloud and connected hardware. We pick the right technology for the problem and build the whole system end to end.",
      type: "WebPage",
    },
    process: {
      path: "/process",
      crumb: "Process",
      title: "How We Work",
      heading: "How we *work*",
      description:
        "How QbitKernels delivers software in four phases: shadow and map your workflow, prototype fast, build and automate, then roll out and evolve.",
      intro:
        "Four phases, from shadowing how your team works today to software they use every day: shadow and map, prototype fast, build and automate, roll out and evolve.",
      type: "WebPage",
    },
    standards: {
      path: "/standards",
      crumb: "Standards",
      title: "Engineering Standards",
      heading: "Engineering *standards*",
      description:
        "The engineering standards behind every QbitKernels build: problem-first design, direct access to the builders, software for real operators and zero lock-in.",
      intro:
        "The commitments behind every build: the right technology for the problem, direct access to the people writing the code, and full ownership of your code, data and accounts.",
      type: "WebPage",
    },
    work: {
      path: "/work",
      crumb: "Work",
      title: "Selected Work & Case Studies",
      heading: "Selected *work*",
      description:
        "Completed client platforms and workflow automation case studies engineered by QbitKernels, including the MRSL Web Platform for IIUC.",
      intro:
        "Real platforms shipped to production. Every case study breaks down the manual bottlenecks, the architecture we chose, and how our plan turned into running code.",
      type: "CollectionPage",
    },
    contact: {
      path: "/contact",
      crumb: "Contact",
      title: "Contact Us",
      heading: "Contact *QbitKernels*",
      description:
        "Contact QbitKernels to automate a business workflow. Email qbitkernels@gmail.com and get a reply within 24 hours, plus a free 30-minute workflow teardown.",
      intro:
        "Tell us what is still manual in your business. We reply within 24 hours with honest thoughts, not a sales pitch, and offer a free 30-minute workflow teardown.",
      facts: [
        { label: "Email", value: "qbitkernels@gmail.com", href: "mailto:qbitkernels@gmail.com" },
        { label: "Location", value: "Chattogram, Bangladesh" },
        { label: "Reply time", value: "Within 24 hours" },
      ],
      type: "ContactPage",
    },
  },

  hero: {
    // Headline: "Stop doing it by hand. / Let <Qbit><Kernels> automate it." (the name floats).
    titleStart: "Stop doing it by hand.",
    titleAccent: "Let",
    titleBrand: ["Qbit", "Kernels"],
    titleEnd: "automate it.",
    subtitle:
      "Bring us the work still running on paper, spreadsheets, and manual handoffs. We turn it into simple software that runs itself — on web, mobile, AI, cloud, or connected devices.",
    primaryCta: "Map your workflow",
    secondaryCta: "Explore capabilities",
  },

  // Hero device showcase. One fictional company, shown on three platforms.
  heroShowcase: {
    company: "Brightline Supply",
    groupLabel: "Platform preview",
    pauseLabel: "Pause automatic preview",
    playLabel: "Play automatic preview",
    scenes: [
      {
        id: "browser",
        label: "Browser",
        description:
          "A web operations dashboard showing orders handled automatically and the next automated steps for an order.",
      },
      {
        id: "desktop",
        label: "Desktop",
        description:
          "A native desktop dispatch console with a live board, a sync log, a command palette and a connected barcode scanner.",
      },
      {
        id: "mobile",
        label: "Mobile",
        description:
          "A mobile field app with today's delivery route, scan-and-confirm, and automatic notifications back to the office.",
      },
    ],

    browser: {
      url: "app.brightline.example",
      nav: ["Dashboard", "Orders", "Inventory", "Automations", "Reports"],
      greeting: "Hi, Brightline Supply!",
      sub: "Here is a snapshot of today's operations.",
      kpis: [
        { label: "Orders processed", value: "1,284" },
        { label: "Handled automatically", value: "96%" },
      ],
      chartTitle: "Orders handled automatically",
      chartFilter: "Weekly",
      // [total, automated] as percentage heights.
      bars: [
        [52, 36],
        [60, 44],
        [46, 30],
        [68, 52],
        [64, 48],
        [76, 60],
        [70, 56],
        [86, 70],
      ],
      stepsTitle: "Next steps",
      stepsGroup: "Order #2041",
      steps: [
        { text: "Verify stock availability", done: true },
        { text: "Generate invoice", done: true },
        { text: "Dispatch to carrier", done: false },
      ],
      floatCard: { label: "Open orders", value: "2" },
    },

    desktop: {
      title: "Brightline Dispatch",
      railLabels: ["Board", "Routes", "Stock", "Devices"],
      heading: "Dispatch board",
      live: "Live",
      columns: ["Order", "Destination", "Status"],
      rows: [
        {
          id: "#2041",
          dest: "Zone 4 · Depot A",
          status: "Delivered",
          state: "done",
        },
        {
          id: "#2042",
          dest: "Zone 2 · Depot B",
          status: "In transit",
          state: "live",
        },
        {
          id: "#2043",
          dest: "Zone 7 · Depot A",
          status: "Allocated",
          state: "queued",
        },
        {
          id: "#2044",
          dest: "Zone 1 · Depot C",
          status: "Allocated",
          state: "queued",
        },
        {
          id: "#2045",
          dest: "Zone 3 · Depot B",
          status: "Awaiting stock",
          state: "warn",
        },
      ],
      consoleTitle: "Sync console",
      consoleLines: [
        "ERP synced · 0.4s",
        "Invoice INV-2041 sent",
        "Stock updated · Pallet A12",
        "Carrier notified",
      ],
      palette: { key: "Ctrl K", text: "Create dispatch route" },
      device: { label: "Barcode scanner", status: "Connected" },
    },

    mobile: {
      time: "9:41",
      greeting: "Today's route",
      sub: "6 stops · 2 completed",
      progress: 33,
      stop: {
        tag: "Stop 3",
        place: "Zone 7 · Depot A",
        detail: "Loading bay 2 · 12 cartons",
        action: "Scan and confirm",
      },
      upcoming: [
        { tag: "Stop 4", place: "Zone 1 · Depot C" },
        { tag: "Stop 5", place: "Zone 3 · Depot B" },
      ],
      tabs: ["Route", "Scan", "Inbox", "Profile"],
      notice: {
        title: "Order #2041 delivered",
        text: "Invoice sent automatically",
      },
      proof: "Signature captured",
    },
  },

  surfacesStrip: {
    label: "Unconstrained by platform — we engineer across every layer",
    items: [
      "Web Platforms",
      "Mobile & Field Apps",
      "AI & Agentic Automation",
      "Internal ERPs & Portals",
      "APIs & Data Pipelines",
      "Cloud Infrastructure",
      "IoT & Connected Hardware",
    ],
  },

  shift: {
    eyebrow: "01 · The Shift",
    title:
      "If your team is still stitching work together by hand, *software should be doing it.*",
    subtitle:
      "Most companies don't need another generic SaaS subscription. They need their exact operations turned into clean, automated software that fits how they actually work.",
    items: [
      {
        tag: "DATA ENTRY",
        analog:
          "Re-typing paper forms, PDFs, and spreadsheets across departments",
        digital:
          "Automated capture, OCR/AI extraction, and a single live source of truth.",
      },
      {
        tag: "COORDINATION",
        analog:
          "Approvals, handoffs, and follow-ups lost in chat and email threads",
        digital:
          "Structured workflow engines with instant routing, reminders, and full audit trails.",
      },
      {
        tag: "FRAGMENTED TOOLS",
        analog: "Five disconnected tools that don't talk to each other",
        digital:
          "Custom APIs, real-time sync pipelines, and one unified dashboard to manage everything.",
      },
      {
        tag: "SCALING LIMITS",
        analog:
          "Growing demand means hiring more people just to copy-paste faster",
        digital:
          "Software that handles 10× the volume with the same team — effortlessly.",
      },
    ],
    story: {
      groupLabel: "One order, four bottlenecks, automated",
      before: "Before",
      after: "After",
      analogLabel: "Analog bottleneck",
      digitalLabel: "Automated system",
      paper: {
        title: "Purchase order",
        ref: "#2041",
        lines: ["Brightline Supply", "Pallet jack x2", "Qty 12", "Total 4,860"],
        scanLabel: "Scanning",
        cardTitle: "Extracted data",
        confidence: "98% confidence",
        fields: [
          { k: "Customer", v: "Brightline Supply" },
          { k: "Item", v: "Pallet jack" },
          { k: "Quantity", v: "12" },
          { k: "Total", v: "$4,860" },
        ],
        synced: "Synced to ERP · 0.4s",
      },
      chat: {
        messages: [
          "Did anyone approve #2041?",
          "I emailed it yesterday",
          "Which sheet is the latest?",
          "Boss is out, who signs?",
        ],
        steps: ["Request", "Review", "Approve", "Dispatch"],
        auditTitle: "Audit trail",
        audit: [
          "Request created · 09:02",
          "Reviewed by Ops · 09:04",
          "Approved · 09:05",
          "Dispatched · 09:05",
        ],
      },
      tools: {
        tools: ["Sheets", "Email", "Chat", "Accounting", "Legacy ERP"],
        hub: "Unified API",
        live: "5 systems in sync",
      },
      scale: {
        title: "Orders per day",
        volume: "400",
        manualLabel: "Hire to keep up",
        manualValue: "40 people",
        autoLabel: "Same team, automated",
        autoValue: "4 people",
        multiplier: "10× volume",
        loadLabel: "Handled automatically",
        loadValue: "96%",
      },
    },
  },

  capabilities: {
    eyebrow: "02 · Capabilities",
    title: "Every space in tech. *One engineering partner.*",
    subtitle:
      "We aren't limited to websites or off-the-shelf templates. We pick the right technology for the problem and build the entire system end-to-end.",
    items: [
      {
        num: "01",
        icon: "workflow",
        title: "Workflow Digitization & Internal Systems",
        text: "Custom ERPs, operations portals, inventory systems, and admin panels designed around your exact rules — replacing spreadsheets and paper for good.",
        tags: ["Ops Portals", "Custom ERP", "Role-Based Access"],
        short: "Internal systems",
        scene: "ops",
        uses: ["Next.js", "React", "Node.js", "PostgreSQL", "Redis"],
      },
      {
        num: "02",
        icon: "ai",
        title: "Intelligent Automation & AI Agents",
        text: "Document parsing, automated triage, multi-step background workflows, and human-in-the-loop AI systems that eliminate repetitive work reliably.",
        tags: ["AI Pipelines", "Document OCR", "Event Engines"],
        short: "AI & automation",
        scene: "ai",
        uses: [
          "Python",
          "PostgreSQL",
          "LLM Agents",
          "OCR & Vision",
          "Temporal / Queues",
          "RAG",
          "n8n / Custom",
        ],
      },
      {
        num: "03",
        icon: "apps",
        title: "Web, Mobile & Desktop Applications",
        text: "Fast, resilient customer and operator interfaces across browsers, iOS, Android, and desktop — including offline-first tools for field teams.",
        tags: ["Web Apps", "iOS & Android", "Desktop"],
        short: "Web, mobile, desktop",
        scene: "apps",
        uses: [
          "Next.js",
          "React",
          "React Native",
          "Flutter",
          "Electron",
          "Swift / Kotlin",
          "Firebase",
        ],
      },
      {
        num: "04",
        icon: "api",
        title: "Integrations, APIs & Data Pipelines",
        text: "Connect legacy software, accounting tools, payment gateways, CRMs, and databases into one automated backbone with zero manual exports.",
        tags: ["REST & GraphQL", "Webhooks", "ETL Sync"],
        short: "Integrations",
        scene: "api",
        uses: [
          "Node.js",
          "Go",
          "PostgreSQL",
          "Redis",
          "Temporal / Queues",
          "Webhooks",
          "n8n / Custom",
        ],
      },
      {
        num: "05",
        icon: "cloud",
        title: "Cloud Architecture & DevOps",
        text: "Secure, observable, auto-scaling infrastructure with CI/CD pipelines, automated backups, and rock-solid uptime from day one.",
        tags: ["AWS · GCP", "Docker", "CI/CD & Security"],
        short: "Cloud & DevOps",
        scene: "cloud",
        uses: ["Google Cloud", "AWS", "Firebase", "Docker", "CI/CD", "Go"],
      },
      {
        num: "06",
        icon: "hardware",
        title: "Connected Hardware, IoT & Custom Tech",
        text: "Barcode/RFID scanners, POS systems, sensor telemetry, and specialized engineering where physical operations meet modern software.",
        tags: ["IoT Telemetry", "Edge Sync", "Custom R&D"],
        short: "Hardware & IoT",
        scene: "iot",
        uses: [
          "MQTT / IoT",
          "Go",
          "Python",
          "Redis",
          "Electron",
          "Google Cloud",
        ],
      },
    ],
    explorer: {
      groupLabel: "Capabilities",
      builtWith: "Typically built with",
      pauseLabel: "Pause auto-play",
      playLabel: "Resume auto-play",
    },
    demo: {
      ops: {
        app: "Brightline Ops",
        role: "Role: Manager",
        audit: "Audit log on",
        cols: ["New", "In review", "Done"],
        newCard: "PO #2043",
        reviewCard: "PO #2040",
        doneCard: "PO #2039",
        moving: "PO #2041",
        toast: "Approved by Ops · logged",
      },
      ai: {
        nodes: ["Document in", "AI extract", "Human check", "Posted"],
        packet: "INV-2041.pdf",
        tag: "Human-in-the-loop",
        logTitle: "Agent log",
        log: [
          "Parsed 12 fields · 0.8s",
          "Matched PO #2041",
          "Total mismatch → sent to review",
          "Approved · posted to ERP",
        ],
      },
      apps: {
        frames: ["Browser", "Desktop", "Mobile"],
        row: "Order #2041 · Delivered",
        caption: "Same order, every screen",
        sync: "Offline-first · always in sync",
      },
      api: {
        systems: ["CRM", "Accounting", "Payments", "Database"],
        hub: "API layer",
        out: "One dashboard",
        metric: "Manual exports",
        metricValue: "0",
      },
      cloud: {
        stages: ["Commit", "Build", "Test", "Deploy"],
        scaleTitle: "Auto-scaling",
        scaleValue: "2 → 6 instances",
        uptimeTitle: "Uptime · 30 days",
        uptimeValue: "99.98%",
        backup: "Backup 02:00 · verified",
      },
      iot: {
        device: "Scanner",
        gateway: "Edge gateway",
        cloud: "Cloud",
        buffer: "Offline buffer · synced",
        chartTitle: "Cold room 3 · temperature",
        value: "3.8°C",
        threshold: "Alert threshold",
      },
    },
    spectrum: {
      label: "Technology-agnostic by default",
      description:
        "We choose battle-tested tools that fit your problem — and adapt seamlessly to whatever you already run.",
      usedFor: "Typically used for",
      usedHint:
        "Choose a capability above to see the tools it usually brings together.",
      usedSr: "used in this capability",
      // Phones only: the full list is folded away behind this button.
      showAll: "Show every technology",
      hideAll: "Hide the full list",
      note: "Logos are trademarks of their respective owners and shown only to indicate the technologies we work with. No partnership is implied.",
      layers: [
        {
          name: "Interfaces",
          tools: [
            "Next.js",
            "React",
            "React Native",
            "Flutter",
            "Electron",
            "Swift / Kotlin",
          ],
        },
        {
          name: "Backend & Data",
          tools: ["Node.js", "Python", "Go", "PostgreSQL", "MongoDB", "Redis"],
        },
        {
          name: "Automation & AI",
          tools: [
            "LLM Agents",
            "OCR & Vision",
            "Temporal / Queues",
            "Webhooks",
            "RAG",
            "n8n / Custom",
          ],
        },
        {
          name: "Cloud & Edge",
          tools: [
            "Google Cloud",
            "AWS",
            "Firebase",
            "Docker",
            "MQTT / IoT",
            "CI/CD",
          ],
        },
      ],
    },
  },

  process: {
    eyebrow: "03 · How We Work",
    title:
      "From manual bottleneck to running software — *without the theatre.*",
    subtitle:
      "We keep the loop tight, transparent, and grounded in how your people actually work every day.",
    journey: {
      groupLabel: "Project phases",
      pauseLabel: "Pause auto-play",
      playLabel: "Resume auto-play",
      whatHappens: "What happens",
      involvesYou: "Where we need you",
      deliverableLabel: "Deliverable",
    },
    steps: [
      {
        num: "01",
        title: "Shadow & Map",
        short: "Map",
        scene: "map",
        text: "We dissect your current analog workflow step by step — finding where time, data, and money leak before writing a single line of code.",
        bullets: [
          "Sit with the people who run the process every day",
          "Map every handoff, spreadsheet, and workaround",
          "Pinpoint where time and accuracy leak",
        ],
        involve: "A few hours with the people who do the work.",
        deliverable: "Workflow Blueprint & System Architecture",
        demo: {
          observer: "Shadowing · Dispatch desk",
          flow: [
            "Phone order",
            "Paper form",
            "Re-typed in sheet",
            "Stock by phone",
            "Invoice by hand",
          ],
          flowIcons: ["pin", "file", "layout", "search", "pen"],
          leaks: [
            { at: 2, text: "Typed twice" },
            { at: 3, text: "Waits ~2 days" },
            { at: 4, text: "Errors creep in" },
          ],
          blueprint: "Blueprint",
          findings: [
            "5 handoffs mapped",
            "3 leaks found",
            "Automation plan drafted",
          ],
          statValue: "≈ 11 h",
          statLabel: "lost weekly to re-entry",
          ready: "Blueprint ready",
        },
      },
      {
        num: "02",
        title: "Prototype Fast",
        short: "Prototype",
        scene: "prototype",
        text: "Interactive interfaces and data flows you can click through early, so we validate the design with real operators before heavy engineering.",
        bullets: [
          "Turn the blueprint into screens you can click",
          "Test with real operators, not assumptions",
          "Lock a clear scope before heavy engineering",
        ],
        involve: "Quick feedback sessions with the people who will use it.",
        deliverable: "Interactive Prototype & Clear Scope",
        demo: {
          title: "Orders",
          rows: [
            { id: "#2041", dest: "Zone 4", status: "Delivered" },
            { id: "#2042", dest: "Zone 2", status: "In transit" },
            { id: "#2043", dest: "Zone 7", status: "Allocated" },
          ],
          wireLabels: ["Order list", "Order list", "Order list"],
          button: "Scan & confirm",
          feedbackTitle: "Operator feedback",
          asks: "Can scanning be one tap?",
          askRole: "Dispatcher",
          reply: "Done. Updated in the prototype.",
          scope: "Scope agreed",
        },
      },
      {
        num: "03",
        title: "Build & Automate",
        short: "Build",
        scene: "build",
        text: "Clean, modular engineering delivered in weekly working increments — wired directly into your tools, permissions, and live data.",
        bullets: [
          "Ship working software every week, not a big reveal",
          "Connect your existing tools, roles, and live data",
          "Automated tests guard every release",
        ],
        involve: "A short weekly demo and your quick yes or change.",
        deliverable: "Weekly Live Demos & Production Code",
        demo: {
          weeks: ["Week 1", "Week 2", "Week 3", "Week 4"],
          modulesTitle: "Live increments",
          modules: [
            { name: "Order intake", icon: "mail" },
            { name: "Stock check", icon: "box" },
            { name: "Invoicing", icon: "card" },
            { name: "Dispatch sync", icon: "truck" },
          ],
          queued: "Queued",
          live: "Live",
          pipeline: "Pipeline · main",
          demoNote: "Demo every week",
          lines: ["Build passed", "128 tests passed", "Deployed to staging"],
        },
      },
      {
        num: "04",
        title: "Rollout & Evolve",
        short: "Rollout",
        scene: "rollout",
        text: "Zero-chaos launch, team onboarding, observability, and continuous iteration as your operations grow and new automations unlock.",
        bullets: [
          "Train the team and hand over clear documentation",
          "Launch with monitoring and alerts switched on",
          "Keep improving as your operations grow",
        ],
        involve: "Your team's first week on the new system.",
        deliverable: "Launch, Docs & Ongoing Support",
        demo: {
          app: "Brightline Dispatch",
          liveLabel: "Live in production",
          checklistTitle: "Team onboarding",
          checklist: [
            "Team trained",
            "Docs handed over",
            "Data migrated",
            "Permissions set",
          ],
          monitorTitle: "Monitoring",
          statValue: "Stable",
          statLabel: "alerts on, 0 incidents",
          nextTitle: "Next up",
          next: ["Reports", "Mobile scan v2", "New depot"],
        },
      },
    ],
    timeline: {
      label: "A typical project, week by week",
      note: "Real scope and timing depend on your workflow, and we confirm both after the first phase.",
      weeks: 12,
      weekLabel: "W",
      demosLabel: "Weekly demo",
      // [start week, end week] inclusive.
      rows: [
        { step: 0, from: 1, to: 2, label: "Blueprint" },
        { step: 1, from: 3, to: 4, label: "Prototype" },
        { step: 2, from: 5, to: 9, label: "Working increments", demos: true },
        { step: 3, from: 10, to: 12, label: "Launch & handover" },
      ],
    },
  },

  why: {
    eyebrow: "04 · Engineering Standards",
    title:
      "No bloated agency playbook. *Just sharp engineering and clear commitments.*",
    subtitle:
      "We are a new, founder-led studio — which means we don't hide behind old logos or hand your project to juniors. Every build gets our full focus and our highest standard.",
    pillars: [
      {
        icon: "box",
        title: "Problem-first, not stack-locked",
        text: "We don't force every problem into a website template. If the right answer is a mobile scanner, an AI pipeline, a desktop tool, or a cloud API — we build it.",
      },
      {
        icon: "user",
        title: "Direct access to the builders",
        text: "No account managers playing telephone. The engineers who understand your workflow are the exact people architecting and shipping it.",
      },
      {
        icon: "layout",
        title: "Built for real operators",
        text: "Technology only works if your team actually uses it. We obsess over speed, simplicity, and clean UX so adoption feels effortless.",
      },
    ],
    explorer: {
      label: "Operating commitments",
      note: "Built into every engagement",
      groupLabel: "Operating commitments",
      pauseLabel: "Pause auto-play",
      playLabel: "Resume auto-play",
      receiveLabel: "What you receive",
    },
    commitments: [
      {
        code: "STD-01",
        short: "Ownership",
        scene: "own",
        icon: "key",
        clause: "100% Ownership from Day One",
        detail:
          "Every line of code, database schema, cloud account, and document belongs entirely to you. Zero lock-in.",
        receive: [
          "Source code in a repository that you own",
          "Database and cloud accounts under your name",
          "Documentation and access, handed over in full",
        ],
        demo: {
          project: "brightline-dispatch",
          owner: "Owner: Brightline",
          assets: [
            { name: "Source code", sub: "Your repository", icon: "terminal" },
            {
              name: "Database & schema",
              sub: "Your database",
              icon: "database",
            },
            { name: "Cloud account", sub: "Your account", icon: "cloud" },
            { name: "Documentation", sub: "Handed over", icon: "file" },
            { name: "Admin access", sub: "Your credentials", icon: "lock" },
          ],
          chip: "Yours",
          stats: [
            { value: "100%", label: "of code, data and accounts" },
            { value: "0", label: "lock-in" },
          ],
        },
      },
      {
        code: "STD-02",
        short: "Weekly software",
        scene: "weekly",
        icon: "sync",
        clause: "Working Software Every Week",
        detail:
          "No disappearing for two months. You test live progress every week and steer before anything drifts.",
        receive: [
          "A short written update every week",
          "A live build you can click through",
          "A clear list of decisions we need from you",
        ],
        demo: {
          weeks: ["W1", "W2", "W3", "W4"],
          title: "Week 3 update",
          demoChip: "Live demo · Friday",
          shippedTitle: "Shipped",
          shipped: [
            "Order intake form",
            "Stock check connected",
            "Invoice template",
          ],
          decisionTitle: "Needs your decision",
          decision: "Approve the invoice layout?",
          approve: "Approve",
          approved: "Approved",
          build: "staging.brightline.example",
        },
      },
      {
        code: "STD-03",
        short: "Clear scope",
        scene: "scope",
        icon: "file",
        clause: "Clear Scope Before You Commit",
        detail:
          "You leave discovery with a concrete architecture, milestone plan, and transparent timeline upfront.",
        receive: [
          "An architecture overview in plain language",
          "A milestone plan with dates",
          "A timeline you can plan around",
        ],
        demo: {
          title: "Scope & milestone plan",
          arch: ["Web app", "API", "Database"],
          milestones: [
            { label: "M1 · Blueprint", from: 1, span: 2 },
            { label: "M2 · Prototype", from: 3, span: 2 },
            { label: "M3 · Core build", from: 5, span: 5 },
            { label: "M4 · Launch", from: 10, span: 3 },
          ],
          agreed: ["Timeline agreed", "Scope signed off"],
        },
      },
      {
        code: "STD-04",
        short: "Security & scale",
        scene: "secure",
        icon: "shield",
        clause: "Security & Scale Baked In",
        detail:
          "Proper auth, audit logs, automated backups, and clean architecture so your system grows without rewrites.",
        receive: [
          "Role-based sign-in from the first release",
          "An audit trail of who changed what",
          "Automated backups and a structure ready to grow",
        ],
        demo: {
          layers: [
            {
              name: "Role-based sign-in",
              sub: "Each person sees only their part",
              icon: "lock",
            },
            { name: "Audit log", sub: "Every change recorded", icon: "file" },
            {
              name: "Automated backups",
              sub: "Nightly, restorable",
              icon: "database",
            },
            {
              name: "Clean architecture",
              sub: "Grows without rewrites",
              icon: "layout",
            },
          ],
          logTitle: "Audit log",
          log: [
            "Dispatcher approved order #2041",
            "Manager changed route #2042",
            "Nightly backup completed",
          ],
        },
      },
    ],
  },

  cta: {
    eyebrow: "06 · Start a Conversation",
    title: "Tell us what's still manual. *We'll show you how to automate it.*",
    text: "Pick what slows your team down today to draft a quick workflow brief — or email us directly. We respond within 24 hours with honest thoughts, not a sales pitch.",
    bottlenecks: [
      "Paper forms & manual entry",
      "Spreadsheets & WhatsApp ops",
      "Slow approvals & handoffs",
      "Disconnected tools / legacy ERP",
      "Manual reporting & tracking",
      "New product / custom tech idea",
    ],
    surfaces: [
      "Web Portal / Dashboard",
      "Mobile / Field App",
      "AI & Workflow Automation",
      "API & System Integration",
      "Hardware / IoT",
      "Not sure yet — advise us",
    ],
    primaryButton: "Send workflow brief",
    copyButton: "Copy brief",
    copiedButton: "Brief copied",
    step1Label: "01 · What's still manual or slowing you down?",
    step2Label: "02 · Where should the automated system live?",
    selectedHint: "Pick one or more",
    composer: {
      windowTitle: "New message",
      draft: "Draft",
      to: "To",
      subject: "Subject",
      subjectValue: "Workflow Automation Inquiry — QbitKernels",
      livePreview: "Updates as you choose",
    },
    nextLabel: "What happens next",
    meta: [
      {
        label: "First reply",
        value: "< 24 hours",
        detail: "Honest thoughts on your workflow, not a sales pitch.",
        icon: "mail",
      },
      {
        label: "First call",
        value: "30-min free workflow teardown",
        detail: "We walk through how the work flows today, together.",
        icon: "search",
      },
      {
        label: "Engagement",
        value: "Fixed milestone or embedded team",
        detail: "A clear scope first, then working software every week.",
        icon: "check",
      },
    ],
  },

  footer: {
    navTitle: "Explore",
    contactTitle: "Contact",
    profilesTitle: "Follow",
    // Read by screen readers after each profile name.
    newTabHint: "opens in a new tab",
    themeLabel: "Theme",
    wordmark: "QbitKernels",
  },
};
