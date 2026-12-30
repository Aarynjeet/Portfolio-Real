// Generated from content.md by scripts/content.mjs
export interface Work {
  id:string; title:string; status:string; summary:string; contribution:string
  filters:string[]; tools:string[]; details:[string,string][]
  steps?:string[];repo?:string; live?:string; media?:string; alt?:string
}
export const work:Work[] = [
  {
    "id": "volunteerflow",
    "title": "VolunteerFlow",
    "status": "Public project",
    "summary": "A shared workspace for nonprofits to manage events, applications and volunteer hours.",
    "contribution": "I built separate dashboards for volunteers, organizers and administrators and connected them to a Laravel API.",
    "filters": [
      "Software"
    ],
    "tools": [
      "React",
      "TypeScript",
      "Laravel",
      "PHP",
      "MySQL",
      "Sanctum",
      "TanStack Query",
      "Axios",
      "Tailwind CSS",
      "Vite",
      "Authentication",
      "Role-based access control",
      "REST APIs"
    ],
    "details": [
      [
        "The problem",
        "An organizer needs to manage applicants for their events. Volunteers need to see their own submissions, while administrators need to review documents and approve hours across the organization."
      ],
      [
        "How it works",
        "React routes each user to a role-specific dashboard. Axios sends requests to the Laravel REST API, Sanctum handles authentication and TanStack Query keeps the interface in sync. The backend stores event, application, document and hour records in MySQL."
      ],
      [
        "Keeping access separate",
        "Hiding a button would still leave its API route reachable. The backend checks roles and event ownership before allowing changes. A unique constraint prevents duplicate applications."
      ],
      [
        "Test coverage",
        "The repository includes feature tests for application limits, document uploads, hour submissions and organizer access. The notification menu reads updates from the API."
      ]
    ],
    "repo": "https://github.com/Aarynjeet/Volunteer-Flow",
    "live": "https://volunteer-flow-three.vercel.app/",
    "media": "flow",
    "alt": "VolunteerFlow homepage with login and registration options"
  },
  {
    "id": "circumplex",
    "title": "Circumplex",
    "status": "In Progress",
    "summary": "Do emotion classifiers confuse feelings that are close together on a psychological map?",
    "contribution": "I’m comparing how three models represent emotions in text, including examples with more than one label.",
    "filters": [
      "Machine Learning"
    ],
    "tools": [
      "Python",
      "PyTorch",
      "NLP",
      "TF-IDF",
      "BiLSTM",
      "RoBERTa",
      "LoRA",
      "GoEmotions",
      "Data pipelines",
      "Vector embeddings",
      "ML evaluation",
      "GitHub Actions",
      "Logistic regression"
    ],
    "steps": [
      "GoEmotions text",
      "Three classifiers",
      "Error analysis",
      "Valence and arousal"
    ],
    "details": [
      [
        "Approach",
        "I’m comparing a TF-IDF and logistic regression baseline with a bidirectional LSTM and a RoBERTa model adapted with LoRA."
      ],
      [
        "Research question",
        "The analysis examines whether classification errors follow valence and arousal, two dimensions of emotion. Statistical evaluation is ongoing."
      ]
    ]
  },
  {
    "id": "agriculture",
    "title": "Closed-Loop Space Agriculture System",
    "status": "Design study",
    "summary": "An aeroponic food system with simulated environmental controls for a proposed settlement on Phobos.",
    "contribution": "I contributed the agricultural system design to the team’s 2024 NSS Healthy Space Competition Grand Prize entry.",
    "filters": [
      "Design study"
    ],
    "tools": [
      "Arduino",
      "Aeroponics",
      "Systems engineering"
    ],
    "steps": [
      "Simulated sensor readings",
      "Arduino control logic",
      "Temperature and humidity adjustments"
    ],
    "details": [
      [
        "Environmental controls",
        "The team report describes simulated Arduino monitoring of temperature and humidity. The settlement plan anticipates 800 residents by year twenty. These are design targets and simulations."
      ]
    ],
    "live": "https://nss.org/wp-content/uploads/Bridging-Earth-and-the-Cosmos-with-Sustainable-Agriculture.pdf"
  },
  {
    "id": "mathemagic",
    "title": "Mathemagic",
    "status": "Live site",
    "summary": "A library of math video lessons for students in Grades 9–12.",
    "contribution": "I organized the lessons by grade and unit, linked the video resources and deployed the site on GitHub Pages.",
    "filters": [
      "Software"
    ],
    "tools": [
      "HTML",
      "CSS",
      "JavaScript",
      "GitHub Pages",
      "Git",
      "GitHub"
    ],
    "details": [
      [
        "Finding a lesson",
        "Students select a grade and then a unit to reach a relevant video without searching through the full channel."
      ]
    ],
    "repo": "https://github.com/Aarynjeet/Mathemagic-Website",
    "live": "https://aarynjeet.github.io/Mathemagic-Website/",
    "media": "math",
    "alt": "Mathemagic website showing grade navigation and its introduction to math lessons"
  },
  {
    "id": "portfolio",
    "title": "This portfolio",
    "status": "Built",
    "summary": "One portfolio with a scroll-driven journey and a lightweight view for recruiters.",
    "contribution": "I built a 3D Pegasus with Canvas, animated constellations and made both views readable without JavaScript.",
    "filters": [
      "Software"
    ],
    "tools": [
      "React",
      "TypeScript",
      "Vite",
      "WebGL",
      "Python",
      "Git",
      "GitHub",
      "Playwright",
      "Canvas"
    ],
    "steps": [
      "Markdown content",
      "Typed data",
      "Prerendered HTML",
      "Optional interaction"
    ],
    "details": [
      [
        "Two ways to read",
        "Both routes start with HTML generated from the same content. Classic View skips the sky renderer and opens the experience timeline."
      ],
      [
        "Motion and accessibility",
        "Scrolling triggers a short Pegasus gallop. The artwork uses fewer particles on phones and pauses when the tab is hidden. You can pause motion or use the system’s reduced motion setting."
      ]
    ],
    "repo": "https://github.com/Aarynjeet/Portfolio-Real"
  },
  {
    "id": "coursework",
    "title": "Browser experiments",
    "status": "Academic collection",
    "summary": "Small programming exercises in animation, interaction and data storage.",
    "contribution": "I explored Canvas drawing, JavaScript games and a PHP leaderboard backed by SQL.",
    "filters": [
      "Software"
    ],
    "tools": [
      "JavaScript",
      "Canvas",
      "PHP",
      "SQL"
    ],
    "steps": [
      "Browser game",
      "PHP leaderboard",
      "SQL scores"
    ],
    "details": [
      [
        "Inside the collection",
        "The repository groups separate exercises, from handling pointer events in a canvas to retrieving scores for a leaderboard."
      ]
    ],
    "repo": "https://github.com/Aarynjeet/Portfolio"
  }
]
