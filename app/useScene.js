import { useLayoutEffect } from "react";

const mix = (a, b, t) => a + (b - a) * t;
function progress(x, start = 0, end = 1) {
  const t = Math.max(0, Math.min(1, (x - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

export default function useScene(ref, id) {
  useLayoutEffect(() => {
    const root = ref.current;
    const get = (s) => root.querySelector(s);
    const intro = get(".intro"),
      stage = get(".stage"),
      land = get(".landscape");
    const work = get("#work"),
      feature = get(".feature"),
      target = get(".target");
    const source = get(".screen"),
      preview = get(".flying");
    const reduced = matchMedia(
      "(prefers-reduced-motion:reduce),(max-height:480px)",
    );
    let frame, travel, start, from, to, width, height, last;

    function measure() {
      cancelAnimationFrame(frame);
      last = undefined;
      land.style.transform = feature.style.transform = "";
      const stageBox = stage.getBoundingClientRect();
      const workBox = work.getBoundingClientRect();
      const island = land.getBoundingClientRect();
      const a = source.getBoundingClientRect(),
        b = target.getBoundingClientRect();
      width = stageBox.width;
      height = stageBox.height;
      start = root.getBoundingClientRect().top + scrollY;
      travel = work.offsetTop;
      from = {
        x: a.left + a.width / 2 - stageBox.left,
        y: a.top + a.height / 2 - stageBox.top,
        w: parseFloat(window.getComputedStyle(source).width),
        h: parseFloat(window.getComputedStyle(source).height),
      };
      to = {
        x: b.left + b.width / 2 - stageBox.left,
        y: b.top + b.height / 2 - workBox.top,
        w: b.width,
        h: b.height,
      };
      // Keep the stage pinned without reserving a blank viewport after the feature.
      root.style.setProperty(
        "--tail",
        reduced.matches ? "0px" : Math.max(0, height - workBox.height) + "px",
      );
      land.style.transformOrigin =
        a.left +
        a.width / 2 -
        island.left +
        "px " +
        (a.top + a.height / 2 - island.top) +
        "px";
      land.style.setProperty("--island-scale", island.width / 3072);
      preview.style.width = b.width + "px";
      preview.style.height = b.height + "px";
      draw();
    }
    function draw() {
      frame = 0;
      const offset = scrollY - start;
      const t = reduced.matches ? 0 : Math.max(0, Math.min(1, offset / travel));
      if (last === t) return;
      last = t;
      const active = t > 0 && t < 1;
      const dock = progress(t, 0.635, 0.9);
      const reveal = progress(t, 0.9, 0.96);
      const approach = progress(t, 0, 0.56);
      const lift = progress(t, 0.31, 0.67);
      const zoom = 1 + approach * 3.3;
      const dx = (width / 2 - from.x) * approach,
        dy = (height / 2 - from.y) * approach;
      land.classList.toggle("busy", t > 0.03);
      land.style.transform = active
        ? "translate3d(" + dx + "px," + dy + "px,0) scale(" + zoom + ")"
        : "";
      intro.style.opacity = 1 - progress(t, 0.4, 0.62);
      get(".identity").style.opacity = get("nav").style.opacity =
        1 - progress(t, 0, 0.18);
      intro.inert = t > 0.18;
      work.inert = !reduced.matches && t < 0.91;
      stage.style.visibility = t === 1 ? "hidden" : "visible";
      source.style.visibility = t > 0 ? "hidden" : "visible";
      work.style.opacity = reduced.matches ? 1 : reveal;
      feature.style.transform =
        active && t > 0.65
          ? "translateY(" + Math.min(0, offset - travel) + "px)"
          : "";
      preview.style.visibility = active && t < 0.98 ? "visible" : "hidden";
      if (!active) return;
      // The display shares the island pivot until it clears the bezel.
      const peak = Math.min(width * 0.88, height * 1.24, 1280);
      const x = mix(from.x + dx, to.x, dock),
        y = mix(from.y + dy, to.y, dock);
      const w = mix(mix(from.w * zoom, peak, lift), to.w, dock);
      const h = mix(mix(from.h * zoom, peak / 1.6, lift), to.h, dock);
      preview.style.opacity = 1 - progress(t, 0.96, 0.98);
      preview.style.transform =
        "translate3d(" +
        x +
        "px," +
        y +
        "px,0) scale(" +
        w / to.w +
        "," +
        h / to.h +
        ") rotate(" +
        -1.5 * (1 - lift) +
        "deg) skewX(" +
        2.6 * (1 - lift) +
        "deg) translate(-50%,-50%)";
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    const observer = new ResizeObserver(measure);
    for (const el of [stage, land, source, work, target]) observer.observe(el);
    window.addEventListener("scroll", schedule, { passive: true });
    reduced.addEventListener("change", measure);
    measure();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      reduced.removeEventListener("change", measure);
    };
  }, [ref, id]);
}
