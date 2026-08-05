import ModuleBar from "./ModuleBar";
import type { Stage } from "../lib/revealSequence";

interface InnovationProject {
  name: string;
  category: string;
  status: string;
  summary: string;
  need: string;
  action: string;
  href: string;
  external?: boolean;
}

const PROJECTS: InnovationProject[] = [
  {
    name: "Packless",
    category: "Adult Community Technology",
    status: "Active development",
    summary:
      "A safety-minded platform for verified adults seeking community, friendship, local discovery, and more intentional connections.",
    need: "Seeking community insight, strategic partners, early supporters, and aligned investors.",
    action: "View Packless case study",
    href: "/packless",
  },
  {
    name: "Canary",
    category: "Online Community Safety",
    status: "Concept and safety framework",
    summary:
      "A community protection system designed to help moderators recognize grooming patterns, escalating risk, and harmful behavior earlier.",
    need: "Seeking child-safety experts, platform partners, technical collaborators, and mission-aligned investors.",
    action: "Request the project brief",
    href: "mailto:hello@walkerriley.digital?subject=Canary%20Project%20Interest",
  },
  {
    name: "Blueprint Reentry",
    category: "Reentry and Opportunity",
    status: "Concept validation",
    summary:
      "A guided reentry platform connecting people with employment, housing, education, documents, and practical next steps after incarceration.",
    need: "Seeking reentry organizations, workforce partners, lived-experience advisors, and social-impact investors.",
    action: "Request the project brief",
    href: "mailto:hello@walkerriley.digital?subject=Blueprint%20Reentry%20Project%20Interest",
  },
  {
    name: "Justice LenZ",
    category: "Justice Transparency",
    status: "Research and framework",
    summary:
      "A nonpartisan transparency concept for organizing public justice information into clearer records, patterns, and questions people can understand.",
    need: "Seeking legal researchers, civic-technology partners, journalists, policy experts, and public-interest investors.",
    action: "Request the project brief",
    href: "mailto:hello@walkerriley.digital?subject=Justice%20LenZ%20Project%20Interest",
  },
  {
    name: "SnapQuote AI",
    category: "Contractor Technology",
    status: "Working prototype",
    summary:
      "A faster field-to-quote workflow that turns job notes, photos, and pricing rules into professional estimate drafts.",
    need: "Seeking contractor pilots, distribution partners, and investors with construction-technology experience.",
    action: "Open SnapQuote AI",
    href: "https://snapquote-ai.com",
    external: true,
  },
  {
    name: "IronBook",
    category: "Contractor Trust Infrastructure",
    status: "Research and validation",
    summary:
      "A shared project record designed to improve trust, documentation, progress visibility, and accountability between contractors and customers.",
    need: "Seeking contractors, homeowners, insurers, industry partners, and early-stage investors.",
    action: "Open IronBook",
    href: "https://iron-book.com",
    external: true,
  },
];

interface InnovationLabProps {
  stage: Stage;
  partial: string;
}

export default function InnovationLab({ stage, partial }: InnovationLabProps) {
  return (
    <section className="console-module innovation-lab" id="innovation-lab">
      <ModuleBar
        index="06"
        label="Innovation Lab"
        statusText="Open for collaboration"
        statusLight="accent"
        stage={stage}
        loadingPartial={partial}
      />
      <div className={`container module-body ${stage === "ready" ? "module-body--active" : "module-body--pending"}`}>
        <div className="innovation-lab__hero panel-texture">
          <span className="innovation-lab__eyebrow mono">WALKER &amp; RILEY INNOVATION LAB</span>
          <h2>Find a project you believe should exist.</h2>
          <p>
            We identify real problems wherever they appear, then shape practical digital systems around the people living with them.
            Some concepts already have working prototypes. Others begin as researched frameworks and are looking for the right
            collaborators, advisors, pilot partners, or investors to help move them forward.
          </p>
          <p className="innovation-lab__statement">
            This is not a shelf of unfinished ideas. It is an open invitation to help build the right solution with the right people.
          </p>
          <div className="innovation-lab__hero-actions">
            <a className="btn btn--primary" href="#lab-projects">Explore the projects</a>
            <a className="btn btn--ghost" href="mailto:hello@walkerriley.digital?subject=Innovation%20Lab%20Interest">
              Discuss partnership or investment
            </a>
          </div>
        </div>

        <div className="innovation-lab__grid" id="lab-projects">
          {PROJECTS.map((project) => (
            <article className="innovation-card" key={project.name}>
              <div className="innovation-card__top">
                <span className="innovation-card__category mono">{project.category}</span>
                <span className="innovation-card__status mono">{project.status}</span>
              </div>
              <h3>{project.name}</h3>
              <p className="innovation-card__summary">{project.summary}</p>
              <div className="innovation-card__need">
                <span className="mono">WHO WE WANT TO MEET</span>
                <p>{project.need}</p>
              </div>
              <a
                className="btn btn--ghost innovation-card__button"
                href={project.href}
                target={project.external ? "_blank" : undefined}
                rel={project.external ? "noopener noreferrer" : undefined}
              >
                {project.action}
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
