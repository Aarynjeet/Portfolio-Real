// Generated from content.md
interface Certificate {name:string; issuer:string; issued:string; expires?:string; credential?:string; url?:string; image?:string}
interface Role {id:string;company:string;role:string;dates:string;location:string;contributions:string[];tools:string[];url?:string}
export const site = {
  "profile": {
    "name": "Aarynjeet",
    "surname": "Gill",
    "discipline": "Computer Science",
    "intro": "I build web apps, investigate security alerts and study how machines interpret emotion.",
    "about": [
      "I’m Aarynjeet, a Computer Science co-op student at McMaster University in Hamilton. I live in Toronto.",
      "I like problems that bring different fields together. I’ve designed simulated environmental controls for space agriculture, built software for nonprofits and taught programming through Advancing Future Innovators.",
      "I’m looking for a software engineering internship where I can bring what I’ve learned in security operations and machine learning to the way I design software."
    ],
    "outside": "Space has always intrigued me. I love video games and sports, especially Liverpool FC. YNWA. I’m a 2nd degree black belt in Taekwon-Do, and I build PCs for fun.",
    "opportunity": "I’m seeking software engineering internships for 2027."
  },
  "education": {
    "school": "McMaster University",
    "degree": "Honours Bachelor of Applied Science",
    "program": "Computer Science (Co-op)",
    "dates": "2025–2029",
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
    "description": "Our team proposed an aeroponic food system for a settlement on Phobos. I contributed to the agricultural design, including simulated environmental controls.",
    "url": "https://nss.org/healthy-space-competition-results-2024/"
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
        "Scratch"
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
        "TanStack Query"
      ]
    },
    {
      "name": "Data and infrastructure",
      "items": [
        "MySQL",
        "SQLite",
        "GitHub Pages"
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
    },
    {
      "name": "AI and machine learning",
      "items": [
        "PyTorch",
        "NLP",
        "Data pipelines",
        "Vector embeddings",
        "ML evaluation",
        "TF-IDF",
        "BiLSTM",
        "RoBERTa",
        "LoRA"
      ]
    },
    {
      "name": "Tools and graphics",
      "items": [
        "Git",
        "GitHub",
        "GitHub Actions",
        "Axios",
        "Vite",
        "Arduino",
        "WebGL",
        "Canvas"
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
  "beyond": [
    {
      "id": "twisted",
      "company": "Twisted Indian",
      "role": "Shift Manager",
      "dates": "Aug 2024 – Jan 2026",
      "location": "Ontario",
      "contributions": [
        "I ran front and back of house while we served 50+ customers an hour. I hired, trained and supervised staff, managed schedules, inventory and ordering, processed 80+ transactions per shift and resolved customer concerns."
      ]
    },
    {
      "id": "maggies",
      "company": "Maggie's at the CNE",
      "role": "Crew Member (Seasonal)",
      "dates": "Aug 2025 – Sep 2026",
      "location": "Toronto",
      "contributions": [
        "I rotated between food prep, orders and cash as we served 60+ customers an hour, keeping food safety standards consistent across stations."
      ]
    },
    {
      "id": "sunset",
      "company": "Sunset Grill",
      "role": "Server",
      "dates": "Apr 2023 – Sep 2025",
      "location": "Ontario",
      "contributions": [
        "I served multiple tables, handled payments, got to know regulars and worked through difficult situations with customers."
      ]
    }
  ],
  "certifications": []
}
export const roles:Role[]=site.experience
export const certifications:Certificate[]=site.certifications
export const contact={...site.contact, email:'mailto:'+site.contact.email}
