"use client";
import { basePath } from "./paths";
import { useState, useEffect } from "react";
import Intro from "./Intro";
import { projects, order } from "./projects";
import { Desk, Road, Post } from "./Artwork";

const skills = [
  [
    "Front end",
    "React, Next.js, JavaScript (ES6+), JSX, HTML5, CSS3, Sass, Bootstrap and jQuery",
  ],
  [
    "Mobile",
    "React Native and Expo for iOS and Android, push notifications and real-time updates",
  ],
  ["Back end", "Node.js, Python, Django, REST APIs and authentication"],
  ["Databases", "SQL, MySQL and PostgreSQL"],
  [
    "Design & delivery",
    "Figma, wireframing, Auto Layout, responsive UI design, Git, GitHub, deployment and maintenance",
  ],
  [
    "Creative production",
    "AI-assisted video production, animation and 3D mascot design",
  ],
];
const leylak = projects.find((project) => project.name === "Leylak Tech");

const internships = [
  [
    "Parel Creative",
    "UI/UX Developer",
    "Ernakulam, Kerala, India",
    "Apr 2023 – Jul 2023",
    "I worked on web interfaces using Figma and HTML5.",
    "parel",
  ],
  [
    "Shiash Info Solutions Private Limited",
    "Python Developer",
    "Chennai, India",
    "Sep 2022 – Nov 2022",
    "I worked with Python on the back end and gained experience in front-end web development.",
    "shiash",
  ],
  [
    "One Team Solutions Edtech Pvt Ltd",
    "Python Full-Stack Developer",
    "Kochi, Kerala, India",
    "Aug 2022 – Nov 2022",
    "I learned how a web interface connects to a Python back end.",
    "oneteam",
  ],
];

const jobs = [
  [
    "Flash Communications Ltd",
    "Full Stack Developer · Full Stack Engineer",
    "Mauritius",
    "Apr 2025 – Present",
    "I build landing pages, client sites and internal tools for Flash Group with React, Next.js and Node.js. I also develop iOS and Android apps with React Native and Expo, connecting them to REST APIs for sign-in, push notifications and real-time updates.",
  ],
  [
    "Smart Strong Solutions",
    "UI/UX Developer · Interface Specialist",
    "Dubai, UAE",
    "Jul 2023 – Jul 2024",
    "I translated Figma layouts into responsive React interfaces, supported SQL-backed features and worked with stakeholders on revisions.",
  ],
];

function ExperienceCards({ roles, internships = false }) {
  return (
    <div className={internships ? "jobs internships" : "jobs"}>
      {roles.map(([company, title, place, date, description, logo]) => (
        <article className="rise" key={company}>
          {logo && (
            <div className="company-logo">
              <img
                loading="lazy"
                src={basePath + "/studio/" + logo + ".png"}
                alt={company + " logo"}
              />
            </div>
          )}
          <header>
            <b>{company}</b>
            <div>{title}</div>
            <div>{place}</div>
            <small>
              {date} · {internships ? "Internship" : "Full-time"}
            </small>
          </header>
          <p>{description}</p>
        </article>
      ))}
    </div>
  );
}

