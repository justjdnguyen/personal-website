import { AiFillLinkedin, AiFillGithub, AiOutlineDownload } from "react-icons/ai";
import {
  FaJava,
  FaPython,
  FaJs,
  FaHtml5,
  FaReact,
  FaNodeJs,
  FaDocker,
  FaGitAlt,
  FaAws,
  FaDatabase,
} from "react-icons/fa";
import {
  SiCplusplus,
  SiPostgresql,
  SiMysql,
  SiFlask,
  SiExpress,
  SiTailwindcss,
  SiTerraform,
  SiFirebase,
  SiVercel,
  SiNextdotjs,
  SiKubernetes,
  SiFastapi,
} from "react-icons/si";
import Image from "next/image";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import HomeNavbar from "./components/HomeNavbar";
import TypewriterRole from "./components/TypewriterRole";
import Reveal from "./components/Reveal";

const TICKER_ITEMS = [
  "Python", "AWS", "Terraform", "React", "Docker", "Node.js",
  "Kubernetes", "Next.js", "FastAPI", "CloudFormation", "CI/CD", "Flask",
  "PostgreSQL", "ECS", "EKS", "Bedrock", "IAM", "TypeScript",
];

const EXPERIENCES = [
  {
    title: "Software Engineer",
    company: "Visa",
    period: "Jun 2026 – Present",
    location: "Austin, TX",
    bullets: [
      "Working on the Finance Technology team to build a new platform for Visa's revenue reporting and analytics.",
    ],
    tags: ["Python", "SQL", "Spark", "Data Engineering"],
  },
  {
    title: "Cloud Platform Engineer",
    sub: "Associate Cloud Platform Engineer (Jan 2025 – Mar 2026)",
    company: "Tokio Marine HCC",
    period: "Jan 2025 – Jun 2026",
    location: "Houston, TX",
    bullets: [
      "Developed a multi-agent automation pipeline to detect, classify, remediate, and audit cloud security misconfigurations with CI/CD-driven deployments and automated audit artifact generation.",
      "Migrated containerized workloads from Amazon EKS to ECS with Fargate — 88% lower monthly costs, 100% reduction in cluster management effort, saving 160+ engineering hours per quarter.",
      "Designed event-driven backend automation for CloudTrail object-level logging across 700+ S3 buckets containing PII/PHI, reducing Wiz findings 80% and cutting audit logging costs ~92% ($180K → $15K/year).",
      "Analyzed 10,000+ IAM roles; drove deletion of 30% obsolete roles from production to reduce attack surface.",
      "Built and scaled AutoTag — an automated metadata-enrichment service applying ownership tags to newly created resources across the organization.",
    ],
    tags: ["Python", "AWS", "Terraform", "ECS", "EKS", "IAM", "CloudTrail"],
  },
  {
    title: "Security Analyst I",
    company: "Tokio Marine HCC",
    period: "Mar 2024 – Dec 2024",
    location: "Houston, TX",
    bullets: [
      "Built automation scripts to collect and transform security telemetry from third-party systems into normalized outputs for reporting and remediation workflows.",
      "Implemented recurring jobs with validation and error handling to support continuous posture monitoring.",
    ],
    tags: ["Python", "SIEM", "Security Automation", "Incident Response"],
  },
  {
    title: "Software Engineer Intern",
    company: "Tokio Marine HCC",
    period: "Jun 2023 – Aug 2023",
    location: "Houston, TX",
    bullets: [
      "Implemented RESTful API endpoints with request/response contracts, validation, and error handling.",
      "Extracted functionality from a legacy monolith into service-oriented components for incremental migration.",
      "Worked within an API-first architecture using backend proxy patterns to route and secure service calls.",
    ],
    tags: ["C#", "React", "Node.js", "SQL Server"],
  },
];

