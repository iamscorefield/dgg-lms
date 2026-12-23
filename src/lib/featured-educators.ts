// Educators whose free YouTube videos appear in DGG Academy lessons (the "Watch & Learn" slide).
// Lesson counts cover Free, Prep, Business and Advanced courses, checked 2026-12-23.
// Regenerate if lesson videos change a lot. Pictures are each channel's own YouTube profile image.
export type Educator = {
  name: string;
  handle: string;
  avatar: string;
  subscribers: string | null;
  lessons: number;
  courses: string[];
  about: string;
};

export const TOTAL_VIDEO_LESSONS = 772;

export const FEATURED_EDUCATORS: Educator[] = [
  {
    "name": "Kevin Stratvert",
    "handle": "@KevinStratvert",
    "avatar": "https://yt3.ggpht.com/FHaircC3fnPqOhk3M4POJQlPF2_yVnCj5W60SNbFL_zK5jzmJ5mNyFVaoLKZufC4uPo4WP8gQw=s176-c-k-c0x00ffffff-no-rj",
    "subscribers": "4.53M subscribers",
    "lessons": 19,
    "courses": [
      "Data Analytics & Business Intelligence",
      "Executive Virtual Assistant & Remote Operations",
      "Complete Digital & Computer Foundations",
      "Everyday Workspace Productivity Tools"
    ],
    "about": "Former Microsoft product manager with clear, friendly tutorials on Excel, Office, Windows and everyday tech."
  },
  {
    "name": "HubSpot Marketing",
    "handle": "@HubSpotMarketing",
    "avatar": "https://yt3.ggpht.com/Ax1g2XncWVPMj6GPnrSzVpudzHoyjYHR_Su8cycsh83aKhxCKKgfArYHZBkvbpfQ_eieL17r=s176-c-k-c0x00ffffff-no-rj",
    "subscribers": "649K subscribers",
    "lessons": 14,
    "courses": [
      "Digital Product Design",
      "B2B/B2C Lead Generation & Consultative Sales Pitch",
      "Social Media Management & Brand Growth",
      "Applied AI Mastery"
    ],
    "about": "The marketing and sales software company teaching marketing, selling and customer growth."
  },
  {
    "name": "TechWorld with Nana",
    "handle": "@TechWorldwithNana",
    "avatar": "https://yt3.ggpht.com/ZAuMKdMcyV3mhX857oCGWzQAQ4AqZhiDIO76MTC_DqckrujSNg5Mh2AQh6ngWYv7bzfu7TBoj24=s176-c-k-c0x00ffffff-no-rj",
    "subscribers": "1.51M subscribers",
    "lessons": 13,
    "courses": [
      "Full Stack Software Engineering",
      "Cloud Computing & DevOps Engineering"
    ],
    "about": "DevOps and cloud made simple: Docker, Kubernetes, CI/CD and modern deployment."
  },
  {
    "name": "Digital Quill",
    "handle": "@digitalquills",
    "avatar": "https://yt3.googleusercontent.com/J-VNoDEc-T_HrhIXcm8PZntDH5Q4D5SRrVesS5micSm6CYfvwWqtfs-0VKA_so8ma6rm-z0mPA=s176-c-k-c0x00ffffff-no-rj",
    "subscribers": null,
    "lessons": 11,
    "courses": [
      "Advanced Business Registration & Corporate Entity Setup Sprints",
      "Get To Know Legal Registration of Business in Nigeria (Guide to CAC, NRS & Others)",
      "Annual Returns, Compliance & Regulatory Filings"
    ],
    "about": "Nigerian business guides: CAC registration, tax and staying compliant."
  },
  {
    "name": "Alex The Analyst",
    "handle": "@AlexTheAnalyst",
    "avatar": "https://yt3.googleusercontent.com/ytc/AIdro_l9wLnClpLKJeVmP5XwHy4NF_Gu13GfyRT1WTZDaSYS-g=s176-c-k-c0x00ffffff-no-rj",
    "subscribers": "1.48M subscribers",
    "lessons": 10,
    "courses": [
      "Data Analytics & Business Intelligence",
      "Smart Online Learning & Navigating Digital Career Paths",
      "Database Engineering & Administration",
      "Applied Data Science & Knowledge Discovery"
    ],
    "about": "Practical data analyst training: SQL, Excel, Power BI, Python and building a portfolio."
  },
  {
    "name": "StatQuest with Josh Starmer",
    "handle": "@statquest",
    "avatar": "https://yt3.googleusercontent.com/Lzc9YzCKTkcA1My5A5pbsqaEtOoGc0ncWpCJiOQs2-0win3Tjf5XxmDFEYUiVM9jOTuhMjGs=s176-c-k-c0x00ffffff-no-rj",
    "subscribers": null,
    "lessons": 10,
    "courses": [
      "Applied Data Science & Knowledge Discovery"
    ],
    "about": "Statistics and machine learning explained clearly, one small step at a time."
  },
  {
    "name": "Omowunmi’s Virtual Assistant Academy",
    "handle": "@wunmitalkscreative",
    "avatar": "https://yt3.ggpht.com/gnXpHG4aUcnwQdLX6FDn3TJXHNSDQgSwAwhdXLvvpbXCNyvzQlStyUQ_JdHc3KBgBsT9pGtUETE=s176-c-k-c0x00ffffff-no-rj",
    "subscribers": "69.1K subscribers",
    "lessons": 10,
    "courses": [
      "Executive Virtual Assistant & Remote Operations",
      "Portfolio Building, Starting From Zero, Interviews & Online Opportunities"
    ],
    "about": "A Nigerian creator training virtual assistants and remote workers."
  },
  {
    "name": "Ahrefs",
    "handle": "@AhrefsCom",
    "avatar": "https://yt3.ggpht.com/WGSuLikxFMe3DsJ6z4n1-V0Md5q6RWJDP-QYWjoxHOAzT7Xxv_rGxNzUKimI8Ff_Lc9Q2bTjpQ=s176-c-k-c0x00ffffff-no-rj",
    "subscribers": "684K subscribers",
    "lessons": 9,
    "courses": [
      "Search Engine Optimization (SEO)"
    ],
    "about": "The SEO tool company teaching search, keyword research, content and backlinks."
  },
  {
    "name": "Adriana Girdler",
    "handle": "@AdrianaGirdler",
    "avatar": "https://yt3.googleusercontent.com/tfEaW4Xp1QcFVrFoikU3sbNc13nR_gWT4e4IxgSfMGWP5NruQywjrjBibfvudFIRcXg0cBTYAA=s176-c-k-c0x00ffffff-no-rj",
    "subscribers": null,
    "lessons": 9,
    "courses": [
      "Modern Project Management"
    ],
    "about": "Project management and productivity coaching from an experienced consultant."
  },
  {
    "name": "IBM Technology",
    "handle": "@IBMTechnology",
    "avatar": "https://yt3.ggpht.com/7qCmNHAsFvD6RSINuJ1WoGZYoKmm7TDnhORKFqLb8QoeOFh2qFXal8brkzoxNrwqmJTuvOLs=s176-c-k-c0x00ffffff-no-rj",
    "subscribers": "1.88M subscribers",
    "lessons": 8,
    "courses": [
      "Cyber Security & Ethical Defense",
      "Database Engineering & Administration",
      "Applied AI Mastery"
    ],
    "about": "IBM experts explaining AI, cloud, cyber security and data in plain language."
  },
  {
    "name": "Figma",
    "handle": "@Figma",
    "avatar": "https://yt3.ggpht.com/hpQ7ZiwllkzteQwrc_TSbuOeP7D9S0n6lVrHTuhCmfJI9wAhvqsIdWrXPj6jJnxkVkZMIy1A=s176-c-k-c0x00ffffff-no-rj",
    "subscribers": "802K subscribers",
    "lessons": 7,
    "courses": [
      "UI/UX Design Mastery"
    ],
    "about": "The official Figma channel: interface design, prototyping and design systems."
  },
  {
    "name": "Learn With Shopify",
    "handle": "@learnwithshopify",
    "avatar": "https://yt3.ggpht.com/U4Q-rEnL8QwLkbjt8HObVeT7W2X6lVe8X1r65k3JZri6uA0GPkxCPyoCBifjk3ByFD_audMFbmw=s176-c-k-c0x00ffffff-no-rj",
    "subscribers": "922K subscribers",
    "lessons": 7,
    "courses": [
      "Social Media Management & Brand Growth",
      "Brand Host, Media Presenter & Commercial Ambassador",
      "E-commerce Store Development & Operations"
    ],
    "about": "Shopify's own lessons on starting, running and growing an online business."
  },
  {
    "name": "Maven Analytics",
    "handle": "@MavenAnalytics",
    "avatar": "https://yt3.googleusercontent.com/s8DLnIjg5cO39mPfZTNbtc4y1h1miX2V8ZqUB4gvakASUTdo_qFNcCAo5bCHJWL72O6vk0J-ww=s176-c-k-c0x00ffffff-no-rj",
    "subscribers": null,
    "lessons": 6,
    "courses": [
      "Data Analytics & Business Intelligence",
      "Database Engineering & Administration",
      "Digital Business Analysis & Visual Intelligence"
    ],
    "about": "Hands-on data analytics training in Excel, SQL, Power BI and Tableau."
  },
  {
    "name": "Google (Grow with Google)",
    "handle": "@growwithgoogle",
    "avatar": "https://yt3.googleusercontent.com/2wrZdGoZcp6JeGIxiNO6lLfHjPgF8uTkUM1dURclf44qhuNouF6q8GPRuEpD2Ez0BmiLfL7cTg=s176-c-k-c0x00ffffff-no-rj",
    "subscribers": null,
    "lessons": 5,
    "courses": [
      "Data Analytics & Business Intelligence",
      "Cyber Security & Ethical Defense",
      "Full-Funnel Digital Marketing",
      "Search Engine Optimization (SEO)"
    ],
    "about": "Google's own free training: Grow with Google (formerly Google Digital Garage), Google Search Central and Google Ads."
  },
  {
    "name": "TEDx Talks",
    "handle": "@TEDx",
    "avatar": "https://yt3.ggpht.com/1gDPO-4YPWFErfn3yQBnv0yxpkmiud1m5CrorApkOqUYdNd9FrZQ9xB9C9VmDt4EsgArnlwqAQc=s176-c-k-c0x00ffffff-no-rj",
    "subscribers": "44.8M subscribers",
    "lessons": 5,
    "courses": [
      "B2B/B2C Lead Generation & Consultative Sales Pitch",
      "Digital Mindset, Discipline, Communication & Goal Setting",
      "Smart Online Learning & Navigating Digital Career Paths"
    ],
    "about": "Short, powerful talks from speakers around the world on mindset, focus and growth."
  },
  {
    "name": "Tech With Tim",
    "handle": "@TechWithTim",
    "avatar": "https://yt3.googleusercontent.com/ytc/AIdro_k15oXl74WcnpdL-uVBv6IHBgAfXEEnpUiS-IoEyV1auyY=s176-c-k-c0x00ffffff-no-rj",
    "subscribers": null,
    "lessons": 5,
    "courses": [
      "Data Analytics & Business Intelligence",
      "Applied AI Mastery",
      "Applied Data Science & Knowledge Discovery",
      "Cloud Computing & DevOps Engineering"
    ],
    "about": "Python, AI and programming tutorials for beginners and beyond."
  },
  {
    "name": "Fireship",
    "handle": "@Fireship",
    "avatar": "https://yt3.ggpht.com/3fPNbkf_xPyCleq77ZhcxyeorY97NtMHVNUbaAON_RBDH9ydL4hJkjxC8x_4mpuopkB8oI7Ct6Y=s176-c-k-c0x00ffffff-no-rj",
    "subscribers": "4.36M subscribers",
    "lessons": 4,
    "courses": [
      "Full Stack Software Engineering",
      "Database Engineering & Administration",
      "Cloud Computing & DevOps Engineering"
    ],
    "about": "Fast, fun explainers on programming, web frameworks and developer tools."
  },
  {
    "name": "CareerFoundry",
    "handle": "@careerfoundry",
    "avatar": "https://yt3.googleusercontent.com/P28pB2taeSTfrOpjY8vA-LBJtBWmdkS8UNlERHJUzDuG5z3gzkYXFBuMcBKCXfyd1yR6_45kkII=s176-c-k-c0x00ffffff-no-rj",
    "subscribers": null,
    "lessons": 4,
    "courses": [
      "UI/UX Design Mastery",
      "Data Analytics & Business Intelligence",
      "Digital Product Design"
    ],
    "about": "Career-change experts teaching UX, UI, data analytics and web development."
  },
  {
    "name": "Jesse Showalter",
    "handle": "@jesseshowalter",
    "avatar": "https://yt3.ggpht.com/cVPZMhEZR_Zqoa6M1R7TzMBnckcKdA-phCZcFhpaHy6Tu3YqkfDLpIw5c3EIQ6Xkruv55D_Vxg=s176-c-k-c0x00ffffff-no-rj",
    "subscribers": "445K subscribers",
    "lessons": 4,
    "courses": [
      "UI/UX Design Mastery",
      "Digital Product Design"
    ],
    "about": "A working designer teaching UI/UX, design principles and Figma."
  },
  {
    "name": "Slidebean",
    "handle": "@slidebean",
    "avatar": "https://yt3.ggpht.com/Nw9opgGPd6guYNxNnR1c__CLx9pi9xQ-U4Kpzu0-YyJVlxsglzBT5QIxOBJOWc3vqSttKJvTgw=s176-c-k-c0x00ffffff-no-rj",
    "subscribers": "743K subscribers",
    "lessons": 4,
    "courses": [
      "Advanced Business Registration & Corporate Entity Setup Sprints",
      "Business Operations, Planning, Pitch Deck & Scale Frameworks",
      "Digital Product Design"
    ],
    "about": "Startups, pitch decks and fundraising explained by people who build them."
  },
  {
    "name": "Think Media",
    "handle": "@ThinkMediaTV",
    "avatar": "https://yt3.googleusercontent.com/ytc/AIdro_lIxXpTkkck2o_PPlTttDIoyXZJTAxNbJN28Q4vv9cqb20=s176-c-k-c0x00ffffff-no-rj",
    "subscribers": null,
    "lessons": 4,
    "courses": [
      "Social Media Management & Brand Growth",
      "Brand Host, Media Presenter & Commercial Ambassador"
    ],
    "about": "Growing on YouTube, making better videos and building a personal brand."
  },
  {
    "name": "Khan Academy",
    "handle": "@khanacademy",
    "avatar": "https://yt3.googleusercontent.com/ytc/AIdro_l3GggKOWViCBpDs9APIsK6MHB2Mu-ECo5dUEU-Vay2gg=s176-c-k-c0x00ffffff-no-rj",
    "subscribers": "9.54M subscribers",
    "lessons": 1,
    "courses": [
      "Data Analytics & Business Intelligence"
    ],
    "about": "The free, world-class learning platform for maths, science and more."
  }
];