export default function Home() {
  const [selected, select] = useState(1);
  const [slide, setSlide] = useState(0);
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const query = matchMedia("(max-width: 760px)");
    const update = () => {
      setMobile(query.matches);
      setSlide(0);
      document.getElementById("wall").scrollLeft = 0;
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  function moveSlide(index) {
    const wall = document.getElementById("wall");
    const stride = wall.children[1].offsetLeft - wall.children[0].offsetLeft;
    wall.scrollTo({ left: stride * index });
  }
  const [expanded, expand] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (items) => {
        for (const item of items)
          if (item.isIntersecting) item.target.classList.add("shown");
      },
      { rootMargin: "0px 0px 40px" },
    );
    document.querySelectorAll(".rise").forEach((el) => {
      observer.observe(el);
      el.classList.add("observe");
    });
    return () => observer.disconnect();
  }, [expanded, mobile]);
  return (
    <main id="top">
      <a className="skip" href="#projects">
        Skip to projects
      </a>
      <Intro project={projects[selected]} select={select} />
      <section id="projects" className="pad">
        <h2 className="rise">Projects</h2>
        <div
          className="gallery"
          id="wall"
          aria-label="Project previews"
          role="region"
          onScroll={(event) => {
            if (!mobile) return;
            const wall = event.currentTarget;
            const stride =
              wall.children[1].offsetLeft - wall.children[0].offsetLeft;
            setSlide(
              Math.max(0, Math.min(14, Math.round(wall.scrollLeft / stride))),
            );
          }}
        >
          {order.slice(0, mobile || expanded ? 15 : 12).map((id) => {
            const p = projects[id];
            return (
              <a
                key={id}
                className="card rise"
                href={p.url}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey) return;
                  e.preventDefault();
                  select(id);
                  document.getElementById("work").scrollIntoView();
                  document
                    .getElementById("work")
                    .focus({ preventScroll: true });
                }}
                aria-label={"Preview " + p.name}
              >
                <img
                  src={p.image}
                  srcSet={`${basePath}/retina/${p.id}.jpg.webp 2x`}
                  alt=""
                  loading="lazy"
                />
                <span>{p.name}</span>
                <small>{p.type}</small>
              </a>
            );
          })}
        </div>
        <div className="sliderNav">
          <button
            aria-label="Previous project"
            disabled={slide === 0}
            onClick={() => moveSlide(slide - 1)}
          >
            ←
          </button>
          <span aria-live="polite">
            {slide + 1} / {order.length}
          </span>
          <button
            aria-label="Next project"
            disabled={slide === order.length - 1}
            onClick={() => moveSlide(slide + 1)}
          >
            →
          </button>
        </div>
        <button
          className="more"
          aria-expanded={expanded}
          aria-controls="wall"
          onClick={() => {
            expand(!expanded);
            requestAnimationFrame(() => {
              if (expanded)
                document
                  .querySelector(".more")
                  .scrollIntoView({ block: "center" });
              else
                document
                  .querySelector(".card:nth-child(13)")
                  ?.scrollIntoView({ block: "center" });
            });
          }}
        >
          {expanded ? "Show fewer projects" : "Show 3 more projects"}{" "}
          <span aria-hidden>→</span>
        </button>
      </section>
      <section id="about" className="pad">
        <Desk />
        <div className="bio rise">
          <h2 className="rise">About</h2>
          <h3>Full-stack development across web and mobile</h3>
          <p>
            I’m Muhammed Mubaris, a full-stack developer from Ernakulam, Kerala,
            now based in Quatre Bornes, Mauritius. I build client websites,
            internal tools and mobile apps at Flash Communications.
          </p>
          <p>
            My background in Python and UI design shapes how I work. I take a
            product from its first Figma layouts through React and Next.js
            development, API integration, testing and release. For mobile, I use
            React Native and Expo to deliver apps for iOS and Android.
          </p>
          <p>
            After working in India and Dubai, I moved to Mauritius, where I also
            co-founded <a href="#leylak">Leylak Tech</a>.
          </p>
        </div>
        <div className="years rise">
          <strong>3+</strong> years of professional experience
        </div>
      </section>
      <section
        id="skills"
        className="pad skills"
        aria-labelledby="skills-title"
      >
        <div className="skill-art rise">
          <h2 id="skills-title">Skills</h2>
          <img
            src={basePath + "/studio/filmmaker.webp"}
            alt="A miniature hermit crab with a movie camera and clapperboard"
            width="800"
            height="800"
            loading="lazy"
          />
        </div>
        <dl>
          {skills.map(([name, detail]) => (
            <div key={name} className="skill-row rise">
              <dt>{name}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section
        id="leylak"
        className="pad venture"
        aria-labelledby="leylak-title"
      >
        <div className="rise">
          <p className="venture-role">Co-Founder · Mauritius</p>
          <h2 id="leylak-title">Leylak Tech</h2>
          <p>
            In July 2026, I co-founded Leylak Tech in Mauritius. We build web
            and mobile apps for businesses and use AI and automation to simplify
            everyday work.
          </p>
          <p className="venture-date">Self-employed · Jul 2026 – Present</p>
          <a className="cta" href={leylak.url}>
            Visit Leylak Tech <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div className="venture-preview rise">
          <img
            src={leylak.image}
            srcSet={basePath + "/retina/" + leylak.id + ".jpg.webp 2x"}
            alt="Leylak Tech homepage"
            loading="lazy"
            width="1440"
            height="900"
          />
        </div>
      </section>

      <section className="pad experience" id="experience">
        <h2 className="rise">Experience</h2>
        <Road />
        <ExperienceCards roles={jobs} />
        <h3 className="internTitle rise">Internships in India</h3>
        <ExperienceCards roles={internships} internships />
        <div className="education rise">
          <div>
            <h2 className="rise">Education</h2>
            <b>B.Tech Computer Science Engineering</b>
            <p>Bir Tikendrajit University · 2024 · CGPA 7.00</p>
          </div>
          <div>
            <h2 className="rise">Languages</h2>
            <b>English, Malayalam</b>
            <p>Full professional English · Native Malayalam</p>
          </div>
        </div>
        <a className="cta" href={basePath + "/Muhammed-Mubaris.pdf"} download>
          Download résumé <span aria-hidden>↓</span>
        </a>
      </section>
      <footer id="contact" className="pad">
        <Post />
        <div className="rise">
          <h2 className="rise">Let’s talk</h2>
          <div className="contacts">
            <a href="mailto:mubarismuhammed33@gmail.com">
              mubarismuhammed33@gmail.com
            </a>
            <a href="tel:+23057904684">Mauritius · +230 5790 4684</a>
            <a href="tel:+918606873149">India · +91 86068 73149</a>
            <a href="https://github.com/Mubaris28">GitHub</a>
            <a href="https://www.linkedin.com/in/muhammed-mubaris-7bb076224/">
              LinkedIn
            </a>
            <a href="#top">Back to top ↑</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