const SKILL_GROUPS = [
  {
    label: "Languages",
    skills: [
      { name: "Python", icon: <FaPython />, color: "#3776AB" },
      { name: "Java", icon: <FaJava />, color: "#007396" },
      { name: "C/C++", icon: <SiCplusplus />, color: "#00599C" },
      { name: "JavaScript", icon: <FaJs />, color: "#F7DF1E" },
      { name: "HTML/CSS", icon: <FaHtml5 />, color: "#E34F26" },
      { name: "SQL", icon: <FaDatabase />, color: "#336791" },
    ],
  },
  {
    label: "Frameworks",
    skills: [
      { name: "React", icon: <FaReact />, color: "#61DAFB" },
      { name: "Next.js", icon: <SiNextdotjs />, color: "#000" },
      { name: "Node.js", icon: <FaNodeJs />, color: "#339933" },
      { name: "Flask", icon: <SiFlask />, color: "#000" },
      { name: "FastAPI", icon: <SiFastapi />, color: "#009688" },
      { name: "Tailwind", icon: <SiTailwindcss />, color: "#38B2AC" },
    ],
  },
  {
    label: "Cloud & Infra",
    skills: [
      { name: "AWS", icon: <FaAws />, color: "#FF9900" },
      { name: "Terraform", icon: <SiTerraform />, color: "#7B42BC" },
      { name: "Docker", icon: <FaDocker />, color: "#2496ED" },
      { name: "Kubernetes", icon: <SiKubernetes />, color: "#326CE5" },
    ],
  },
  {
    label: "Tools",
    skills: [
      { name: "Git", icon: <FaGitAlt />, color: "#F05032" },
      { name: "Firebase", icon: <SiFirebase />, color: "#FFCA28" },
      { name: "Vercel", icon: <SiVercel />, color: "#000" },
      { name: "Express", icon: <SiExpress />, color: "#000" },
      { name: "PostgreSQL", icon: <SiPostgresql />, color: "#336791" },
      { name: "MySQL", icon: <SiMysql />, color: "#4479A1" },
    ],
  },
];

