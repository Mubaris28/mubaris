"use client";
import { basePath } from "./paths";
import { useState, useEffect } from "react";
import Intro from "./Intro";
import { projects, order } from "./projects";
import { Desk, Road, Post } from "./Artwork";

const skills = [
  [
    "Web",
    "React, Next.js",
    "JavaScript ES6+, JSX, HTML5, CSS3, Sass, Bootstrap, jQuery and responsive design",
  ],
  [
    "Mobile",
    "React Native, Expo",
    "Android and iOS, authentication and real-time features",
  ],
  [
    "Backend",
    "Node.js, Django, SQL",
    "Python, REST APIs, MySQL and PostgreSQL",
  ],
  [
    "Tools",
    "Git, Figma",
    "GitHub, wireframing, Auto Layout, UI/UX design, deployment and maintenance",
  ],
];
const jobs = [
  [
    "Flash Communications Ltd",
    "Full Stack Developer",
    "Mauritius",
    "Apr 2025 – Present",
    "I build and maintain production websites, internal tools and mobile apps for Flash Group companies. I integrate REST APIs, authentication and real-time features, and build Node.js services.",
  ],
  [
    "Smart Strong Solutions",
    "UI/UX Developer",
    "Dubai, UAE",
    "Jul 2023 – Jul 2024",
    "I translated Figma layouts into responsive React interfaces, supported SQL-backed features and worked with stakeholders on revisions.",
  ],
];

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
          <h3>My path from Kerala to Mauritius</h3>
          <p>
            I’m Muhammed, an Indian full-stack developer from Ernakulam, Kerala.
            I started my career in Dubai, turning Figma designs into responsive
            websites. Today I live in Quatre Bornes, Mauritius, and build web
            and mobile apps at Flash Communications.
          </p>
          <p>
            I still notice the small details first. Can someone find a product
            on a phone? Does a form explain what went wrong? I work with
            designers and marketing teams to answer those questions, then build
            the React interfaces and Node.js services behind them.
          </p>
          <p>
            My work continues after launch. I maintain the sites, build internal
            tools for the team and bring the same attention to mobile apps with
            React Native.
          </p>
        </div>
        <div className="years rise">
          <strong>3</strong> years<span> in web and mobile development</span>
        </div>
      </section>
      <section className="pad skills">
        <h2 className="rise">Skills</h2>
        <div className="columns">
          {skills.map(([name, short, long]) => (
            <article className="rise" key={name}>
              <header>
                <b>{name}</b>
                <small>{short}</small>
              </header>
              <p>{long}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="pad experience" id="experience">
        <h2 className="rise">Experience</h2>
        <Road />
        <div className="jobs">
          {jobs.map(([company, title, place, date, description]) => (
            <article className="rise" key={company}>
              <header>
                <b>{company}</b>
                <small>
                  {title}
                  <br />
                  {place}
                </small>
                <small>{date}</small>
              </header>
              <p>{description}</p>
            </article>
          ))}
        </div>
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
