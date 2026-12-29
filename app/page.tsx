import { basePath, email, roles, skills } from "./profile";
import { Collection, ProjectList } from "./work";
import CopyEmail from "./copy-email";

export default function Home() {
  return (
    <>
      <main id="top">
        <Collection />
        <ProjectList />
        <section id="about" className="chapter">
          <p className="label">02 / About me</p>
          <h2>
            From Dubai
            <br />
            to Mauritius.
          </h2>
          <div className="bio">
            <div>
              <p className="intro">
                I’m Muhammed, a full stack developer based in Quatre Bornes.
                I’ve spent three years building web and mobile applications for
                businesses in Mauritius and the UAE.
              </p>
              <p>
                I started on the interface side, translating Figma layouts into
                responsive websites. Today I also build the services behind them
                and look after the applications once they’re live.
              </p>
              <a
                className="underline"
                href={basePath + "/resume.pdf"}
                download="Muhammed-Mubaris.pdf"
              >
                Download résumé
              </a>
            </div>
            <dl>
              {skills.map(([name, detail]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
        <section id="experience" className="chapter">
          <p className="label">03 / Experience</p>
          <h2>Work history</h2>
          {roles.map((role) => (
            <article key={role.company}>
              <div>
                <span className="label">{role.period}</span>
                <p>{role.location}</p>
              </div>
              <div>
                <h3>{role.title}</h3>
                <strong>{role.company}</strong>
                {role.text.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </article>
          ))}
          <article>
            <div className="label">Education & languages</div>
            <div>
              <h3>Bachelor of Technology</h3>
              <strong>Computer Science Engineering</strong>
              <p>Bir Tikendrajit University · Graduated 2024 · CGPA 7.00</p>
              <p>
                English — Full professional proficiency
                <br />
                Malayalam — Native or bilingual proficiency
              </p>
            </div>
          </article>
        </section>
      </main>
      <footer id="contact" className="chapter">
        <p className="label">04 / Contact</p>
        <h2>
          Let’s work
          <br />
          together.
        </h2>
        <p>Available for full stack roles in Mauritius.</p>
        <div className="mail">
          <a className="underline" href={"mailto:" + email}>
            {email}
          </a>
          <CopyEmail />
        </div>
        <a href="tel:+23057904684">+230 57904684</a>
        <nav aria-label="External profiles and navigation">
          <a href="https://github.com/Mubaris28">GitHub</a>
          <a href="https://linkedin.com/in/muhammed-mubaris-7bb076224">
            LinkedIn
          </a>
          <a href="#top">Back to top</a>
        </nav>
      </footer>
    </>
  );
}
