import { useEffect, useRef } from "react";

export function ProjectsTitle() {
  return (
    <h2 className="wall-title" aria-label="Projects">
      {Array.from("Projects", (letter, i) => (
        <span key={letter} aria-hidden="true" style={{
          "--i": i,
          "--x": (i - 3.5) * .55 + "em",
          "--y": [-.75, .62, -.55, -1, .52, -.65, .7, -.4][i] + "em",
          "--turn": (i % 2 ? 1 : -1) * (24 + i * 5) + "deg",
        }}>{letter}</span>
      ))}
    </h2>
  );
}

export function Hammer() {
  return (
    <i aria-hidden="true" className="hammer">
      <i className="mallet">
        <i className="shaft" />
        <i className="steel">
          <i className="cap" /><i className="top" /><i className="bottom" />
          <i className="side" /><i className="other" /><i className="face" />
        </i>
      </i>
    </i>
  );
}

export function useProjectWall(expanded, mobile) {
  const titleStart = useRef(0);
  useEffect(() => {
    const section = document.getElementById("projects");
    const title = section.querySelector("h2");
    const cards = Array.from(section.querySelectorAll(".card"));
    const observer = new IntersectionObserver(entries => {
      let rowStart;
      for (const entry of entries) {
        if (!entry.isIntersecting || entry.intersectionRatio < .12) continue;
        const el = entry.target;
        if (el === title) titleStart.current = performance.now();
        else {
          const index = cards.indexOf(el);
          const row = Math.floor(index / 4);
          rowStart ??= row;
          const stagger = mobile ? 0 : (index % 4) * 145 + (row - rowStart) * 220;
          const wait = Math.max(0, titleStart.current + 590 - performance.now());
          el.style.setProperty("--cue", wait + stagger + "ms");
        }
        el.classList.add("arrived");
        observer.unobserve(el);
      }
    }, { threshold: [.12] });
    section.classList.add("wall-ready");
    for (const el of [title, ...cards]) {
      if (!el.classList.contains("arrived")) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [expanded, mobile]);
}
