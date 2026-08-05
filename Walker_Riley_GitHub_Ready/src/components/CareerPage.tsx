import { useEffect } from "react";
import ModuleBar from "./ModuleBar";
import "../career.css";

// Content source of truth: 03_New_Career_Page_Standalone (the approved
// standalone career page) plus the Cox Concrete testimonials carried over
// from the portfolio package. Nothing here is invented , every metric,
// date, credential, and quote comes from those supplied materials.

const STRENGTHS = [
  { label: "Operations", detail: "Production flow, daily priorities, and the judgment calls that keep a floor moving." },
  { label: "Inventory", detail: "Material control, reconciliation, and knowing what is actually on the yard." },
  { label: "Shipping & receiving", detail: "Load accuracy, scheduling, and clean handoffs between crews and customers." },
  { label: "Quality", detail: "Inspections, procedure training, and escalating problems before they ship." },
  { label: "Leadership", detail: "Coordinating people across shifting demand without losing the thread." },
  { label: "Process improvement", detail: "Finding the friction, then building something the team keeps using." },
  { label: "Customer service", detail: "Vendor coordination, customer advocacy, and honest communication under pressure." },
  { label: "Digital strategy", detail: "Analytics, AI-assisted workflows, and practical tools built from real problems." },
];

const METRICS = [
  { value: "4.5+", label: "Years leading operations" },
  { value: "13", label: "Team members led directly" },
  { value: "30%", label: "Revenue growth supported" },
  { value: "$111K+", label: "Claim outcome supported" },
];

const RESULTS = [
  {
    kicker: "THINK BEYOND THE BOX",
    title: "I bought the printer before I knew how to use it.",
    body: "Everyone saw a recurring production problem. I got curious, bought a 3D printer with my own money, learned CAD through months of failed prototypes, and eventually built a gasket that worked. Cox adopted the idea, purchased its own printer, and continued the project internally.",
  },
  {
    kicker: "OPERATIONS LEADERSHIP",
    title: "I learned to see the whole floor, not just my corner.",
    body: "I coordinated production, yard, shipping, receiving, inventory, quality, safety, customers, vendors, and sales while shifting people and priorities as demand changed. The job was rarely one clean lane. That is exactly why I enjoyed it.",
  },
  {
    kicker: "CUSTOMER ADVOCACY",
    title: "Details can change the entire outcome.",
    body: "In roofing restoration, detailed inspections and documentation helped move one homeowner's approved claim from roughly $5,000 to more than $111,000. The lesson stuck: careful work gives people leverage.",
  },
];

const TIMELINE = [
  {
    date: "2021\u20132026",
    org: "Cox Concrete Products",
    role: "Assistant Foreman \u00b7 Shipping & Receiving \u00b7 Inventory \u00b7 Quality",
    body: "Led the moving pieces that kept production working: people, materials, shipping, receiving, quality, safety, customers, and daily priorities.",
  },
  {
    date: "2017\u20132021",
    org: "Retail, Logistics & Roofing Leadership",
    role: "Store Management \u00b7 FedEx \u00b7 Sales & Production Management",
    body: "Built a broader view of operations through staffing, inventory, scheduling, customer advocacy, field inspections, logistics, and job-site coordination.",
  },
  {
    date: "2009\u20132017",
    org: "Early Leadership Foundation",
    role: "Hospitality \u00b7 Youth Services \u00b7 Sales",
    body: "Learned how to lead different personalities, communicate under pressure, serve people well, and step into responsibility before the title arrived.",
  },
  {
    date: "2024\u2013Present",
    org: "Walker & Riley Digital",
    role: "Co-Founder \u00b7 Digital Solutions \u00b7 Innovation Lab",
    body: "Turned curiosity into working digital tools, websites, prototypes, and safer online community concepts while completing a B.S. in Marketing.",
  },
];

interface Credential {
  category: string;
  title: string;
  issuer: string;
  note: string;
  href: string;
  cta: string;
}

