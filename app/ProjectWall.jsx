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

export function useProjectWall(secondPage, mobile) {
  const titleStart = useRef(-Infinity);
  useEffect(() => {
    const section = document.getElementById("projects");
    const title = section.querySelector("h2");
    const cards = Array.from(section.querySelectorAll(".card"));
    // Preserve the beat across rows even when they enter in separate frames.
    let nextPoster = 0;
    const threshold = mobile ? .45 : .22;
    const observer = new IntersectionObserver(entries => {
      const now = performance.now();
      const visible = entries.filter(entry => entry.intersectionRatio >= threshold);
      if (visible.some(entry => entry.target === title)) {
        titleStart.current = now;
        title.classList.add("arrived");
        observer.unobserve(title);
      }
      const incoming = new Set(visible.map(entry => entry.target));
      for (const card of cards) {
        if (!incoming.has(card)) continue;
        const start = Math.max(now, titleStart.current + 1740, nextPoster);
        card.style.setProperty("--cue", (start - now) + "ms");
        card.classList.add("arrived");
        if (!mobile) nextPoster = start + 870;
        observer.unobserve(card);
      }
    }, { threshold, rootMargin: "0px 0px -8% 0px" });
    section.classList.add("wall-ready");
    for (const el of [title, ...cards]) {
      if (!el.classList.contains("arrived")) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [secondPage, mobile]);
}
