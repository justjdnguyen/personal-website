import Image from "next/image";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import HomeNavbar from "./components/HomeNavbar";
import MarathonTracker from "./components/MarathonTracker";
import Reveal from "./components/Reveal";
import { getMarathonData } from "./lib/strava";
import { TRIPS, getTripCoverUrl } from "./photos/lib/trips";

export const revalidate = 1800;

const IMPACT_METRICS = [
  {
    figure: "−88%",
    detail: "Monthly container cost after migrating Amazon EKS workloads to ECS Fargate, saving 160+ engineering hours per quarter",
  },
  {
    figure: "−92%",
    detail: "Annual S3 audit logging spend ($180K to ~$15K/year) across 700+ PII/PHI buckets, cutting Wiz medium findings 80%",
  },
  {
    figure: "10,000+",
    detail: "Production IAM roles analyzed organization-wide, driving removal of 30% obsolete roles to reduce attack surface",
  },
];

const EXPERIENCES = [
  {
    role: "Software Engineer",
    company: "Visa",
    period: "June 2026 – Present",
    location: "Austin, TX",
    bullets: [
      "Building Visa’s new Finance Data Platform for revenue reporting and analytics, integrating 3+ source systems (MongoDB, Oracle, GraphQL APIs) with Python, SQL, and Spark",
      "Developed Python and SQL reconciliation suites comparing the legacy revenue analytics platform against the new platform across client hierarchies, dimension mappings, and financial measures",
      "Contributed to a centralized pricing data model (fact/dimension tables, surrogate keys, effective-dated records) linking fee schedules, billing lines, and product catalogs",
      "Monitor and troubleshoot production revenue pipelines on 2-hour cycles via Control-M, resolving Spark and SQL failures during month-end close",
    ],
    stack: ["Python", "SQL", "Apache Spark", "MongoDB", "Oracle", "GraphQL", "Control-M"],
  },
  {
    role: "Cloud Platform Engineer",
    company: "Tokio Marine HCC",
    period: "Jan 2025 – June 2026",
    location: "Houston, TX",
    bullets: [
      "Developed a multi-agent automation pipeline to detect, classify, remediate, and audit cloud security misconfigurations, with CI/CD-driven deployment, post-deploy validation, and automated audit artifacts",
      "Migrated containerized workloads from Amazon EKS to ECS with Fargate, delivering 88% lower monthly infrastructure costs and a 100% reduction in cluster management effort, saving 160+ engineering hours per quarter",
      "Designed an event-driven backend enabling CloudTrail object-level logging for 700+ S3 buckets containing PII/PHI, reducing Wiz medium findings by 80% and cutting audit logging costs from ~$180K to ~$15K/year",
      "Performed large-scale IAM role analysis across 10,000+ roles, identifying never-used roles and roles older than one year, and drove deletion of obsolete roles (30%) from production",
      "Built and scaled an automated metadata-enrichment service (AutoTag) deployed across the organization, applying standardized ownership and application tags to newly created resources through event-based processing",
    ],
    stack: ["AWS", "Python", "Terraform", "ECS Fargate", "EKS", "CloudTrail", "IAM", "Bedrock"],
  },
  {
    role: "Security Analyst I",
    company: "Tokio Marine HCC",
    period: "Mar 2024 – Dec 2024",
    location: "Houston, TX",
    bullets: [
      "Automated collection and normalization of security telemetry from third-party systems through scheduled jobs with validation and error handling, supporting continuous posture monitoring and remediation",
    ],
    stack: ["Python", "Security Telemetry", "Automation"],
  },
  {
    role: "Software Engineer Intern",
    company: "Tokio Marine HCC",
    period: "June 2023 – Aug 2023",
    location: "Houston, TX",
    bullets: [
      "Implemented RESTful API endpoints and extracted functionality from a legacy monolith into service-oriented components to enable incremental migration",
    ],
    stack: ["C#", "React", "Node.js", "SQL Server"],
  },
];

const SKILL_GROUPS = [
  {
    title: "Languages",
    items: [
      "Python",
      "Java",
      "C / C++",
      "JavaScript",
      "SQL (PostgreSQL, MySQL, SQL Server, Oracle)",
    ],
  },
  {
    title: "Data engineering",
    items: [
      "Apache Spark",
      "MongoDB",
      "GraphQL",
      "ETL / ELT pipelines",
      "Dimensional data modeling",
      "Control-M",
    ],
  },
  {
    title: "Frameworks & libraries",
    items: [
      "React & Next.js",
      "Node.js & Express",
      "Flask & FastAPI",
      "FastMCP",
      "Strands Agents",
    ],
  },
  {
    title: "Cloud & DevOps",
    items: [
      "AWS (ECS, EKS, IAM, S3, CloudTrail, Bedrock)",
      "Terraform",
      "CloudFormation",
      "Docker & Kubernetes",
      "GitHub Actions",
    ],
  },
];

