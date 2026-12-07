export type ProjectCategory = "GIS" | "Web" | "Data" | "IoT";

export interface Project {
  name: string;
  description: string;
  image: string;
  alt: string;
  categories: ProjectCategory[];
  stack: string[];
  detail: string;
  highlights: string[];
  demo?: string;
  repository?: string;
}

export const projects: Project[] = [
  {
    name: "W-Dose",
    description:
      "Automatic pH dosing device integrated with a website for remote monitoring and control.",
    image: "/assets/IoT.jpeg",
    alt: "W-Dose automatic pH dosing device",
    categories: ["IoT", "Web"],
    stack: ["IoT", "Web Development"],
    detail:
      "An automatic pH dosing device connected to a web interface, bringing monitoring and remote control together in one project.",
    highlights: ["Automatic pH dosing", "Remote monitoring", "Web-based control"],
  },
  {
    name: "SITARUM",
    description:
      "Sistem Titik Alokasi & Ruang Umum, Perikanan, Swasta Maritim.",
    image: "/assets/Sitarum3.png",
    alt: "SITARUM maritime allocation system",
    categories: ["GIS", "Web"],
    stack: ["GIS", "Maritime Data"],
    detail:
      "A maritime allocation and spatial information project developed to support the presentation of maritime locations and public, fisheries, and private-use areas.",
    highlights: ["Maritime spatial information", "Interactive map", "BMKG internship project"],
  },
  {
    name: "Dismap",
    description: "WebGIS for disaster mitigation in the Banten region.",
    image: "/assets/dismap.png",
    alt: "Dismap disaster mitigation WebGIS",
    categories: ["GIS", "Web"],
    stack: ["WebGIS", "Disaster Mitigation"],
    detail:
      "A regional WebGIS concept for presenting spatial information related to disaster mitigation in Banten.",
    highlights: ["Regional WebGIS", "Disaster mitigation", "Spatial information"],
  },
  {
    name: "FishSight",
    description:
      "A web dashboard visualizing fisheries production to support sustainable marine resource management.",
    image: "/assets/fishsight.png",
    alt: "FishSight fisheries production dashboard",
    categories: ["Data", "Web"],
    stack: ["Dashboard", "Data Visualization"],
    detail:
      "A web-based visualization dashboard for fisheries production data, designed to make information easier to explore for sustainable marine resource management.",
    highlights: ["Fisheries production data", "Web dashboard", "Data visualization"],
  },
  {
    name: "Seaweed Potential",
    description:
      "A GIS study that turns spatial data into meaningful insight about seaweed potential.",
    image: "/assets/PotensiSeaweed.png",
    alt: "Seaweed potential GIS analysis",
    categories: ["GIS", "Data"],
    stack: ["GIS", "Spatial Data", "Analysis"],
    detail:
      "A spatial study visualizing seaweed potential and translating geospatial information into a clearer research view.",
    highlights: ["Spatial data", "GIS study", "Research visualization"],
  },
  {
    name: "AWS Insight",
    description:
      "A BMKG internship project developed to support meteorological information.",
    image: "/assets/Aws.png",
    alt: "AWS Insight BMKG project",
    categories: ["Data", "Web"],
    stack: ["BMKG", "Data", "Web"],
    detail:
      "A project created during the BMKG maritime meteorology internship to support the delivery of information from BMKG.",
    highlights: ["BMKG internship project", "Information support", "Project documentation"],
  },
];

export interface Recognition {
  title: string;
  issuer: string;
  year: string;
  note: string;
  image: string;
  alt: string;
  format?: "pdf";
}

