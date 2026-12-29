"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { projects } from "./projects";
import { basePath } from "./profile";

const count = projects.length;
const number = (n: number) => String(n).padStart(2, "0");
const loop = (n: number) => (n + count) % count;
const filters = ["All projects", "Production", "Concepts & apps"];
type Project = (typeof projects)[number];

function Screenshot({
  project,
  eager = false,
}: {
  project: Project;
  eager?: boolean;
}) {
  return (
    <Image
      alt=""
      width={1440}
      height={900}
      src={basePath + "/projects/" + project.image}
      loading={eager ? "eager" : "lazy"}
    />
  );
}

export function Collection() {
  const [index, setIndex] = useState(0);
  const [still, setStill] = useState(false);
  const section = useRef<HTMLElement>(null);
  const touch = useRef({ x: 0, y: 0 });
  const selected = projects[index];

  useEffect(() => {
    const root = section.current!;
    const stage = root.querySelector<HTMLElement>(".stage")!;
    let distance = 0,
      raf = 0;
    function paint() {
      raf = 0;
      const progress =
        distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0;
      const value = String(progress);
      if (stage.style.getPropertyValue("--p") === value) return;
      stage.style.setProperty("--p", value);
      stage.classList.toggle("dark", progress > 0.5);
    }
    function onScroll() {
      if (!raf) raf = requestAnimationFrame(paint);
    }
    const observer = new ResizeObserver(() => {
      distance = root.offsetHeight - stage.offsetHeight;
      paint();
    });
    observer.observe(root);
    observer.observe(stage);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  function move(by: number) {
    setIndex((i) => loop(i + by));
  }

  return (
    <section
      className={"collection" + (still ? " still" : "")}
      ref={section}
      aria-label="Selected projects"
    >
      <div className="stage">
        <header>
          <a href="#top" className="brand">
            Mubaris
          </a>
          <nav aria-label="Portfolio">
            <a href="#work">Work ({count})</a>
            <a href="#about">About</a>
            <a href="#experience">Experience</a>
          </nav>
          <a href="#contact" className="underline">
            Contact
          </a>
        </header>
        <div className="masthead">
          <div className="meta label">
            <span>Full stack developer</span>
            <span>Quatre Bornes, Mauritius</span>
          </div>
          <h1>Muhammed Mubaris</h1>
        </div>
        <div
          className="fan"
          role="group"
          tabIndex={0}
          aria-label="Browse project previews"
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
              event.preventDefault();
              event.currentTarget.focus({ preventScroll: true });
              move(event.key === "ArrowLeft" ? -1 : 1);
            }
          }}
          onTouchStart={(e) => {
            const point = e.touches[0];
            touch.current = { x: point.clientX, y: point.clientY };
          }}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - touch.current.x;
            const dy = e.changedTouches[0].clientY - touch.current.y;
            if (Math.abs(dx) > Math.max(50, Math.abs(dy))) move(-Math.sign(dx));
          }}
        >
          {projects.map((project, i) => {
            const half = Math.floor(count / 2);
            const offset = loop(i - index + half) - half;
            if (Math.abs(offset) > 3) return null;
            const distance = Math.abs(offset);
            return (
              <div
                key={project.url}
                className={"print" + (offset === 0 ? " selected" : "")}
                style={
                  {
                    "--offset": offset,
                    "--level": distance,
                    zIndex: 5 - distance,
                  } as CSSProperties
                }
              >
                {offset === 0 ? (
                  <a
                    href={project.url}
                    aria-label={"Visit " + project.title}
                    target="_blank"
                    rel="noopener"
                  >
                    <Screenshot project={project} eager />
                  </a>
                ) : (
                  <button
                    aria-label={"Preview " + project.title}
                    onClick={() => setIndex(i)}
                  >
                    <Screenshot project={project} eager />
                  </button>
                )}
              </div>
            );
          })}
        </div>
        <div className="selection" aria-live="polite">
          <span className="label">
            {number(index + 1)} / {count}
          </span>
          <a href={selected.url} target="_blank" rel="noopener">
            {selected.title}
          </a>
          <span className="label">{selected.category}</span>
        </div>
        <div className="controls">
          <div>
            <button onClick={() => move(-1)}>Previous</button>
            <button onClick={() => move(1)}>Next</button>
          </div>
          <a href="#work">View all projects</a>
          <button className="motion" onClick={() => setStill((v) => !v)}>
            {still ? "Enable motion" : "Reduce motion"}
          </button>
        </div>
      </div>
    </section>
  );
}

export function ProjectList() {
  const [filter, setFilter] = useState(0);
  const items = projects.filter(
    (project) => filter === 0 || project.live === (filter === 1),
  );
  return (
    <section id="work" className="chapter">
      <p className="label">01 / Project archive</p>
      <h2>Built & shipped</h2>
      <div className="filters">
        {filters.map((name, i) => (
          <button
            key={name}
            aria-pressed={filter === i}
            onClick={() => setFilter(i)}
          >
            {name}
          </button>
        ))}
        <span className="label" aria-live="polite">
          {number(items.length)} projects
        </span>
      </div>
      <div className="grid">
        {items.map((project) => (
          <a
            key={project.url}
            className="project"
            href={project.url}
            target="_blank"
            rel="noopener"
          >
            <div className="screen">
              <Screenshot project={project} />
            </div>
            <div className="details">
              <h3>{project.title}</h3>
              <span className="label">{project.category}</span>
            </div>
            <p>{project.description}</p>
          </a>
        ))}
      </div>
    </section>
  );
}