const PREVIEW_ROLLS = TRIPS.slice(0, 3).map((t) => ({
  id: t.id,
  name: t.name,
  sub: t.sub,
  path: t.path,
  cover: getTripCoverUrl(t),
}));

export default async function Home() {
  const marathonData = await getMarathonData();

  return (
    <div className="min-h-dvh bg-[#0c0a08] text-white">
      <HomeNavbar />

      <main id="main-content">
        {/* Hero — Engineer first */}
        <section
          id="home"
          className="min-h-[100svh] flex items-center pt-24 pb-16 md:pt-28 md:pb-20"
        >
          <div className="max-w-6xl mx-auto px-6 md:px-10 w-full">
            <div className="grid md:grid-cols-[1.35fr_0.85fr] gap-12 md:gap-16 items-end">
              <div>
                <h1 className="enter-rise font-display text-[clamp(3.25rem,7.2vw,6.25rem)] leading-[0.94] tracking-[-0.02em] text-white mb-6">
                  Jimmy Nguyen
                </h1>

                <p
                  className="enter-rise text-[clamp(1.125rem,1.4vw,1.375rem)] leading-[1.55] text-[#e5e0d8] max-w-xl mb-8"
                  style={{ animationDelay: "90ms" }}
                >
                  Software Engineer at Visa in Austin, TX building global
                  finance data platforms with Python, SQL, and Spark. Previously
                  a Cloud Platform Engineer making AWS environments leaner and
                  safer.
                </p>

                <div
                  className="enter-rise flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-4"
                  style={{ animationDelay: "180ms" }}
                >
                  <a
                    href="https://drive.google.com/uc?export=download&id=1t7kVjWSQP6sHl9T4PWAx21dgvJX71ZvC"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto min-h-[46px] px-6 inline-flex items-center justify-center bg-[#c9a45a] text-[#0c0a08] text-[15px] font-medium rounded-sm hover:bg-[#d6b36b] hover:-translate-y-0.5 active:translate-y-0 transition-[background-color,transform] duration-200"
                  >
                    Download résumé
                  </a>
                  <div className="grid grid-cols-2 sm:contents gap-3">
                    <a
                      href="https://github.com/justjdnguyen"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[46px] px-5 inline-flex items-center justify-center bg-[#181512] text-white text-[15px] font-medium rounded-sm hover:bg-[#221e1a] hover:-translate-y-0.5 active:translate-y-0 transition-[background-color,transform] duration-200"
                    >
                      GitHub
                    </a>
                    <a
                      href="https://www.linkedin.com/in/jimmypdnguyen/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[46px] px-5 inline-flex items-center justify-center bg-[#181512] text-white text-[15px] font-medium rounded-sm hover:bg-[#221e1a] hover:-translate-y-0.5 active:translate-y-0 transition-[background-color,transform] duration-200"
                    >
                      LinkedIn
                    </a>
                  </div>
                </div>
              </div>

              {/* Editorial portrait — archival paper Polaroid with subtle rightward skew */}
              <div className="enter-rise" style={{ animationDelay: "140ms" }}>
                <div className="bg-[#f2f1ef] p-3.5 pb-6 rounded-[2px] md:rotate-[2deg] hover:rotate-0 transition-transform duration-500 ease-out">
                  <div className="relative aspect-[4/4.3] w-full overflow-hidden bg-[#1a1714]">
                    <Image
                      src="/profile.jpg"
                      alt="Jimmy Nguyen in Kyoto"
                      fill
                      priority
                      fetchPriority="high"
                      quality={85}
                      sizes="(max-width: 768px) 92vw, 380px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between pt-4 text-[14px] text-[#4f4840]">
                    <span>Austin, TX</span>
                    <span>B.Sc. Computer Science, UT Dallas</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Engineering impact numbers */}
        <section
          aria-labelledby="impact-heading"
          className="py-20 md:py-28"
        >
          <div className="max-w-6xl mx-auto px-6 md:px-10">
            <Reveal>
              <h2
                id="impact-heading"
                className="font-display text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[1.02] tracking-[-0.02em] text-white mb-12"
              >
                Selected impact
              </h2>
            </Reveal>

            <div className="grid md:grid-cols-3 gap-6">
              {IMPACT_METRICS.map((item, idx) => (
                <Reveal
                  key={item.figure}
                  delay={idx * 70}
                  className="bg-[#181512] p-7 md:p-8 flex flex-col justify-between"
                >
                  <p className="font-display text-[clamp(2.5rem,4vw,3.5rem)] leading-none text-white mb-5 tabular-nums">
                    {item.figure}
                  </p>
                  <p className="text-[16px] leading-[1.6] text-[#d4cfc8]">
                    {item.detail}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Experience */}
        <section
          id="experience"
          aria-labelledby="experience-heading"
          className="py-20 md:py-28"
        >
          <div className="max-w-6xl mx-auto px-6 md:px-10">
            <Reveal className="mb-12">
              <h2
                id="experience-heading"
                className="font-display text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[1.02] tracking-[-0.02em] text-white"
              >
                Work history
              </h2>
            </Reveal>

            <div className="space-y-8">
              {EXPERIENCES.map((exp, i) => (
                <Reveal key={`${exp.company}-${exp.role}`} delay={i * 60}>
                  <article className="bg-[#181512] p-7 md:p-9 transition-colors duration-200 hover:bg-[#1e1a16]">
                    <div className="grid md:grid-cols-[220px_1fr] gap-4 md:gap-10">
                      <div className="hidden md:block text-[14px] text-[#9e9890] space-y-1">
                        <p className="text-white font-medium text-[15px]">
                          {exp.company}
                        </p>
                        <p>{exp.period}</p>
                        <p>{exp.location}</p>
                      </div>

                      <div>
                        <h3 className="font-display text-[28px] leading-[1.1] text-white mb-2 md:mb-4">
                          {exp.role}
                        </h3>
                        <p className="md:hidden text-[15px] text-[#c9a45a] mb-4">
                          {exp.company} · {exp.period} · {exp.location}
                        </p>
                        <ul className="space-y-3 mb-6 max-w-[65ch]">
                          {exp.bullets.map((bullet, bi) => (
                            <li
                              key={bi}
                              className="text-[16px] leading-[1.6] text-[#dedad3]"
                            >
                              {bullet}
                            </li>
                          ))}
                        </ul>
                        <div className="flex flex-wrap gap-2">
                          {exp.stack.map((tech) => (
                            <span
                              key={tech}
                              className="px-3 py-1 bg-[#221e1a] text-[#d4cfc8] text-[13px] rounded-sm"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Projects & Education */}
        <section
          id="projects"
          aria-labelledby="projects-heading"
          className="py-20 md:py-28"
        >
          <div className="max-w-6xl mx-auto px-6 md:px-10">
            <Reveal className="mb-12">
              <h2
                id="projects-heading"
                className="font-display text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[1.02] tracking-[-0.02em] text-white"
              >
                Projects and education
              </h2>
            </Reveal>

            <div className="grid md:grid-cols-[1.45fr_1fr] gap-6">
              <Reveal className="bg-[#181512] p-7 md:p-9">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                  <h3 className="font-display text-[30px] leading-tight text-white">
                    Q Chat
                  </h3>
                  <span className="text-[14px] text-[#c9a45a]">
                    Multi-user Amazon Q CLI
                  </span>
                </div>
                <ul className="space-y-3 mb-6">
                  <li className="text-[16px] leading-[1.6] text-[#dedad3]">
                    Built a multi-user chat interface for Amazon Q CLI by
                    wrapping CLI execution behind a Node.js and Express service
                    and streaming responses to React over WebSockets
                  </li>
                  <li className="text-[16px] leading-[1.6] text-[#dedad3]">
                    Implemented per-user session isolation with 1-hour
                    idle-timeout cleanup and AWS SSO (IAM Identity Center)
                    authentication, including token-expiration monitoring and
                    proactive re-auth flows
                  </li>
                </ul>
                <div className="flex flex-wrap gap-2">
                  {["Node.js", "Express", "WebSockets", "React", "AWS SSO"].map(
                    (tech) => (
                      <span
                        key={tech}
                        className="px-3 py-1 bg-[#221e1a] text-[#d4cfc8] text-[13px] rounded-sm"
                      >
                        {tech}
                      </span>
                    )
                  )}
                </div>
              </Reveal>

              <Reveal delay={80} className="bg-[#181512] p-7 md:p-9 flex flex-col justify-between">
                <div>
                  <h3 className="font-display text-[30px] leading-tight text-white mb-2">
                    UT Dallas
                  </h3>
                  <p className="text-[16px] text-[#e5e0d8] mb-2">
                    The University of Texas at Dallas · B.Sc. Computer Science
                  </p>
                  <p className="text-[14px] text-[#9e9890]">
                    Aug 2020 – May 2024 · Richardson, TX
                  </p>
                </div>
                <p className="text-[15px] leading-[1.6] text-[#b5afa8] mt-8">
                  Writing production software since a sophomore computer science
                  class in 2017 — focused on reliable data systems, cloud
                  automation, and clean developer tools
                </p>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Technical Skills */}
        <section
          id="skills"
          aria-labelledby="skills-heading"
          className="py-20 md:py-28"
        >
          <div className="max-w-6xl mx-auto px-6 md:px-10">
            <Reveal className="mb-12">
              <h2
                id="skills-heading"
                className="font-display text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[1.02] tracking-[-0.02em] text-white"
              >
                Technical toolkit
              </h2>
            </Reveal>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {SKILL_GROUPS.map((group, idx) => (
                <Reveal
                  key={group.title}
                  delay={idx * 60}
                  className="bg-[#181512] p-7"
                >
                  <h3 className="font-display text-[24px] leading-tight text-white mb-5">
                    {group.title}
                  </h3>
                  <ul className="space-y-2.5">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="text-[15px] leading-[1.5] text-[#d4cfc8]"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Off the clock — 50/50 split: 35mm Darkroom & Austin Marathon Strava tracker */}
        <section
          aria-labelledby="side-heading"
          className="py-20 md:py-28"
        >
          <div className="max-w-6xl mx-auto px-6 md:px-10">
            <Reveal className="flex flex-wrap items-baseline justify-between gap-3 mb-10">
              <h2
                id="side-heading"
                className="font-display text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[1.02] tracking-[-0.02em] text-white"
              >
                Off the clock
              </h2>
              <span className="text-[14px] text-[#9e9890]">
                35mm film · Marathon training
              </span>
            </Reveal>

            <div className="grid lg:grid-cols-2 gap-6 items-stretch">
              {/* Left 50%: 35mm Film Darkroom */}
              <Reveal className="bg-[#161110] p-7 md:p-8 flex flex-col justify-between gap-7 h-full">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.08em] text-[#9e9890] mb-1">
                    35mm film
                  </p>
                  <h3 className="font-display text-[28px] md:text-[30px] leading-[1.08] tracking-[-0.02em] text-white mb-3">
                    The Darkroom
                  </h3>
                  <p className="text-[15px] leading-[1.6] text-[#d4cfc8]">
                    Snowboarding in Colorado and shooting 35mm film when I
                    travel
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {PREVIEW_ROLLS.map((roll) => (
                    <Link
                      key={roll.id}
                      href={roll.path}
                      className="group relative block overflow-hidden bg-[#0c0a08]"
                    >
                      <div className="relative aspect-[4/5] w-full overflow-hidden">
                        <Image
                          src={roll.cover}
                          alt={`${roll.name} 35mm film frame`}
                          fill
                          unoptimized
                          loading="lazy"
                          decoding="async"
                          sizes="(max-width: 1024px) 30vw, 175px"
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                        <div className="absolute inset-x-0 bottom-0 pt-6 pb-2 px-2.5 bg-gradient-to-t from-[#0c0a08]/80 to-transparent">
                          <span className="text-[12px] text-[#dedad3]">
                            {roll.name}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>

                <div>
                  <Link
                    href="/photos"
                    className="min-h-[46px] px-6 inline-flex items-center gap-3 bg-[#d93829] text-white text-[15px] font-medium rounded-sm hover:bg-[#e44636] hover:-translate-y-0.5 active:translate-y-0 transition-[background-color,transform] duration-200"
                  >
                    Enter the darkroom
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </Reveal>

              {/* Right 50%: Austin Marathon Strava Running Tracker */}
              <Reveal delay={70} className="h-full">
                <MarathonTracker data={marathonData} />
              </Reveal>
            </div>
          </div>
        </section>

        {/* Contact — email as display type */}
        <section
          id="contact"
          aria-labelledby="contact-heading"
          className="py-24 md:py-32"
        >
          <div className="max-w-6xl mx-auto px-6 md:px-10">
            <Reveal>
              <h2
                id="contact-heading"
                className="font-display text-[clamp(2.25rem,5vw,4rem)] leading-[1] tracking-[-0.02em] text-white mb-6"
              >
                Get in touch
              </h2>
              <a
                href="mailto:jimmynguyen2468@gmail.com"
                className="inline-block font-display text-[clamp(1.75rem,4.5vw,3.5rem)] leading-tight text-[#c9a45a] hover:text-white transition-colors break-all"
              >
                jimmynguyen2468@gmail.com
              </a>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="py-10 bg-[#120f0d]">
        <div className="max-w-6xl mx-auto px-6 md:px-10 flex flex-wrap items-center justify-between gap-4 text-[14px] text-[#9e9890]">
          <span>© 2027 Jimmy Nguyen · Austin, TX</span>
          <div className="flex items-center gap-6">
            <a
              href="https://github.com/justjdnguyen"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/jimmypdnguyen/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              LinkedIn
            </a>
            <a
              href="https://drive.google.com/uc?export=download&id=1t7kVjWSQP6sHl9T4PWAx21dgvJX71ZvC"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Résumé
            </a>
            <Link href="/photos" className="hover:text-white transition-colors">
              Darkroom
            </Link>
          </div>
        </div>
      </footer>

      <Analytics />
    </div>
  );
}