export const recognitions: Recognition[] = [
  {
    title: "Conference Presenter",
    issuer: "Indonesian Conference of Maritime · UPI",
    year: "2025",
    note: "Pemakalah · INCOMA 2025",
    image: "/assets/(138-217) Pemakalah INCOMA 2025.zip - 123.png",
    alt: "INCOMA 2025 presenter certificate for Samuel Silaban",
  },
  {
    title: "4th Place · ASIK V",
    issuer: "Ajang Kompetisi Sistem Informasi Kelautan · UPI",
    year: "2025",
    note: "Team achievement · 27 November 2025",
    image: "/assets/4th ASIK.png",
    alt: "ASIK V fourth place certificate listing Samuel Silaban and teammates",
  },
  {
    title: "KKP Internship Program",
    issuer: "Ministry of Marine Affairs and Fisheries",
    year: "2026",
    note: "Program completion · February–May 2026",
    image: "/assets/Sertifikat KKP.jpeg",
    alt: "KKP internship completion certificate for Samuel Silaban",
  },
  {
    title: "Commission IV Representative Council",
    issuer: "HIMATASKA · UPI Serang",
    year: "2024–2025",
    note: "Organization service recognition",
    image: "/assets/SertifHimpunan.jpg",
    alt: "HIMATASKA Representative Council certificate for Samuel Silaban",
  },
  {
    title: "Python Certificate",
    issuer: "TheCampster",
    year: "2025",
    note: "Python course certificate · PDF",
    image: "/assets/Serti_python_Samuel Silaban.pdf",
    alt: "Python certificate issued through TheCampster",
    format: "pdf",
  },
];

export interface SkillTool {
  name: string;
  logo: string;
}

export interface SkillGroup {
  title: string;
  description: string;
  tools: SkillTool[];
  methods: string[];
}

export const skillGroups: SkillGroup[] = [
  {
    title: "GIS & spatial analysis",
    description: "Making complex places easier to understand.",
    tools: [
      {
        name: "ArcGIS Pro",
        logo: "https://www.arcgis.com/sharing/rest/content/items/ab9bcb8eb2394b61a12d6dc6c4cc6590/data",
      },
      {
        name: "Google Earth Pro",
        logo: "https://commons.wikimedia.org/wiki/Special:FilePath/Google%20Earth%20Icon.png",
      },
      {
        name: "RStudio",
        logo: "https://commons.wikimedia.org/wiki/Special:FilePath/RStudio%20logo%20flat.svg",
      },
      {
        name: "Leaflet",
        logo: "https://raw.githubusercontent.com/Leaflet/Leaflet/main/logo.svg",
      },
    ],
    methods: [
      "Remote Sensing",
      "Spatial Analysis",
      "Mangrove Analysis",
      "Oceanography Analysis",
      "Blue Carbon",
    ],
  },
  {
    title: "Programming & product",
    description: "Building tools and interfaces around real-world data.",
    tools: [
      {
        name: "Python",
        logo: "https://www.python.org/static/opengraph-icon-200x200.png",
      },
      {
        name: "JavaScript",
        logo: "https://upload.wikimedia.org/wikipedia/commons/6/6a/JavaScript-logo.png",
      },
      {
        name: "HTML / CSS",
        logo: "https://www.w3.org/html/logo/downloads/HTML5_Logo_512.png",
      },
      {
        name: "React",
        logo: "https://upload.wikimedia.org/wikipedia/commons/a/a7/React-icon.svg",
      },
      {
        name: "Leaflet",
        logo: "https://raw.githubusercontent.com/Leaflet/Leaflet/main/logo.svg",
      },
      {
        name: "Arduino",
        logo: "https://upload.wikimedia.org/wikipedia/commons/8/87/Arduino_Logo.svg",
      },
      {
        name: "MySQL",
        logo: "https://www.mysql.com/common/logos/logo-mysql-170x115.png",
      },
      {
        name: "C++",
        logo: "https://upload.wikimedia.org/wikipedia/commons/1/18/ISO_C%2B%2B_Logo.svg",
      },
      {
        name: "GitHub",
        logo: "https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png",
      },
    ],
    methods: [
      "Web Development",
      "Full-Stack Development",
      "Data Visualization",
      "Interactive Mapping",
      "IoT Development",
    ],
  },
];

