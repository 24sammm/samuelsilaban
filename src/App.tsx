import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import type { Variants } from "framer-motion";
import {
  experience,
  projects,
  recognitions,
  skillGroups,
  socialLinks,
} from "./data";
import type { Project } from "./data";
import LanyardBadge from "./components/ui/lanyard-badge";

const categories = ["All", "GIS", "Web", "Data", "IoT"] as const;
type FilterCategory = (typeof categories)[number];

const reveal: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const },
  },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

function Icon({
  name,
  className = "",
}: {
  name: "arrow" | "external" | "download" | "close" | "check" | "send";
  className?: string;
}) {
  const paths = {
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    external: <><path d="M14 4h6v6" /><path d="M10 14 20 4" /><path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6" /></>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5M12 15V3" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    check: <><path d="m5 12 4 4L19 6" /></>,
    send: <><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>,
  };

  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      {paths[name]}
    </svg>
  );
}

function updateGlow<T extends HTMLElement>(event: PointerEvent<T>) {
  const bounds = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--glow-x", `${event.clientX - bounds.left}px`);
  event.currentTarget.style.setProperty("--glow-y", `${event.clientY - bounds.top}px`);
}

function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.16 }}
      variants={{
        ...reveal,
        visible: {
          ...reveal.visible,
          transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const, delay },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

function Spotlight({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`spotlight ${className}`} onPointerMove={updateGlow}>
      {children}
    </div>
  );
}

function SectionHeading({
  index,
  label,
  title,
}: {
  index: string;
  label: string;
  title: string;
}) {
  return (
    <div className="section-heading">
      <span className="section-index">{index}</span>
      <div>
        <p className="eyebrow">{label}</p>
        <h2>{title}</h2>
      </div>
    </div>
  );
}

function ProjectCard({
  project,
  index,
  onSelect,
}: {
  project: Project;
  index: number;
  onSelect: (project: Project) => void;
}) {
  return (
    <motion.button
      type="button"
      className="project-card spotlight"
      layout
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      variants={reveal}
      exit={{ opacity: 0, y: 12, transition: { duration: 0.18 } }}
      onClick={() => onSelect(project)}
      onPointerMove={updateGlow}
      aria-label={`View details for ${project.name}`}
      whileHover={{ y: -7 }}
      transition={{ duration: 0.28 }}
    >
      <img className="project-image" src={project.image} alt={project.alt} />
      <span className="project-shade" />
      <span className="project-card-top">
        <span className="mono">PROJECT / {String(index + 1).padStart(2, "0")}</span>
        <span className="project-open"><Icon name="arrow" /></span>
      </span>
      <span className="project-card-copy">
        <span className="project-tags">
          {project.categories.map((category) => <span key={category}>{category}</span>)}
        </span>
        <span className="project-title">{project.name}</span>
        <span className="project-description">{project.description}</span>
      </span>
    </motion.button>
  );
}

function ProjectModal({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  return (
    <motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.2 }}
      onClick={onClose}
      role="presentation"
    >
      <motion.section
        className="project-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.98 }}
        transition={{ duration: reduceMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
        onClick={(event) => event.stopPropagation()}
      >
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close project details">
          <Icon name="close" />
        </button>
        <div className="modal-image-wrap">
          <img src={project.image} alt={project.alt} />
          <span className="mono modal-image-label">SELECTED WORK · {project.categories.join(" / ")}</span>
        </div>
        <div className="modal-content">
          <p className="eyebrow">Project overview</p>
          <h2 id="modal-title">{project.name}</h2>
          <p className="modal-description">{project.detail}</p>
          <div className="modal-detail-grid">
            <div>
              <p className="mono modal-label">FOCUS</p>
              <div className="modal-pills">
                {project.stack.map((item) => <span key={item}>{item}</span>)}
              </div>
            </div>
            <div>
              <p className="mono modal-label">HIGHLIGHTS</p>
              <ul className="modal-highlights">
                {project.highlights.map((item) => (
                  <li key={item}><Icon name="check" />{item}</li>
                ))}
              </ul>
            </div>
          </div>
          {(project.demo || project.repository) && (
            <div className="modal-links">
              {project.demo && <a href={project.demo} target="_blank" rel="noreferrer">Live demo <Icon name="external" /></a>}
              {project.repository && <a href={project.repository} target="_blank" rel="noreferrer">Repository <Icon name="external" /></a>}
            </div>
          )}
        </div>
      </motion.section>
    </motion.div>
  );
}

function ExperienceImageModal({
  image,
  onClose,
}: {
  image: { src: string; alt: string };
  onClose: () => void;
}) {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  return (
    <motion.div
      className="modal-backdrop experience-lightbox-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.2 }}
      onClick={onClose}
      role="presentation"
    >
      <motion.section
        className="experience-lightbox"
        role="dialog"
        aria-modal="true"
        aria-label={`Photo: ${image.alt}`}
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.98 }}
        transition={{ duration: reduceMotion ? 0 : 0.25 }}
        onClick={(event) => event.stopPropagation()}
      >
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close photo">
          <Icon name="close" />
        </button>
        <img src={image.src} alt={image.alt} />
        <p>{image.alt}</p>
      </motion.section>
    </motion.div>
  );
}

