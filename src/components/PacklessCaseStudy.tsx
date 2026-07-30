import { useState } from "react";

export default function PacklessCaseStudy() {
  const [accepted, setAccepted] = useState(false);

  return (
    <div className="case-study-page">
      <header className="case-study-nav">
        <a href="/" className="case-study-nav__brand">
          <img src="/logo-mark.png" alt="" />
          <span>Walker &amp; Riley Digital</span>
        </a>
        <a href="/#innovation-lab" className="btn btn--ghost">Back to Innovation Lab</a>
      </header>

      <main>
        <section className="case-study-hero">
          <span className="case-study-kicker mono">INNOVATION LAB CASE STUDY</span>
          <h1>Why Walker &amp; Riley chose to build Packless.</h1>
          <p>
            Our mission is to recognize real problems wherever they exist, understand the people living with them, and design useful systems that respect their reality.
          </p>
        </section>

        {!accepted ? (
          <section className="case-study-gate panel-texture" aria-labelledby="transparency-heading">
            <span className="case-study-kicker mono">TRANSPARENCY NOTICE</span>
            <h2 id="transparency-heading">Continue with an adult and respectful mindset.</h2>
            <p>
              Packless is designed for verified adults and discusses an adult community, relationships, identity, safety, and connection. This portfolio page contains no explicit imagery, but the subject may differ from your personal beliefs or experiences.
            </p>
            <p>
              Walker &amp; Riley serves people from many walks of life. Continuing means you understand the context and can review the work without hostility toward the people it is intended to serve.
            </p>
            <button className="btn btn--primary" type="button" onClick={() => setAccepted(true)}>
              I understand, view the case study
            </button>
          </section>
        ) : (
          <div className="case-study-content">
            <section className="case-study-section">
              <span className="case-study-kicker mono">THE REASON</span>
              <h2>We did not choose the problem because it was familiar. We chose it because it was real.</h2>
              <p>
                People in this community repeatedly describe difficulty finding local connections, trustworthy people, safer spaces, useful event discovery, and platforms that understand their needs. Those concerns deserve thoughtful product work, just like problems in construction, reentry, public safety, or any other field.
              </p>
            </section>

            <section className="case-study-grid">
              <article>
                <span className="mono">LISTEN FIRST</span>
                <h3>Community before assumptions</h3>
                <p>Packless is being shaped through questions, public conversations, and direct feedback before final product decisions are locked in.</p>
              </article>
              <article>
                <span className="mono">DESIGN RESPONSIBLY</span>
                <h3>Safety is product infrastructure</h3>
                <p>Verification, consent tools, reporting, local discovery, and clear boundaries are treated as core systems rather than decorative promises.</p>
              </article>
              <article>
                <span className="mono">BUILD WITH PURPOSE</span>
                <h3>Connection beyond a dating feed</h3>
                <p>The concept explores friendship, packs, events, mentorship, community participation, and relationship discovery without reducing every interaction to a swipe.</p>
              </article>
              <article>
                <span className="mono">STAY TRANSPARENT</span>
                <h3>Show the work honestly</h3>
                <p>Walker &amp; Riley presents what the project is, who it serves, what has been built, and what still needs validation.</p>
              </article>
            </section>

            <section className="case-study-section case-study-section--accent">
              <span className="case-study-kicker mono">WHAT THIS DEMONSTRATES</span>
              <h2>A portfolio project with research, product strategy, brand development, UX thinking, safety planning, and working prototypes.</h2>
              <p>
                Packless is one example of how Walker &amp; Riley approaches unfamiliar or underserved problems: listen without judgment, identify repeated pain points, map risks, develop a clear product direction, and invite the affected people into the process.
              </p>
            </section>

            <section className="case-study-cta">
              <div>
                <span className="case-study-kicker mono">VIEW THE PUBLIC PROJECT</span>
                <h2>See the Packless story and help shape what comes next.</h2>
                <p>The public landing page introduces the vision, cinematic story, and community questions.</p>
              </div>
              <a className="btn btn--primary" href="https://joinpackless.com" target="_blank" rel="noopener noreferrer">
                Visit joinpackless.com
              </a>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