export interface Experience {
  period: string;
  role: string;
  organization: string;
  description: string[];
  bullets?: string[];
  logo?: string;
  images?: { src: string; alt: string }[];
}

export const experience: Experience[] = [
  {
    period: "Aug 2026 — Present",
    role: "Intern",
    organization: "Stasiun Meteorologi Maritim Kelas I Merak · BMKG",
    description: [
      "Currently undertaking an internship, contributing to GIS research and analysis projects.",
      "Building the SITARUM website and AWS Insight to support information from BMKG.",
    ],
    logo: "https://geof.bmkg.go.id/webdc3/wpid-logo_bmkg1.png",
    images: [
      { src: "/assets/samBMKG.jpeg", alt: "Samuel during BMKG internship" },
      { src: "/assets/ourteam.jpg", alt: "Samuel with his team during his BMKG internship" },
      { src: "/assets/aws1.png", alt: "BMKG internship activity" },
      { src: "/assets/Aws.png", alt: "BMKG internship documentation" },
      { src: "/assets/sitarumlanding.png", alt: "SITARUM landing page project" },
      { src: "/assets/sitarumpeta.png", alt: "SITARUM project map" },
    ],
  },
  {
    period: "Feb 2026 — Jun 2026",
    role: "Intern",
    organization: "BPPSDM, Ministry of Marine Affairs and Fisheries (KKP)",
    description: [
      "Jl. Medan Merdeka Timur No. 16, Central Jakarta, DKI Jakarta 10110 (Gedung Mina Bahari III, 6th floor).",
    ],
    bullets: [
      "Analyzed mangrove carbon stocks along the North Coast of Java using GIS and remote sensing over the 2013–2025 period.",
      "Prepared a journal article based on temporal analysis of mangrove carbon stocks for 2020–2025.",
      "Supported ITB doctoral research through remote-sensing-based mangrove carbon stock data processing and analysis.",
    ],
    logo: "https://www.kkp.go.id/assets/brand/logo.png",
    images: [
      { src: "/assets/kkpSam.jpeg", alt: "Samuel with his team during his KKP internship" },
      { src: "/assets/samKKP.jpeg", alt: "Samuel during KKP internship" },
      { src: "/assets/samKKP1.jpeg", alt: "KKP internship documentation" },
      { src: "/assets/KKPJurnal.png", alt: "KKP journal documentation" },
      { src: "/assets/Stokarbon.png", alt: "Mangrove carbon stock analysis" },
    ],
  },
  {
    period: "Oct 2025 — Dec 2025",
    role: "Web Consultant & Developer",
    organization: "DELOS · Part-time · Remote",
    description: [
      "Jl. Malabar, Guntur, South Jakarta.",
      "Customized a Squarespace website with HTML, CSS, and JavaScript to improve responsiveness and user experience.",
    ],
    logo: "https://images.squarespace-cdn.com/content/v1/68e371360b8c5c50a36b942d/a81b7202-ea15-4176-b0f5-68986fab787b/Delos+Logo_with+Subtitle.png",
    images: [{ src: "/assets/Delos.png", alt: "DELOS website project" }],
  },
  {
    period: "2024 — 2025",
    role: "Active Member",
    organization:
      "HIMATASKA · Marine Information Systems Student Association, UPI Serang",
    description: [
      "Served as a member of Commission IV on the HIMATASKA representative council and took part in academic activities and soft-skill development in marine studies.",
    ],
  },
];

export const socialLinks = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/24sammm_/",
    icon: "https://cdn.simpleicons.org/instagram/FFFFFF",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/samuelsilaban/",
    icon: "https://upload.wikimedia.org/wikipedia/commons/c/ca/LinkedIn_logo_initials.png",
  },
  {
    label: "GitHub",
    href: "https://github.com/24sammm",
    icon: "https://cdn.simpleicons.org/github/FFFFFF",
  },
];