const workReasons = [
  {
    title: "Spatial & Analytical",
    description:
      "Turning geospatial and remote sensing data into clear, actionable visual insights.",
  },
  {
    title: "Data-Driven Design",
    description:
      "Building interactive dashboards that simplify complex datasets for real-world decisions.",
  },
  {
    title: "End-to-End Builder",
    description:
      "Delivering complete solutions from raw data processing to polished, production-ready web interfaces.",
  },
  {
    title: "Interactive & Dynamic",
    description:
      "Crafting responsive, fluid, and engaging user experiences across desktop and mobile.",
  },
  {
    title: "Research-Backed Rigor",
    description:
      "Methodical execution grounded in academic research, field validation, and clean architecture.",
  },
];

function FeatureIcon({ index }: { index: number }) {
  const gradientId = `why-chrome-${index}`;
  const artwork = [
    <>
      <circle cx="32" cy="32" r="21" />
      <path d="M11 32h42M32 11c7 7 11 14 11 21S39 46 32 53M32 11c-7 7-11 14-11 21s4 14 11 21M15 21h34M15 43h34" />
    </>,
    <>
      <path d="M12 52h40M17 46V34h8v12M29 46V22h8v24M41 46V13h8v33" />
      <path d="m15 25 12-8 9 4 14-11" />
      <circle cx="15" cy="25" r="2" /><circle cx="27" cy="17" r="2" /><circle cx="36" cy="21" r="2" /><circle cx="50" cy="10" r="2" />
    </>,
    <>
      <path d="m32 9 21 12v23L32 56 11 44V21L32 9Z" />
      <path d="m11 21 21 12 21-12M32 33v23M21 15l21 12M43 15 21 27" />
      <circle cx="32" cy="33" r="3" />
    </>,
    <>
      <rect x="7" y="12" width="38" height="29" rx="3" />
      <path d="M18 51h16M26 41v10M13 18h26M15 23h10M15 28h19" />
      <rect x="41" y="28" width="14" height="26" rx="3" />
      <path d="M46 33h4M47 49h2" />
    </>,
    <>
      <path d="M32 15c-8-6-17-6-24-3v34c8-3 16-3 24 3 8-6 16-6 24-3V12c-7-3-16-3-24 3Z" />
      <path d="M32 15v34M14 20c4-1 8-1 12 1M14 28c4-1 8-1 12 1M14 36c4-1 8-1 12 1M50 20c-4-1-8-1-12 1M50 28c-4-1-8-1-12 1M50 36c-4-1-8-1-12 1" />
      <circle cx="48" cy="14" r="7" />
      <path d="m53 19 5 5" />
    </>,
  ];

  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" fill="none">
      <defs>
        <linearGradient id={gradientId} x1="13" y1="10" x2="53" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff" />
          <stop offset=".35" stopColor="#aaaeb5" />
          <stop offset=".58" stopColor="#f4f4f4" />
          <stop offset="1" stopColor="#737780" />
        </linearGradient>
      </defs>
      <g
        stroke={`url(#${gradientId})`}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      >
        {artwork[index]}
      </g>
    </svg>
  );
}

