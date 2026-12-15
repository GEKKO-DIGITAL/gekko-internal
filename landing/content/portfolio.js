// Portfolio & client case study data.
// Add new completed client projects to `portfolio.projects` to list them on `/` and `/work`
// and automatically generate `/work/[slug]`.
//
// Images live in public/work/<slug>/ as WebP. Browsers cache them for 30 days
// (see vercel.json), so give a changed image a new file name.

export const portfolio = {
  eyebrow: "05 · Selected work",
  title: "Real systems, *running in production.*",
  subtitle:
    "Completed platforms engineered end to end — from mapping manual operations to shipping secure, self-maintaining software.",
  liveCta: "Live preview",
  caseStudyCta: "Read full case study",

  projects: [
    {
      slug: "mrsl",
      featured: true,
      badge: "Academic Research Platform",
      watermark: "MRSL",
      name: "Materials Research and Simulation Lab (MRSL)",
      bannerHeading: "Materials Research and *Simulation Lab*",
      shortName: "MRSL Web Platform",
      organization:
        "Department of Electrical and Electronic Engineering (EEE) · International Islamic University Chittagong (IIUC)",
      tagline:
        "Official website, member portal, searchable research catalog, and automated operations CMS for a university research lab.",
      whatItDoes:
        "MRSL conducts computational and experimental research across Perovskite Solar Cells, First-Principles Materials Modelling (DFT), Heusler Alloys and Intermetallics, and Electronics and Embedded Systems — connecting faculty supervisors, running students, mentors, and global alumni.",
      // Optional founding year (not shown yet); leave null until confirmed.
      founded: null,
      liveUrl: "https://mrsl-portal.vercel.app/",
      coverImage: "/work/mrsl/landing-page.webp",
      // Pixel size of coverImage, used for the link-preview (Open Graph) tags.
      coverWidth: 1897,
      coverHeight: 888,
      coverAlt:
        "Materials Research and Simulation Lab (MRSL) public homepage with live member counters and graphene-lattice hero",
      mobileImage: "/work/mrsl/landing-mobile.webp",
      mobileAlt:
        "Materials Research and Simulation Lab (MRSL) mobile homepage view showing live student count and research hero",
      scope: [
        "Public Research Website",
        "Student & Alumni Member Portal",
        "Admin CMS & Approval Queues",
        "47-Permission RBAC & Security",
        "Background Automation & Triggers",
        "Realtime Notifications & Search",
      ],
      metrics: [
        { value: "101+", label: "Active lab members" },
        { value: "23", label: "Domain feature modules" },
        { value: "47", label: "Fine-grained permissions" },
        { value: "16", label: "Automated background jobs & triggers" },
      ],

      // Concise 4–5 line Challenge & Outcome summary cards
      challengeSummary: {
        eyebrow: "The challenge",
        title: "Fragmented lab operations on spreadsheets & chats",
        body: "Managing 100+ students, global alumni, supervisor assignments, CVs, and international publications across disconnected spreadsheets and chat threads created constant manual overhead for faculty — with no unified approval queue, role control, or audit trail.",
      },
      outcomeSummary: {
        eyebrow: "The outcome",
        title: "One unified, self-maintaining lab platform",
        body: "We shipped a full-stack platform uniting MRSL's public research catalog, member self-service portal, and admin CMS across 101+ members and 8 countries — secured by deny-all access rules and kept hands-off by 16 automated background jobs and event triggers.",
      },

      // Client reviews of QbitKernels' engineering work from the two Joint Directors.
      // Edit quotes here anytime to update verbatim feedback.
      directorReviews: {
        eyebrow: "Client review",
        title: "Word from *MRSL leadership*",
        subtitle:
          "Feedback from the Joint Directors of MRSL on partnering with QbitKernels to engineer the platform.",
        items: [
          {
            name: "Dr. Md. Zahid Hasan",
            role: "Joint Director, MRSL",
            affiliation: "Department of EEE, IIUC",
            quote:
              "QbitKernels took the time to understand how an active research lab actually operates — from supervising student cohorts to curating international publications. They delivered a clean, reliable platform that presents MRSL's work professionally while removing hours of manual coordination.",
          },
          {
            name: "Md. Rasheduzzaman",
            role: "Joint Director, MRSL",
            affiliation: "Department of EEE, IIUC",
            quote:
              "What stood out most was the engineering discipline behind the scenes. Approvals, alumni transitions, member CVs, and search all work smoothly without friction, and the team communicated directly and transparently from planning through production launch.",
          },
        ],
      },

      // Platform Overview — concise full-width paragraph of what the shipped platform does
      platformOverview: {
        eyebrow: "Platform overview",
        paragraphs: [
          "The MRSL Web Platform is the unified digital workspace for the Materials Research and Simulation Lab at IIUC's Department of EEE. Publicly, it showcases the lab's four core research domains, live member statistics, a filterable people directory across supervisors, students, alumni, and mentors, and a searchable publications archive. Behind the scenes, it pairs a self-service member portal for profiles, CVs, and paper submissions with an admin CMS featuring approval queues, 47-permission role control, audit logs, and 16 automated background jobs and event triggers.",
        ],
      },

      // 1. The Challenges
      challengesSection: {
        eyebrow: "The challenges",
        title: "Understanding the Challenges Behind *MRSL's Digital Presence*",
        subtitle:
          "Building an academic platform involves much more than creating a visually appealing website. We had to address several engineering challenges to ensure security, performance, reliability, and a seamless experience for everyone using the platform.",
        pillars: [
          {
            num: "01",
            icon: "workflow",
            heading: "Client problems experienced",
            body: "MRSL coordinates running students, international alumni, mentors, faculty supervisors, and multi-domain publications across four research areas. Without a centralized platform, tracking onboarding approvals, graduation transitions, CVs, research affiliations, and news relied on fragmented manual workflows and lacked a governed audit trail.",
          },
          {
            num: "02",
            icon: "layout",
            heading: "Why an effective digital solution was necessary",
            body: "A growing university research lab needs both an authoritative public presence — where prospective students, collaborators, and reviewers can explore research groups, people, and papers — and a structured internal system that lets members keep profiles current without creating administrative bottlenecks for faculty.",
          },
          {
            num: "03",
            icon: "shield",
            heading: "Key requirements & constraints",
            body: "Public directories and publications had to load quickly under CDN caching while strictly isolating private contact details, registration proofs, and admin controls. The platform also required role-gated self-service uploads within serverless body limits, built-in search without recurring third-party search SaaS fees, and low-maintenance background upkeep.",
          },
        ],
      },

      // 2. Our Solution (visual system diagram + card-by-card solutions provided)
      solutionSection: {
        eyebrow: "Our solution",
        title: "A unified, server-only *academic platform*",
        subtitle:
          "Six integrated engineering solutions connecting MRSL's public showcase, member portal, admin CMS, and automated maintenance under one secure boundary.",
        diagram: [
          {
            step: "01",
            icon: "layout",
            stage: "User Surfaces",
            nodes: [
              "Public Research Website",
              "Member Self-Service Portal",
              "Admin Operations CMS",
            ],
          },
          {
            step: "02",
            icon: "shield",
            stage: "Server-Only Boundary",
            nodes: [
              "Edge Guard & 47-Permission RBAC",
              "Tag-Invalidated Cache Layer",
              "Realtime WebSocket Channels",
            ],
          },
          {
            step: "03",
            icon: "sync",
            stage: "Automated Core",
            nodes: [
              "24-Collection Document Store",
              "Public & Private Object Storage",
              "16 Triggers & Scheduled Jobs",
            ],
          },
        ],
        solutions: [
          {
            num: "01",
            icon: "layout",
            title: "Unified Public Research Showcase",
            detail:
              "Delivered a fast, tag-cached public website presenting MRSL's four scientific domains, leadership tiers, dynamic member spotlights, and automatically reconciled lab statistics.",
          },
          {
            num: "02",
            icon: "user",
            title: "Member Self-Service Portal",
            detail:
              "Empowered students and alumni to manage their own profiles, portraits, scholarly links, PDF CVs, paper submissions, and graduation or supervisor requests directly.",
          },
          {
            num: "03",
            icon: "shield",
            title: "Governed Admin CMS & Queues",
            detail:
              "Replaced spreadsheets and chat approvals with one operational workspace featuring registration and graduation queues, 47 fine-grained role permissions, exports, and audit logs.",
          },
          {
            num: "04",
            icon: "lock",
            title: "Server-Only Zero-Trust Boundary",
            detail:
              "Isolated private member contacts and registration proofs behind server-side admin clients, deny-all database and storage rules, rate limiting, and instant session revocation.",
          },
          {
            num: "05",
            icon: "search",
            title: "Built-In Cross-Entity Search",
            detail:
              "Engineered a database-native prefix tokenization index across people, publications, news, events, and research areas — delivering instant search with zero third-party search SaaS fees.",
          },
          {
            num: "06",
            icon: "sync",
            title: "Self-Healing Background Automation",
            detail:
              "Deployed 16 event-driven triggers and scheduled jobs to reconcile public counters hourly, transition graduated cohorts to alumni automatically, repair search indexes, and clean up orphaned files.",
          },
        ],
      },

      // 3. Key Features (alternating visual showcases with concise heading + description)
      keyFeaturesSection: {
        eyebrow: "Key features",
        title: "Purpose-built surfaces for *visitors, members & admins*",
        subtitle:
          "Each core module was designed around real lab workflows — reducing coordination friction while keeping public research output accurate and accessible.",
        items: [
          {
            num: "01",
            title: "Public Research Showcase & Structured Research Areas",
            image: "/work/mrsl/research-areas.webp",
            alt: "MRSL Research Areas page showing four domain cards with researcher and publication links",
            description:
              "Presents MRSL's four scientific domains — Perovskite Solar Cells, First-Principles Materials Modelling (DFT), Heusler Alloys and Intermetallics, and Electronics and Embedded Systems — alongside an interactive graphene-lattice homepage, leadership tiers, and dynamic spotlight carousels. Each research group links directly to its active researchers and published papers, while automated reconciliation and tag-invalidated caching keep public counts accurate and pages fast.",
          },
          {
            num: "02",
            title: "Searchable MRSL Publications Catalog",
            image: "/work/mrsl/publications.webp",
            alt: "MRSL Publications catalog featuring keyword search, year and type filters, and table view",
            description:
              "Centralizes MRSL-affiliated journal articles, conference papers, book chapters, theses, preprints, and patents into a verifiable, searchable archive. Visitors filter by keyword, year, research area, or publication type across Table and List views with normalized DOI links, backed by database-native prefix search and a structured member submission and faculty review workflow.",
          },
          {
            num: "03",
            title: "Unified People Directory & Member Self-Service Portal",
            image: "/work/mrsl/students-directory.webp",
            alt: "MRSL Students directory displaying running student cards organized by batch with filter controls",
            description:
              "Organizes supervisors, running students, global alumni, and mentors into filterable directories sorted by batch or graduation year, where assigning an alumnus as Mentor dynamically promotes them into the Mentors directory. Paired with an authenticated member portal, students and alumni update their own profiles, scholarly links, portraits, PDF CVs (up to 4 MiB), and graduation or supervisor requests without faculty back-and-forth.",
          },
          {
            num: "04",
            title: "Admin CMS, Approval Queues & Audit Control Room",
            image: "/work/mrsl/admin-dashboard.webp",
            alt: "MRSL Admin dashboard displaying registration queues, active member stats, and recent audit activity with student details blurred for privacy",
            privacyNote:
              "Student names and IDs in the live queue are blurred for privacy.",
            description:
              "Replaces scattered spreadsheets and ad-hoc approvals with a governed operational workspace covering registration and graduation queues, full content CRUD across people, papers, news, events, achievements, gallery albums, and site settings, plus role linking, IP blocklists, CSV/JSON exports, real-time notifications over authenticated WebSocket channels, and a retention-managed audit trail enforced by 47 fine-grained permissions.",
          },
        ],
      },

      // 4. Project Outcomes
      outcomesSection: {
        eyebrow: "Project outcomes",
        title: "What was delivered *& how it serves MRSL*",
        subtitle:
          "A production-ready academic platform built for long-term reliability, clear governance, and minimal manual upkeep.",
        blocks: [
          {
            label: "01 · Delivery",
            heading: "What was delivered",
            body: "We delivered a complete, production-ready web ecosystem uniting MRSL's public research showcase, authenticated member self-service portal, and role-gated administrative CMS. Public visitors can explore the lab's leadership tiers, four research domains, filterable people directories, searchable publications archive, news, events, achievements, and gallery. Behind the scenes, approved members manage their own profiles, scholarly links, PDF CVs, paper submissions, and graduation requests, while administrators operate centralized approval queues, content management, data exports, IP blocklists, and chronological audit logs — all supported by automated background jobs, reactive database triggers, and end-to-end verification suites.",
          },
          {
            label: "02 · Client impact",
            heading: "How it benefits MRSL",
            body: "By replacing disconnected spreadsheets and chat-based coordination with a single governed platform, MRSL's faculty and coordinators spend far less time chasing profile updates, CVs, and registration approvals. Students and global alumni keep their own academic records current under structured faculty review, prospective researchers and collaborators gain a fast, credible, searchable window into the lab's work, and automated background maintenance keeps public statistics, search indexes, annual alumni transitions, and storage hygiene accurate without ongoing manual intervention.",
          },
        ],
      },

      // 8. Project Gallery (desktop + mobile views)
      gallerySection: {
        eyebrow: "Project gallery",
        title: "Desktop & mobile *visual walkthrough*",
        subtitle:
          "Key production screens across the public research site, responsive mobile experience, and administrative dashboard. Click any view to inspect full size.",
        featured: {
          title: "Public Homepage — Desktop View",
          caption:
            "Interactive graphene-lattice hero, automatically reconciled member counters, and live news ticker.",
          image: "/work/mrsl/landing-page.webp",
          alt: "Full-width MRSL public homepage on desktop",
          tag: "Desktop · Public",
        },
        mobilePair: {
          title: "Responsive Mobile Experience",
          caption:
            "Mobile-first layout engineered for students, alumni, and visitors browsing research areas, live counts, and directories on phones.",
          image: "/work/mrsl/landing-mobile.webp",
          alt: "MRSL public homepage rendered on mobile",
          tag: "Mobile · Responsive",
          highlights: [
            "Fluid single-column navigation drawer & readable academic typography",
            "Verified across desktop and mobile viewports in automated end-to-end test suites",
            "Touch-friendly filter popovers for people cohorts and publications",
          ],
        },
        grid: [
          {
            title: "Research Areas Catalog",
            caption:
              "Four core scientific domains linking directly to active researchers and published output.",
            image: "/work/mrsl/research-areas.webp",
            alt: "MRSL Research Areas page",
            tag: "Desktop · Research",
          },
          {
            title: "Publications Archive",
            caption:
              "Filterable MRSL-affiliated papers with keyword search, year/type dropdowns, and DOI links.",
            image: "/work/mrsl/publications.webp",
            alt: "MRSL Publications archive",
            tag: "Desktop · Publications",
          },
          {
            title: "People & Student Directory",
            caption:
              "Batch-sorted running students directory with unified supervisor, batch, and gender filters.",
            image: "/work/mrsl/students-directory.webp",
            alt: "MRSL Students directory",
            tag: "Desktop · Directory",
          },
          {
            title: "Admin Operations Dashboard",
            caption:
              "Approval queues, active cohort counts, and audit log (student identifiers blurred for privacy).",
            image: "/work/mrsl/admin-dashboard.webp",
            alt: "MRSL Admin operations dashboard with privacy blur",
            tag: "Desktop · Admin CMS",
          },
        ],
      },

      // 6. Technology Stack (the dedicated tech list section)
      techStackSection: {
        eyebrow: "Technology stack",
        title: "Tools & technologies *behind the build*",
        subtitle:
          "The core frameworks, cloud services, and testing tools powering the MRSL Web Platform.",
        items: [
          { name: "Next.js 15", iconKey: "Next.js", role: "App Router & SSR/ISR" },
          { name: "React 19", iconKey: "React", role: "UI & Server Components" },
          { name: "TypeScript 5.9", role: "End-to-end strict types" },
          { name: "Node.js", iconKey: "Node.js", role: "Custom HTTP + Socket.IO" },
          { name: "Firebase", iconKey: "Firebase", role: "Firestore, Auth & Functions v2" },
          { name: "Supabase Storage", role: "Public media & private proofs" },
          { name: "Upstash Redis", iconKey: "Redis", role: "Sliding-window rate limiting" },
          { name: "Turborepo & pnpm", role: "Monorepo orchestration" },
          { name: "Tailwind v4 & Radix", role: "Design system & primitives" },
          { name: "Zod v4 & TanStack", role: "Schemas, queries & tables" },
          { name: "Sharp & Nodemailer", role: "WebP media & OTP SMTP" },
          { name: "Vitest & Playwright", role: "Unit, integration & E2E" },
          { name: "Vercel & Cloudflare", role: "Edge delivery & protection" },
        ],
      },
    },
  ],
};

/**
 * Look up a single portfolio project by its URL slug.
 * @param {string} slug
 */
export function getProjectBySlug(slug) {
  return portfolio.projects.find((project) => project.slug === slug) ?? null;
}