function HeroSection() {
  return (
    <section
      id="home"
      className="relative min-h-dvh flex flex-col justify-center overflow-hidden bg-white pt-16"
    >
      {/* Subtle grid */}
      <div
        className="absolute inset-0 opacity-[0.035] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(#0D0D0D 1px, transparent 1px), linear-gradient(90deg, #0D0D0D 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      {/* Floating ink blobs */}
      <div className="absolute top-1/4 right-1/4 w-96 h-96 rounded-full bg-stone-100 blur-3xl opacity-60 pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-64 h-64 rounded-full bg-stone-50 blur-2xl opacity-80 pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto px-6 w-full">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left: text */}
          <div className="fade-up">
            <p className="text-stone-500 text-sm tracking-[0.2em] uppercase mb-6 font-outfit">
              Austin, TX
            </p>

            <h1 className="font-cormorant font-light text-[clamp(3rem,8vw,6rem)] leading-[0.95] tracking-tight text-[#0D0D0D] mb-6">
              Jimmy
              <br />
              <span className="font-semibold italic">Nguyen</span>
            </h1>

            <div className="h-8 mb-8">
              <TypewriterRole />
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href="https://www.linkedin.com/in/jimmypdnguyen/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-5 py-2.5 bg-[#0D0D0D] text-white rounded-full text-sm font-outfit hover:bg-stone-800 hover:-translate-y-0.5 active:translate-y-0 transition-[background-color,transform] duration-200"
              >
                <AiFillLinkedin className="text-base" /> LinkedIn
              </a>
              <a
                href="https://github.com/justjdnguyen"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-5 py-2.5 border border-stone-200 text-[#0D0D0D] rounded-full text-sm font-outfit hover:border-stone-400 hover:-translate-y-0.5 active:translate-y-0 transition-[border-color,transform] duration-200"
              >
                <AiFillGithub className="text-base" /> GitHub
              </a>
              <a
                href="/Jimmy_Nguyen_Resume.pdf"
                download
                className="flex items-center gap-2 px-5 py-2.5 border border-stone-200 text-[#0D0D0D] rounded-full text-sm font-outfit hover:border-stone-400 hover:-translate-y-0.5 active:translate-y-0 transition-[border-color,transform] duration-200"
              >
                <AiOutlineDownload className="text-base" /> Résumé
              </a>
            </div>
          </div>

          {/* Right: photo */}
          <div
            className="flex justify-center md:justify-end fade-up"
            style={{ animationDelay: "120ms" }}
          >
            <div className="relative">
              <div className="absolute -inset-4 rounded-full border border-stone-200" />
              <div className="absolute -inset-8 rounded-full border border-stone-100" />
              <div className="w-56 h-56 md:w-72 md:h-72 rounded-full overflow-hidden ring-1 ring-stone-200">
                <Image
                  src="/profile.jpg"
                  alt="Jimmy Nguyen"
                  width={288}
                  height={288}
                  sizes="(max-width: 768px) 224px, 288px"
                  quality={82}
                  fetchPriority="high"
                  className="w-full h-full object-cover grayscale hover:grayscale-0 transition-[filter] duration-500"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function SkillTicker() {
  const doubled = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div className="overflow-hidden border-y border-stone-100 py-4 bg-stone-50/50">
      <div className="flex gap-10 animate-marquee whitespace-nowrap">
        {doubled.map((item, i) => (
          <span
            key={i}
            className="text-xs tracking-[0.22em] uppercase text-stone-500 font-outfit flex-shrink-0"
          >
            {item}
            <span className="ml-10 text-stone-300" aria-hidden="true">
              ·
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

function AboutSection() {
  return (
    <section id="about" className="py-28 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid md:grid-cols-[1fr_2fr] gap-8 md:gap-16 items-start">
          <Reveal>
            <p className="text-xs tracking-[0.22em] uppercase text-stone-500 font-outfit mb-4">
              About
            </p>
            <h2 className="font-cormorant text-[clamp(2.5rem,6vw,3.5rem)] font-light leading-tight text-[#0D0D0D]">
              Hey
              <br />
              there
              <span className="font-semibold italic">.</span>
            </h2>
          </Reveal>

          <div className="space-y-6">
            <Reveal delay={0.08}>
              <p className="font-outfit text-lg leading-relaxed text-stone-600">
                I&apos;m a{" "}
                <span className="text-[#0D0D0D] font-medium">
                  Software Engineer
                </span>{" "}
                at Visa in Austin, TX. I hold a B.Sc. in Computer Science from
                The University of Texas at Dallas and have been writing code
                since a sophomore class in 2017.
              </p>
            </Reveal>
            <Reveal delay={0.12}>
              <p className="font-outfit text-lg leading-relaxed text-stone-600">
                At Visa, I build software for global payments infrastructure.
                Before that, I spent two years as a cloud platform engineer —
                designing automation pipelines, migrating workloads, and making
                AWS environments cheaper, faster, and safer.
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <div className="pt-4 border-t border-stone-100">
                <p className="font-outfit text-stone-500 mb-4">
                  Outside of work: snowboarding and film photography.
                </p>
                <Link
                  href="/photos"
                  className="inline-flex items-center gap-2 text-sm text-[#0D0D0D] font-outfit border-b border-[#0D0D0D] pb-0.5 hover:translate-x-1 transition-transform duration-200"
                >
                  View photos
                  <svg
                    className="w-3.5 h-3.5"
                    viewBox="0 0 14 14"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M1 7h12M8 2l5 5-5 5"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

function ExperienceSection() {
  return (
    <section id="experience" className="py-28 bg-stone-50/60">
      <div className="max-w-6xl mx-auto px-6">
        <Reveal className="mb-16">
          <p className="text-xs tracking-[0.22em] uppercase text-stone-500 font-outfit mb-4">
            Experience
          </p>
          <h2 className="font-cormorant text-[clamp(2.5rem,6vw,3.5rem)] font-light text-[#0D0D0D]">
            Work
            <br />
            <span className="font-semibold italic">History</span>
          </h2>
        </Reveal>

        <div className="space-y-0">
          {EXPERIENCES.map((exp, i) => (
            <Reveal key={exp.title + exp.period} delay={i * 0.06}>
              <div className="group border-t border-stone-200 py-10 first:border-t-0 last:border-b last:border-stone-200 hover:translate-x-1 transition-transform duration-200">
                <div className="grid md:grid-cols-[200px_1fr] gap-3 md:gap-12">
                  <div className="hidden md:block">
                    <p className="font-outfit text-xs text-stone-500 mb-1 tracking-wide">
                      {exp.period}
                    </p>
                    <p className="font-outfit text-xs text-stone-500">
                      {exp.location}
                    </p>
                  </div>

                  <div>
                    <h3 className="font-cormorant text-2xl font-semibold text-[#0D0D0D] mb-0.5">
                      {exp.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mb-1">
                      <p className="font-outfit text-sm text-stone-600">
                        {exp.company}
                      </p>
                      <p className="md:hidden font-outfit text-xs text-stone-500">
                        {exp.period} · {exp.location}
                      </p>
                    </div>
                    {exp.sub && (
                      <p className="font-outfit text-xs text-stone-500 mb-4 italic">
                        {exp.sub}
                      </p>
                    )}
                    <ul className="space-y-2 mb-5 mt-3">
                      {exp.bullets.map((b, j) => (
                        <li
                          key={j}
                          className="flex gap-2.5 text-stone-600 font-outfit text-sm leading-relaxed"
                        >
                          <span className="mt-1.5 w-1 h-1 rounded-full bg-stone-400 flex-shrink-0" />
                          {b}
                        </li>
                      ))}
                    </ul>
                    <div className="flex flex-wrap gap-2">
                      {exp.tags.map((t) => (
                        <span
                          key={t}
                          className="px-2.5 py-0.5 text-xs font-outfit border border-stone-200 rounded-full text-stone-600"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Education */}
        <Reveal delay={0.08} className="pt-10 border-t border-stone-200">
          <div className="grid md:grid-cols-[200px_1fr] gap-3 md:gap-12">
            <div className="hidden md:block">
              <p className="font-outfit text-xs text-stone-500 mb-1 tracking-wide">
                Aug 2020 – May 2024
              </p>
              <p className="font-outfit text-xs text-stone-500">
                Richardson, TX
              </p>
            </div>
            <div>
              <p className="text-xs tracking-[0.18em] uppercase text-stone-500 font-outfit mb-2">
                Education
              </p>
              <h3 className="font-cormorant text-2xl font-semibold text-[#0D0D0D]">
                The University of Texas at Dallas
              </h3>
              <p className="font-outfit text-sm text-stone-600 mt-1">
                B.Sc. in Computer Science
              </p>
              <p className="md:hidden font-outfit text-xs text-stone-500 mt-1">
                Aug 2020 – May 2024 · Richardson, TX
              </p>
            </div>
          </div>
        </Reveal>

        {/* Project */}
        <Reveal delay={0.08} className="mt-10 pt-10 border-t border-stone-200">
          <div className="grid md:grid-cols-[200px_1fr] gap-3 md:gap-12">
            <div className="hidden md:block">
              <p className="text-xs tracking-[0.18em] uppercase text-stone-500 font-outfit">
                Projects
              </p>
            </div>
            <div>
              <p className="md:hidden text-xs tracking-[0.18em] uppercase text-stone-500 font-outfit mb-2">
                Projects
              </p>
              <h3 className="font-cormorant text-2xl font-semibold text-[#0D0D0D] mb-0.5">
                Q Chat
              </h3>
              <p className="font-outfit text-xs text-stone-500 italic mb-3">
                Node.js, Express, WebSockets, React, AWS
              </p>
              <ul className="space-y-2 mb-4">
                {[
                  "Built a multi-user chat interface for Amazon Q CLI by wrapping CLI execution behind a Node.js/Express service and streaming responses to React over WebSockets.",
                  "Implemented per-user session isolation and lifecycle management (1-hour idle timeout + auto-cleanup).",
                  "Designed auth/session handling with AWS SSO (IAM Identity Center), including token-expiration monitoring and proactive re-auth flows.",
                ].map((b, i) => (
                  <li
                    key={i}
                    className="flex gap-2.5 text-stone-600 font-outfit text-sm leading-relaxed"
                  >
                    <span className="mt-1.5 w-1 h-1 rounded-full bg-stone-400 flex-shrink-0" />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function SkillsSection() {
  return (
    <section id="skills" className="py-28 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <Reveal className="mb-16">
          <p className="text-xs tracking-[0.22em] uppercase text-stone-500 font-outfit mb-4">
            Skills
          </p>
          <h2 className="font-cormorant text-[clamp(2.5rem,6vw,3.5rem)] font-light text-[#0D0D0D]">
            Technical
            <br />
            <span className="font-semibold italic">Toolkit</span>
          </h2>
        </Reveal>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {SKILL_GROUPS.map((group, gi) => (
            <Reveal key={group.label} delay={gi * 0.06}>
              <h3 className="font-outfit text-xs tracking-[0.18em] uppercase text-stone-500 mb-5">
                {group.label}
              </h3>
              <div className="space-y-2">
                {group.skills.map((s) => (
                  <div
                    key={s.name}
                    className="flex items-center gap-3 group cursor-default hover:translate-x-1 transition-transform duration-200"
                  >
                    <span
                      className="text-lg transition-[filter] duration-500 grayscale group-hover:grayscale-0"
                      style={{ color: s.color }}
                      aria-hidden="true"
                    >
                      {s.icon}
                    </span>
                    <span className="font-outfit text-sm text-stone-600 group-hover:text-[#0D0D0D] transition-colors">
                      {s.name}
                    </span>
                  </div>
                ))}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function ContactSection() {
  return (
    <section
      id="contact"
      className="py-28 bg-[#0D0D0D] overflow-hidden relative"
    >
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      <div className="relative max-w-6xl mx-auto px-6 text-center">
        <Reveal>
          <p className="text-xs tracking-[0.22em] uppercase text-stone-400 font-outfit mb-6">
            Contact
          </p>
          <h2 className="font-cormorant font-light text-[clamp(3rem,7vw,5rem)] text-white leading-tight mb-8">
            Say
            <br />
            <span className="font-semibold italic">hello.</span>
          </h2>
          <p className="font-outfit text-stone-300 text-lg mb-12 max-w-xl mx-auto">
            Feel free to reach out — happy to connect about software, side
            projects, or anything interesting.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <a
            href="mailto:jimmynguyen2468@gmail.com"
            className="inline-flex items-center gap-3 px-6 py-4 bg-white text-[#0D0D0D] rounded-full font-outfit text-sm tracking-wide hover:bg-stone-100 hover:scale-[1.02] active:scale-[0.98] transition-[background-color,transform] duration-200 break-all text-center"
          >
            jimmynguyen2468@gmail.com
            <svg
              className="w-4 h-4"
              viewBox="0 0 14 14"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M1 7h12M8 2l5 5-5 5"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </Reveal>

        <Reveal delay={0.15} className="mt-12 flex justify-center gap-6">
          <a
            href="https://github.com/justjdnguyen"
            target="_blank"
            rel="noopener noreferrer"
            className="text-stone-400 hover:text-white hover:-translate-y-0.5 transition-[color,transform] duration-200 font-outfit text-sm"
          >
            GitHub
          </a>
          <span className="text-stone-600" aria-hidden="true">
            ·
          </span>
          <a
            href="https://www.linkedin.com/in/jimmypdnguyen/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-stone-400 hover:text-white hover:-translate-y-0.5 transition-[color,transform] duration-200 font-outfit text-sm"
          >
            LinkedIn
          </a>
          <span className="text-stone-600" aria-hidden="true">
            ·
          </span>
          <a
            href="/Jimmy_Nguyen_Resume.pdf"
            download
            className="text-stone-400 hover:text-white hover:-translate-y-0.5 transition-[color,transform] duration-200 font-outfit text-sm"
          >
            Résumé
          </a>
        </Reveal>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-[#0D0D0D] border-t border-stone-800 py-6">
      <div className="max-w-6xl mx-auto px-6 flex justify-between items-center">
        <p className="font-outfit text-xs text-stone-400">
          © {new Date().getFullYear()} Jimmy Nguyen
        </p>
        <p className="font-cormorant text-xs text-stone-400 italic">
          Austin, TX
        </p>
      </div>
    </footer>
  );
}

export default function Home() {
  return (
    <main className="bg-white">
      <HomeNavbar />
      <HeroSection />
      <SkillTicker />
      <AboutSection />
      <ExperienceSection />
      <SkillsSection />
      <ContactSection />
      <Footer />
      <Analytics />
    </main>
  );
}