function WhyWorkWithMe() {
  const [activeIndex, setActiveIndex] = useState(2);
  const [viewportWidth, setViewportWidth] = useState(() => window.innerWidth);
  const isMobile = viewportWidth <= 820;
  const reduceMotion = useReducedMotion();
  const carouselRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const cardStep = Math.min(520, Math.max(250, viewportWidth * 0.31));
  const offsets = [-cardStep, -cardStep / 2, 0, cardStep / 2, cardStep];
  const rotations = [-6, -3, 0, 3, 6];

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (!isMobile) return;
    const frame = window.requestAnimationFrame(() => {
      const carousel = carouselRef.current;
      const card = cardRefs.current[activeIndex];
      if (!carousel || !card) return;
      carousel.scrollTo({
        left: card.offsetLeft - (carousel.clientWidth - card.clientWidth) / 2,
        behavior: reduceMotion ? "auto" : "smooth",
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [activeIndex, isMobile, reduceMotion, viewportWidth]);

  return (
    <section className="why-section section-wrap" aria-labelledby="why-heading">
      <div className="why-heading">
        <div>
          <p className="eyebrow">HOW I APPROACH THE WORK</p>
          <h2 id="why-heading">Why work with me?</h2>
        </div>
        <p>Spatial insight, careful engineering, and thoughtful delivery—working together.</p>
      </div>
      <div className={`why-cards-stage${isMobile ? " is-mobile" : ""}`} ref={carouselRef}>
        {workReasons.map((reason, index) => {
          const isActive = activeIndex === index;
          return (
            <motion.button
              key={reason.title}
              ref={(element) => { cardRefs.current[index] = element; }}
              type="button"
              className={`why-card${isActive ? " is-active" : ""}`}
              style={{ zIndex: isActive ? 5 : index }}
              initial={{ opacity: 0, y: 18 }}
              animate={
                isMobile
                  ? { opacity: 1, x: 0, y: 0, rotate: 0, scale: isActive ? 1 : 0.97 }
                  : {
                      opacity: 1,
                      x: offsets[index],
                      y: isActive ? -22 : 20,
                      rotate: isActive ? 0 : rotations[index],
                      scale: isActive ? 1.1 : 0.91,
                    }
              }
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : {
                      type: "spring",
                      stiffness: 105,
                      damping: 18,
                      mass: 1.1,
                      delay: Math.min(Math.abs(index - activeIndex) * 0.055, 0.22),
                    }
              }
              onPointerMove={(event) => {
                if (event.pointerType !== "mouse") return;
                const bounds = event.currentTarget.getBoundingClientRect();
                event.currentTarget.style.setProperty(
                  "--pointer-x",
                  `${event.clientX - bounds.left}px`,
                );
                event.currentTarget.style.setProperty(
                  "--pointer-y",
                  `${event.clientY - bounds.top}px`,
                );
                setActiveIndex(index);
              }}
              onFocus={() => setActiveIndex(index)}
              onClick={() => setActiveIndex(index)}
              whileTap={{ scale: isActive ? 1.02 : 0.94 }}
              aria-pressed={isActive}
              aria-label={`${reason.title}. ${reason.description}`}
            >
              <span className="why-card-number mono">0{index + 1} / 05</span>
              <motion.span
                className="why-card-icon"
                animate={
                  isActive && !reduceMotion
                      ? { y: [0, -8, 0], rotate: [0, 2, 0] }
                    : { y: 0, rotate: 0 }
                }
                transition={
                  isActive && !reduceMotion
                      ? { duration: 4.6, repeat: Infinity, ease: "easeInOut" }
                    : { duration: 0.25 }
                }
              >
                <FeatureIcon index={index} />
              </motion.span>
              <span className="why-card-title">{reason.title}</span>
              <AnimatePresence mode="wait">
                {isActive && (
                  <motion.span
                    key="description"
                    className="why-card-description"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: reduceMotion ? 0 : 0.22 }}
                  >
                    {reason.description}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>
      <p className="why-mobile-hint mono">SWIPE TO EXPLORE</p>
    </section>
  );
}

function App() {
  const [activeFilter, setActiveFilter] = useState<FilterCategory>("All");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedExperienceImage, setSelectedExperienceImage] = useState<{ src: string; alt: string } | null>(null);
  const [activeNav, setActiveNav] = useState("home");
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();
  const visibleProjects = projects.filter((project) =>
    activeFilter === "All"
      ? true
      : project.categories.includes(activeFilter),
  );

  const handleNavClick = (id: string) => setActiveNav(id);
  const closeExperienceImage = useCallback(() => setSelectedExperienceImage(null), []);

  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="brand" href="#home" onClick={() => handleNavClick("home")} aria-label="Samuel Silaban home">
          <span className="brand-name">Samuel Silaban</span>
        </a>
        <nav className="main-nav" aria-label="Main navigation" onMouseLeave={() => setHoveredNav(null)}>
          {[
            ["about", "About"],
            ["projects", "Projects"],
            ["skills", "Skills"],
            ["experience", "Experience"],
            ["recognition", "Awards"],
          ].map(([id, label]) => (
            <a
              href={`#${id}`}
              key={id}
              className={activeNav === id ? "active" : ""}
              onClick={() => handleNavClick(id)}
              onMouseEnter={() => setHoveredNav(id)}
              onFocus={() => setHoveredNav(id)}
              onBlur={() => setHoveredNav(null)}
            >
              {label}
              {(hoveredNav ?? activeNav) === id && (
                <motion.span
                  className="nav-indicator"
                  layoutId="nav-indicator"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
            </a>
          ))}
        </nav>
        <div className="header-socials" aria-label="Social profiles">
          {[...socialLinks].reverse().map((link) => (
            <a
              href={link.href}
              key={link.label}
              target="_blank"
              rel="noreferrer"
              aria-label={link.label}
              title={link.label}
            >
              <img src={link.icon} alt="" aria-hidden="true" />
            </a>
          ))}
        </div>
      </header>

      <main>
        <section className="hero section-wrap" id="home">
          <div className="hero-copy">
            <motion.p
              className="eyebrow hero-eyebrow"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              GIS · DATA · DIGITAL EXPERIENCES
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              Samuel<br />
              <span>Silaban<span className="hero-period">.</span></span>
            </motion.h1>
            <motion.p
              className="hero-intro"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.7 }}
            >
              Mapping ideas into useful digital experiences through GIS, data, and thoughtful code.
            </motion.p>
            <motion.div
              className="hero-actions"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.52 }}
            >
              <a className="button button-primary" href="#projects">Explore my work <Icon name="arrow" /></a>
              <a className="button button-quiet" href="/assets/CV.Samuel%20Silaban.pdf" target="_blank" rel="noreferrer">
                Download CV <Icon name="download" />
              </a>
            </motion.div>
            <motion.div
              className="hero-meta"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.75 }}
            >
              <span className="availability">Available for GIS & code projects</span>
            </motion.div>
          </div>

          <div className="hero-art" aria-hidden="true" />
          <motion.div
            className="hero-lanyard-layer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              opacity: { duration: reduceMotion ? 0 : 0.35, delay: 0.08 },
            }}
          >
            <LanyardBadge
              className="lanyard-badge-scene"
              height="640px"
              cardWidth={220}
              anchorX={0.73}
              flipButton={false}
              title="Samuel Silaban"
              subtitle="GIS & WEB DEVELOPER · UPI"
              name="Samuel Silaban"
              role="GIS / WEB DEVELOPER"
              strapText="Samuel Silaban"
              strapLabel="GIS / WEB / SPATIAL DATA"
              strapColor="#741b36"
              inkColor="#ffe3e9"
              cardColor="#eee8dd"
              front={
                <div className="lanyard-pass-front">
                  <div className="lanyard-pass-header">
                    <span className="lanyard-pass-monogram">SS</span>
                    <span className="lanyard-pass-kicker mono">UNIVERSITAS PENDIDIKAN INDONESIA<small>PROFILE / GIS & WEB</small></span>
                  </div>
                  <img className="lanyard-pass-photo" src="/assets/samuelsilaban.png" alt="Samuel Silaban" />
                  <div className="lanyard-pass-name">
                    <span>Samuel</span>
                    <span>Silaban</span>
                  </div>
                  <span className="lanyard-pass-role"><i />GIS & WEB DEVELOPER</span>
                  <span className="lanyard-pass-footer mono"><span>SPATIAL DATA · DIGITAL EXPERIENCES</span><b>UPI</b></span>
                </div>
              }
              back={
                <div className="lanyard-pass-back">
                  <span className="lanyard-back-kicker mono">SAMUEL SILABAN · PROFILE</span>
                  <span className="lanyard-back-heading">FIELD<br />NOTES</span>
                  <div className="lanyard-back-details">
                    <div className="lanyard-back-item">
                      <span className="mono">FOCUS</span>
                      <strong>GIS & Spatial Analysis<br />Interactive WebGIS</strong>
                    </div>
                    <div className="lanyard-back-item">
                      <span className="mono">STACK</span>
                      <strong>ArcGIS Pro · Leaflet<br />React · Python</strong>
                    </div>
                    <div className="lanyard-back-item">
                      <span className="mono">BASE</span>
                      <strong>Serang, Banten</strong>
                    </div>
                  </div>
                  <span className="lanyard-back-footer mono">GIS / WEB / SPATIAL DATA</span>
                </div>
              }
            />
          </motion.div>
          <a className="scroll-cue mono" href="#about">SCROLL TO EXPLORE <span>↓</span></a>
        </section>

        <WhyWorkWithMe />

        <section className="intro-section section-wrap" id="about">
          <Reveal className="intro-kicker"><span className="eyebrow">A LITTLE ABOUT ME</span><span className="mono">01 — 05</span></Reveal>
          <Reveal className="intro-statement">
            I turn <span className="accent-text">spatial data</span> into clear, useful digital experiences.
          </Reveal>
          <div className="about-row">
            <Reveal className="about-portrait-wrap">
              <img src="/assets/sam2.jpeg" alt="Samuel Silaban" className="about-portrait" />
              <span className="portrait-caption mono">SAMUEL SILABAN · GIS & FULL-STACK</span>
            </Reveal>
            <Reveal className="about-details" delay={0.1}>
              <p className="eyebrow">THE PERSON BEHIND THE MAP</p>
              <h2>Curiosity, coordinates<br />& a little bit of code.</h2>
              <p>I’m Samuel, a GIS and full-stack developer turning spatial data into clear, useful digital experiences through remote sensing, spatial analysis, and interactive web mapping.</p>
              <p className="muted-copy">My work spans mangrove and blue carbon research, maritime data, and web development through experiences with BMKG, KKP, and DELOS.</p>
              <div className="about-facts">
                <span><i>01</i> Spatial analysis</span>
                <span><i>02</i> Web mapping</span>
                <span><i>03</i> Meaningful data</span>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="projects-section section-wrap" id="projects">
          <Reveal className="section-topline"><SectionHeading index="02" label="A FEW THINGS I’VE MADE" title="Selected work." /><p>Different problems. One common thread: making information useful.</p></Reveal>
          <div className="filter-row">
            <span className="mono">FILTER BY DISCIPLINE</span>
            <div className="filter-tabs" role="tablist" aria-label="Filter projects by discipline">
              {categories.map((category) => (
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeFilter === category}
                  className={activeFilter === category ? "filter-tab selected" : "filter-tab"}
                  onClick={() => setActiveFilter(category)}
                  key={category}
                >
                  {activeFilter === category && <motion.span className="filter-indicator" layoutId="filter-indicator" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                  <span>{category}</span>
                </button>
              ))}
            </div>
          </div>
          <motion.div className="project-grid">
            <AnimatePresence mode="popLayout">
              {visibleProjects.map((project) => (
                <ProjectCard
                  key={project.name}
                  project={project}
                  index={projects.indexOf(project)}
                  onSelect={setSelectedProject}
                />
              ))}
            </AnimatePresence>
          </motion.div>
          <div className="projects-footnote mono"><span>{String(visibleProjects.length).padStart(2, "0")} PROJECTS</span><span>CLICK A PROJECT TO EXPLORE ↗</span></div>
        </section>

        <section className="skills-section section-wrap" id="skills">
          <Reveal className="section-topline"><SectionHeading index="03" label="TOOLS OF THE TRADE" title="Skills & toolkit." /><p>A practical mix of geospatial tools, code, and ways to make the two work together.</p></Reveal>
          <motion.div className="skills-grid" variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.15 }}>
            {skillGroups.map((group, index) => (
              <motion.div key={group.title} variants={reveal}>
                <Spotlight className="skill-card">
                  <div className="skill-card-top"><span className="mono">TOOLKIT / 0{index + 1}</span></div>
                  <h3>{group.title}</h3>
                  <p>{group.description}</p>
                  <div className="skill-tool-grid">
                    {group.tools.map((tool) => (
                      <div className="skill-tool" key={tool.name}>
                        <div className="skill-logo-wrap">
                          <img src={tool.logo} alt={`${tool.name} logo`} loading="lazy" />
                        </div>
                        <span>{tool.name}</span>
                      </div>
                    ))}
                  </div>
                  <div className="skill-methods">
                    {group.methods.map((method) => <span key={method}>{method}</span>)}
                  </div>
                </Spotlight>
              </motion.div>
            ))}
          </motion.div>
        </section>

        <section className="experience-section section-wrap" id="experience">
          <Reveal className="section-topline"><SectionHeading index="04" label="WHERE I’VE BEEN" title="Experience." /><p>Learning by doing—across research, maritime information, and the web.</p></Reveal>
          <div className="experience-list">
            {experience.map((item, index) => (
              <Reveal key={`${item.period}-${item.organization}`} className="experience-entry" delay={index * 0.04}>
                <div className="experience-period mono">{item.period}</div>
                <div className="experience-copy">
                  <div className="experience-title-row"><h3>{item.role}</h3>{item.logo && <img src={item.logo} alt={`${item.organization} logo`} loading="lazy" />}</div>
                  <p className="experience-org">{item.organization}</p>
                  {item.description.map((paragraph) => <p className="experience-description" key={paragraph}>{paragraph}</p>)}
                  {item.bullets && <ul>{item.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>}
                  {item.images && (
                    <>
                      <p className="experience-gallery-hint mono">CLICK A PHOTO TO VIEW IT LARGER</p>
                      <div className="experience-gallery">
                        {item.images.map((image) => (
                          <button
                            type="button"
                            className="experience-gallery-action"
                            key={image.src}
                            onClick={() => setSelectedExperienceImage(image)}
                            aria-label={`View larger photo: ${image.alt}`}
                          >
                            <img src={image.src} alt={image.alt} loading="lazy" />
                            <span>VIEW PHOTO ↗</span>
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
                <span className="experience-number mono">0{index + 1}</span>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="recognition-section section-wrap" id="recognition">
          <Reveal className="section-topline">
            <SectionHeading index="05" label="MILESTONES & RECOGNITION" title="Awards & certificates." />
            <p>Selected milestones from research, competition, internship, and campus life.</p>
          </Reveal>
          <div className="recognition-grid">
            {recognitions.map((item, index) => (
              <Reveal key={item.image} delay={index * 0.05}>
                <button
                  className="recognition-card"
                  type="button"
                  onClick={() => item.format === "pdf"
                    ? window.open(item.image, "_blank", "noopener,noreferrer")
                    : setSelectedExperienceImage({ src: item.image, alt: item.alt })}
                  aria-label={`${item.format === "pdf" ? "Open" : "View"} certificate: ${item.title}`}
                >
                  <span className="recognition-image-wrap">
                    {item.format === "pdf" ? (
                      <span className="recognition-pdf-preview" aria-hidden="true">
                        <b>PDF</b>
                        <span className="mono">PYTHON CERTIFICATE</span>
                        <small>OPEN DOCUMENT ↗</small>
                      </span>
                    ) : (
                      <img src={item.image} alt="" loading="lazy" />
                    )}
                    <span className="recognition-view mono">VIEW CERTIFICATE <Icon name="arrow" /></span>
                  </span>
                  <span className="recognition-copy">
                    <span className="recognition-meta mono"><span>{item.year}</span><span>0{index + 1}</span></span>
                    <span className="recognition-title">{item.title}</span>
                    <span className="recognition-issuer">{item.issuer}</span>
                    <span className="recognition-note">{item.note}</span>
                  </span>
                </button>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="contact-section section-wrap" id="contact">
          <Reveal className="contact-inner">
            <div className="contact-left">
              <span className="eyebrow">HAVE SOMETHING IN MIND?</span>
              <h2>Let’s make<br />something<br /><span>meaningful.</span></h2>
              <p>Have a project, an idea, or just want to say hello? I’d love to hear from you.</p>
              <a className="contact-email" href="mailto:silabansamuel59@gmail.com">silabansamuel59@gmail.com <Icon name="arrow" /></a>
            </div>
            <form
              className="contact-form"
              action="https://formsubmit.co/silabansamuel59@gmail.com"
              method="POST"
              acceptCharset="UTF-8"
            >
              <input type="hidden" name="_subject" value="New message from Samuel portfolio" />
              <input type="hidden" name="_captcha" value="false" />
              <input type="hidden" name="_template" value="table" />
              <label htmlFor="name">Your name</label>
              <input id="name" name="name" type="text" autoComplete="name" placeholder="How should I call you?" required />
              <label htmlFor="email">Your email</label>
              <input id="email" name="_replyto" type="email" autoComplete="email" placeholder="you@example.com" required />
              <label htmlFor="message">A little about your project</label>
              <textarea id="message" name="message" placeholder="Tell me what you’re thinking..." rows={4} required />
              <button type="submit" className="button button-primary">
                Send a message <Icon name="send" />
              </button>
              <p className="form-note">Your message will be sent directly to Samuel.</p>
            </form>
          </Reveal>
        </section>
      </main>

      <footer className="site-footer section-wrap">
        <a className="brand footer-brand" href="#home"><span className="brand-name">SAMUEL<br />SILABAN</span></a>
        <span className="footer-note mono">SAMUEL SILABAN · © {new Date().getFullYear()}</span>
        <div className="footer-links">
          {socialLinks.map((link) => (
            <a
              className="footer-social-icon"
              href={link.href}
              key={link.label}
              target="_blank"
              rel="noreferrer"
              aria-label={link.label}
              title={link.label}
            >
              <img src={link.icon} alt="" aria-hidden="true" loading="lazy" />
            </a>
          ))}
          <a href="#home">Back to top ↑</a>
        </div>
      </footer>

      <AnimatePresence>
        {selectedExperienceImage && (
          <ExperienceImageModal
            image={selectedExperienceImage}
            onClose={closeExperienceImage}
          />
        )}
        {selectedProject && (
          <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
