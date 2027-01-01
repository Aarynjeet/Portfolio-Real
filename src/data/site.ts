// Generated from content.md
interface Certificate {name:string; issuer:string; issued?:string; expires?:string; credential?:string; url?:string; image?:string}
interface Role {id:string;company:string;role:string;dates:string;location:string;contributions:string[];tools:string[];url?:string}
export const site = {
  "profile": {
    "name": "Aarynjeet",
    "surname": "Gill",
    "subtitle": "CS Co-op · McMaster University",
    "seeking": [
      "Seeking: 2027 co-op or internship",
      "Software | Cybersecurity | ML | Data",
      "Toronto, Hamilton or Remote"
    ],
    "headline": "I build full-stack apps and investigate security alerts.",
    "intro": "I'm a Computer Science co-op student at McMaster. I've worked in security operations and freelance full-stack development, and I'm now comparing emotion classifiers in a project called Circumplex.",
    "highlights": [
      "Triaged SIEM alerts as a SOC Analyst Intern at SafeAeon, digging through endpoint, network and authentication logs and phishing emails for signs of compromise, then escalating confirmed threats to senior analysts",
      "Built React/TypeScript interfaces and Express APIs for freelance clients",
      "Built VolunteerFlow, with role-based access enforced by its Laravel backend",
      "Designed the aeroponic food system for our Grand Prize-winning NSS space settlement entry"
    ],
    "opportunity": "Seeking software engineering internships for 2027.",
    "stack": [
      "Python",
      "TypeScript",
      "JavaScript",
      "SQL",
      "React",
      "Node.js",
      "Express",
      "Laravel",
      "MySQL",
      "PyTorch"
    ],
    "about": [
      "I'm Aarynjeet, a Computer Science co-op student at McMaster University in Hamilton, and I live in Toronto. What I really love is a problem that brings different fields together. I've designed simulated environmental controls for space agriculture, built software for nonprofits and taught programming through Advancing Future Innovators. Now I want a software engineering internship where I can bring everything I've learned in security operations and machine learning into the way I design software.",
      "Space has always intrigued me, and I still can't get enough of it. That love for space, along with my love for Beyblades, inspired a big part of this site's theme. I also love video games and sports, especially Liverpool FC. YNWA! I'm a 2nd degree black belt in Taekwon-Do, and I build PCs because, honestly, it's just so much fun."
    ],
    "portraitAlt": "Illustrated portrait of Aarynjeet Gill",
    "portraitLabel": "About this portrait",
    "portraitNote": "This is me, drawn in the Beyblade anime art style."
  },
  "education": {
    "school": "McMaster University",
    "degree": "Honours Bachelor of Applied Science",
    "program": "Computer Science (Co-op)",
    "dates": "Sep 2025 – Apr 2029",
    "location": "Hamilton, Ontario",
    "graduation": "Expected graduation: 2029"
  },
  "contact": {
    "email": "gillaarynjeet@gmail.com",
    "github": "https://github.com/Aarynjeet",
    "linkedin": "https://www.linkedin.com/in/aarynjeet/"
  },
  "achievement": {
    "issuer": "National Space Society",
    "title": "Healthy Space Competition · Grand Prize, 2024",
    "description": "Our team proposed an aeroponic food system for a settlement on Phobos. I contributed to the agricultural design, including simulated environmental controls. I won the Grand Prize with my team and presented our project to more than 200 scientists.",
    "url": "https://nss.org/healthy-space-competition-results-2024/",
    "entry": "Bridging Earth and the Cosmos with Sustainable Agriculture"
  },
  "leadership": {
    "organization": "Advancing Future Innovators",
    "description": "I co-founded the organization to teach programming to beginners. I designed Scratch and JavaScript workshops, coordinated volunteers and schedules, and reached out to participants."
  },
  "skills": [
    {
      "name": "Languages",
      "items": [
        "Python",
        "JavaScript",
        "TypeScript",
        "PHP",
        "SQL",
        "HTML",
        "CSS",
        "Scratch",
        "C",
        "Haskell"
      ]
    },
    {
      "name": "Frameworks and libraries",
      "items": [
        "React",
        "Express",
        "Node.js",
        "Laravel",
        "Tailwind CSS",
        "TanStack Query",
        "Axios",
        "Zustand",
        "Vite",
        "Prisma",
        "FastAPI",
        "Hono"
      ]
    },
    {
      "name": "Tools and platforms",
      "items": [
        "Git",
        "GitHub",
        "GitHub Actions",
        "GitHub Pages",
        "Cursor",
        "Linux",
        "Docker",
        "Railway",
        "Stripe",
        "Jira",
        "Cloudflare Workers",
        "Vercel",
        "Arduino",
        "WebGL",
        "Canvas"
      ]
    },
    {
      "name": "Data",
      "items": [
        "MySQL",
        "SQLite",
        "PostgreSQL",
        "pgvector",
        "Supabase",
        "Turso",
        "MongoDB"
      ]
    },
    {
      "name": "Concepts and AI",
      "items": [
        "PyTorch",
        "NLP",
        "Data pipelines",
        "Vector embeddings",
        "ML evaluation",
        "TF-IDF",
        "BiLSTM",
        "RoBERTa",
        "LoRA",
        "LLM integration",
        "Prompt engineering",
        "REST APIs",
        "CI/CD",
        "Retrieval-augmented generation (RAG)",
        "Gemini API"
      ]
    },
    {
      "name": "Cybersecurity",
      "items": [
        "SIEM monitoring",
        "Log analysis",
        "Phishing investigation",
        "Alert triage",
        "Indicators of compromise",
        "Incident documentation",
        "Authentication",
        "Role-based access control"
      ]
    }
  ],
  "experience": [
    {
      "id": "safeaeon",
      "company": "SafeAeon Inc.",
      "role": "SOC Analyst Intern",
      "dates": "May–September 2026",
      "location": "California, USA · Remote",
      "contributions": [
        "Monitored SIEM alerts and reviewed endpoint, network and authentication logs for suspicious activity.",
        "Investigated phishing emails and indicators of compromise, triaged alerts and escalated incidents.",
        "Documented findings for incident handoffs."
      ],
      "tools": [
        "SIEM monitoring",
        "Log analysis",
        "Phishing investigation",
        "Alert triage",
        "Indicators of compromise",
        "Incident documentation"
      ],
      "url": "https://www.safeaeon.com/"
    },
    {
      "id": "freelance",
      "company": "Freelance",
      "role": "Full Stack Developer",
      "dates": "February–June 2026",
      "location": "Toronto, Ontario",
      "contributions": [
        "Translated client requirements into features and integrated React and TypeScript interfaces with backend APIs.",
        "Developed Express routes and SQL queries for retrieving, submitting and validating data."
      ],
      "tools": [
        "React",
        "TypeScript",
        "Node.js",
        "Express",
        "SQL",
        "SQLite"
      ]
    },
    {
      "id": "math-web",
      "company": "Mathemagic",
      "role": "Web Developer",
      "dates": "June–December 2025",
      "location": "",
      "contributions": [
        "Built grade-specific learning paths for Grades 9–12. Deployed and maintained the educational site on GitHub Pages."
      ],
      "tools": [
        "HTML",
        "CSS",
        "JavaScript",
        "GitHub Pages"
      ],
      "url": "https://aarynjeet.github.io/Mathemagic-Website/"
    },
    {
      "id": "afi",
      "company": "Advancing Future Innovators",
      "role": "Co-Founder & COO",
      "dates": "June 2024–September 2025",
      "location": "Toronto, Ontario",
      "contributions": [
        "Developed beginner programming workshops and organized volunteer schedules and community outreach."
      ],
      "tools": [
        "Scratch",
        "JavaScript"
      ]
    }
  ],
  "certifications": [
    {
      "name": "Standard First Aid",
      "issuer": "Canadian Red Cross"
    },
    {
      "name": "CPR/AED Level C",
      "issuer": "Canadian Red Cross"
    }
  ]
}
export const roles:Role[]=site.experience
export const certifications:Certificate[]=site.certifications
export const contact={...site.contact, email:'mailto:'+site.contact.email}