const CREDENTIALS: Credential[] = [
  {
    category: "PROCESS IMPROVEMENT",
    title: "Certified Six Sigma White Belt",
    issuer: "Council for Six Sigma Certification (CSSC)",
    note: "Issued August 2026",
    href: "/career/Six_Sigma_White_Belt.pdf",
    cta: "Open certificate",
  },
  {
    category: "ANALYTICS",
    title: "Google Analytics Certification",
    issuer: "Google Skillshop",
    note: "Measurement, reporting, and insight",
    href: "https://skillshop.credential.net/79b42f05-1ede-4dc9-8351-bd09d84bc360#acc.0mGyhWDr",
    cta: "Verify credential",
  },
  {
    category: "DIGITAL STRATEGY",
    title: "Google Ads Certification",
    issuer: "Google Skillshop",
    note: "Search advertising strategy and execution",
    href: "https://skillshop.credential.net/59d966fc-368e-44f2-b41e-36f3aac83706#acc.5BVeWZKM",
    cta: "Verify credential",
  },
  {
    category: "ACADEMIC HONOR",
    title: "National Society of Collegiate Scholars",
    issuer: "NSCS \u2014 academic honor society membership, not a certification",
    note: "Academic membership and recognition",
    href: "https://certificate.givemycertificate.com/c/9f8591a9-6792-47be-bfa6-c4ffa0c4a3ad",
    cta: "View credential",
  },
];

const TESTIMONIALS = [
  {
    quote: "I've known and worked with Joseph for two years. He's goal-oriented, well-organized, and a good boss who leads by example.",
    name: "Mark H.",
    role: "Yard Manager, Cox Concrete Products",
  },
  {
    quote: "Joseph is hardworking and always goes above and beyond to do his best work and help others. You can depend on him to show up and take care of business.",
    name: "Carrie McNeil",
    role: "Ag Sales and Logistics, Cox Concrete Products",
  },
  {
    quote: "Joe embraces challenges with a positive attitude and a willingness to seek feedback and improve. His dedication and progress reflect a bright future.",
    name: "Clint Spigener",
    role: "Production Manager, Cox Concrete Products",
  },
  {
    quote: "Joseph is always looking to help and find new ways to improve. He stays on task, delegates well, and is thoughtful and encouraging.",
    name: "Krystal Collins",
    role: "Aerobic Sales and Delivery Manager, Cox Concrete Products",
  },
];

export default function CareerPage() {
  // The whole site is one index.html, so the document title and description
  // are set per route here. Without this an employer's browser tab, bookmark,
  // and shared link would all read "Walker & Riley , Console".
  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Joseph Riley | Professional Profile , Walker & Riley Digital";

    const meta = document.querySelector('meta[name="description"]');
    const previousDescription = meta?.getAttribute("content") ?? null;
    meta?.setAttribute(
      "content",
      "Joseph Riley , operations leader in East Texas. Video introduction, career timeline, measurable results, credentials, and testimonials. Open to remote, hybrid, on-site, and relocation-assisted roles.",
    );

    return () => {
      document.title = previousTitle;
      if (previousDescription !== null) meta?.setAttribute("content", previousDescription);
    };
  }, []);

  return (
    <div className="career-page">
      {/* Single nav for this route. The console's SystemBar belongs to the
          homepage , this page does not render a second copy of it. */}
      <header className="career-nav">
        <a href="/" className="career-nav__brand">
          <img src="/logo-mark.png" alt="" />
          <span>Walker &amp; Riley Digital</span>
        </a>
        <nav className="career-nav__links mono" aria-label="Career page sections">
          <a href="#results">Results</a>
          <a href="#experience">Experience</a>
          <a href="#credentials">Credentials</a>
          <a href="#voices">Testimonials</a>
          <a href="/portfolio/">Portfolio</a>
          <a href="/" className="career-nav__back">Back to console</a>
        </nav>
      </header>

      <main className="career-main">
        {/* ---------- HERO ---------- */}
        <section className="career-module" id="story">
          <ModuleBar index="01" label="PROFILE" statusText="Open to opportunities" statusLight="accent" />
          <div className="career-hero">
            <div className="career-hero__copy">
              <p className="eyebrow">MEET JOSEPH RILEY</p>
              <h1>I do not chase titles. I chase understanding.</h1>
              <p className="career-lede">
                I am an operations leader, problem solver, and lifelong learner from East Texas. I have led teams,
                managed inventory, protected quality, coordinated shipping and receiving, improved processes, and
                taught myself new tools whenever the business needed a better answer.
              </p>
              <p className="career-note">
                I will never walk into a company pretending I know everything. I will walk in ready to learn the
                operation, earn trust, work beside the team, and leave the place a little better than I found it.
              </p>
              <div className="career-availability mono">
                <span className="status-light" />
                Open to remote, hybrid, on-site, and relocation-assisted opportunities in operations, supply chain,
                quality, and production leadership.
              </div>
              <div className="career-actions">
                <a className="btn btn--primary" href="/career/Joseph_Riley_Resume.pdf" target="_blank" rel="noopener noreferrer">
                  Download resume
                </a>
                <a className="btn btn--ghost" href="https://www.linkedin.com/in/joseph-riley-3a656a30b" target="_blank" rel="noopener noreferrer">
                  LinkedIn
                </a>
                <a className="btn btn--ghost" href="#contact">Contact</a>
              </div>
            </div>

            {/* Compact by design , the video anchors the hero without
                dominating it. Capped at 640px on desktop, fluid below. */}
            <figure className="career-video">
              <div className="career-video__bar mono">
                <span>VIDEO INTRODUCTION</span>
                <span>02:02</span>
              </div>
              <video controls preload="metadata" playsInline poster="/career/poster.jpg">
                <source src="/career/intro.mp4" type="video/mp4" />
                Your browser cannot play this video. The same ground is covered in the resume.
              </video>
              <figcaption className="career-video__caption">
                <strong>Why I made this</strong>
                <p>A resume shows what I have done. This explains how I think, learn, and solve problems.</p>
              </figcaption>
            </figure>
          </div>
        </section>

        {/* ---------- CAREER SNAPSHOT ---------- */}
        <section className="career-module" id="snapshot">
          <ModuleBar index="02" label="CAREER SNAPSHOT" statusText="Core strengths" />
          <div className="career-section__heading">
            <p className="eyebrow">WHAT I BRING</p>
            <h2>Eight things I have actually done, not eight things I have read about.</h2>
          </div>
          <div className="career-strengths">
            {STRENGTHS.map((item) => (
              <article key={item.label} className="career-strength">
                <h3>{item.label}</h3>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ---------- RESULTS ---------- */}
        <section className="career-module" id="results">
          <ModuleBar index="03" label="SELECTED OUTCOMES" statusText="Measured results" statusLight="accent" />
          <div className="career-section__heading">
            <p className="eyebrow">SELECTED OUTCOMES</p>
            <h2>Not just responsibilities. Evidence.</h2>
            <p>
              I care about the result, but I care just as much about building a process the team can keep using
              after I leave.
            </p>
          </div>
          <div className="career-metrics">
            {METRICS.map((metric) => (
              <article key={metric.label} className="career-metric">
                <strong>{metric.value}</strong>
                <span>{metric.label}</span>
              </article>
            ))}
          </div>
          <div className="career-results-grid">
            {RESULTS.map((item) => (
              <article key={item.kicker}>
                <span className="mono">{item.kicker}</span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ---------- TIMELINE ---------- */}
        <section className="career-module" id="experience">
          <ModuleBar index="04" label="THE ROAD HERE" statusText={"2009 \u2014 present"} />
          <div className="career-section__heading">
            <p className="eyebrow">THE ROAD HERE</p>
            <h2>A career built across industries, not inside one box.</h2>
            <p>
              Each job added a different tool: service, accountability, logistics, leadership, quality, technology,
              and business strategy.
            </p>
          </div>
          <ol className="career-timeline">
            {TIMELINE.map((item) => (
              <li key={item.org} className="career-timeline__item">
                <div className="career-timeline__date mono">{item.date}</div>
                <div className="career-timeline__body">
                  <h3>{item.org}</h3>
                  <p className="career-timeline__role mono">{item.role}</p>
                  <p>{item.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------- CREDENTIALS ---------- */}
        <section className="career-module" id="credentials">
          <ModuleBar index="05" label="CREDENTIAL VAULT" statusText="Verifiable" />
          <div className="career-section__heading">
            <p className="eyebrow">CREDENTIAL VAULT</p>
            <h2>Learning that can be checked, not just claimed.</h2>
            <p>Operations experience is the foundation. These credentials show where I am continuing to build.</p>
          </div>
          <div className="career-credentials">
            {CREDENTIALS.map((item) => (
              <a
                key={item.title}
                className="career-credential"
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                <small className="mono">{item.category}</small>
                <h3>{item.title}</h3>
                <p className="career-credential__issuer">{item.issuer}</p>
                <p className="career-credential__note">{item.note}</p>
                <span className="career-credential__cta mono">{item.cta} &#8599;</span>
              </a>
            ))}
          </div>
          <p className="career-education">
            <strong>Bachelor of Science in Marketing</strong> &middot; Full Sail University &middot; expected 2026
          </p>
        </section>

        {/* ---------- TESTIMONIALS ---------- */}
        <section className="career-module" id="voices">
          <ModuleBar index="06" label="FROM THE PEOPLE BESIDE ME" statusText="Cox Concrete Products" />
          <div className="career-section__heading">
            <p className="eyebrow">FROM THE PEOPLE BESIDE ME</p>
            <h2>The best proof of leadership is what the team says when you are not in the room.</h2>
          </div>
          <div className="career-testimonials">
            {TESTIMONIALS.map((item) => (
              <figure key={item.name}>
                <blockquote>{item.quote}</blockquote>
                <figcaption>
                  <strong>{item.name}</strong>
                  <span>{item.role}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* ---------- PORTFOLIO ---------- */}
        <section className="career-module" id="portfolio">
          <ModuleBar index="07" label="PORTFOLIO OF WORK" statusText="18 pages, seven products" statusLight="accent" />
          <div className="career-portfolio">
            <div>
              <p className="eyebrow">VOLUME ONE, 2026</p>
              <h2>The building side of the same story.</h2>
              <p>
                An eighteen-page editorial portfolio covering seven products: Walker &amp; Riley Digital Solutions,
                Blueprint, SnapQuote AI, IronBook, Packless, Canary, and Justice LenZ. Each one started with a real
                problem or a person who deserved a better experience.
              </p>
            </div>
            <div className="career-actions">
              <a className="btn btn--primary" href="/portfolio/">Open the portfolio</a>
              <a className="btn btn--ghost" href="/career/Joseph_Riley_Portfolio_of_Work.pdf" target="_blank" rel="noopener noreferrer">
                Download PDF
              </a>
            </div>
          </div>
        </section>

        {/* ---------- CONTACT ---------- */}
        <section className="career-module" id="contact">
          <ModuleBar index="08" label="CONTACT" statusText="Accepting conversations" statusLight="accent" />
          <div className="career-contact">
            <p className="eyebrow">THE NEXT PROBLEM</p>
            <h2>There has to be a better way.</h2>
            <p>
              That question has shaped most of my career. If your team needs someone willing to learn the operation,
              lead people honestly, and keep looking until the problem makes sense, I would like to talk.
            </p>
            <div className="career-actions">
              <a className="btn btn--primary" href="mailto:joeriley235@icloud.com">Email Joseph</a>
              <a className="btn btn--ghost" href="tel:+19035634272">Call (903) 563-4272</a>
              <a className="btn btn--ghost" href="https://www.linkedin.com/in/joseph-riley-3a656a30b" target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="career-footer mono">
        <span>Walker &amp; Riley Digital &middot; Professional Profile</span>
        <span>East Texas &middot; Remote and relocation-ready</span>
      </footer>
    </div>
  );
}
