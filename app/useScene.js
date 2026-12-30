import { useLayoutEffect } from "react";
const clamp = (x) => Math.min(1, Math.max(0, x));
function ease(x) {
  x = clamp(x);
  return x * x * (3 - 2 * x);
}
const mix = (a, b, t) => a + (b - a) * t;

export default function useScene(ref, id, island = false) {
  useLayoutEffect(() => {
    const root = ref.current;
    const find = (s) => root.querySelector(s);
    const intro = find(".intro"),
      stage = find(".stage"),
      flying = find(".flying");
    const end = find("#work"),
      target = find(".target"),
      source = find("[data-source]");
    const wall = find(".wall"),
      landscape = find(".landscape");
    const preference = matchMedia(
      "(prefers-reduced-motion: reduce), (max-height:480px)",
    );
    const identity = find(".identity"),
      nav = find("nav");
    let flyingWidth,
      frame,
      previous = -1,
      start,
      distance,
      from,
      to,
      width,
      height;
    let lastTime = 0;

    function measure() {
      const box = root.getBoundingClientRect();
      start = box.top + scrollY;
      flyingWidth = flying.offsetWidth;
      width = stage.offsetWidth;
      height = stage.offsetHeight;
      distance = end.offsetTop;
      if (landscape) landscape.style.transform = "";
      const bounds = landscape.getBoundingClientRect();
      landscape.style.setProperty("--island-scale", bounds.width / 3072);
      const a = source.getBoundingClientRect(),
        b = target.getBoundingClientRect();
      const angle = island ? 0 : (-10 * Math.PI) / 180;
      const w = a.width;
      from = {
        x: a.left + a.width / 2 - box.left,
        y: a.top + a.height / 2 - stage.getBoundingClientRect().top,
        w,
        angle,
      };
      to = {
        x: b.left + b.width / 2 - box.left,
        y: b.top + b.height / 2 - end.getBoundingClientRect().top,
        w: b.width,
      };
      const pivotX = a.left + a.width / 2 - bounds.left;
      const pivotY = a.top + a.height / 2 - bounds.top;
      landscape.style.transformOrigin = pivotX + "px " + pivotY + "px";
      landscape.classList.remove("busy");
      previous = -1;
      cancelAnimationFrame(frame);
      render();
    }
    function render(time) {
      frame = 0;
      const goal = distance ? clamp((scrollY - start) / distance) : 1;
      const dt = Math.min(32, Math.max(1, (time || 0) - lastTime));
      lastTime = time || 0;
      let t = goal;
      if (
        time &&
        previous >= 0 &&
        !preference.matches &&
        goal > 0 &&
        goal < 0.97 &&
        Math.abs(goal - previous) < 0.15
      ) {
        t = mix(previous, goal, 1 - Math.exp(-dt / 22));
        if (Math.abs(goal - t) > 0.00015) schedule();
        else t = goal;
      }
      if (t === previous) return;

      if (previous > 0.05 !== t > 0.05)
        landscape.classList.toggle("busy", t > 0.05);
      previous = t;
      const reduced = preference.matches;
      // Keep the same image under the scroll position in either direction.
      const active = !reduced && t > 0 && t < 1;
      intro.inert = !reduced && t > 0.38;
      end.inert = !reduced && t < 0.8;
      stage.style.visibility = !reduced && t === 1 ? "hidden" : "visible";
      intro.style.opacity = reduced
        ? 1
        : 1 - ease(island ? (t - 0.39) / 0.25 : t / 0.53);
      if (identity)
        identity.style.opacity = nav.style.opacity = reduced
          ? 1
          : 1 - ease(t / 0.21);
      end.style.opacity = reduced ? 1 : ease((t - 0.76) / 0.21);
      source.style.opacity = active ? 0 : 1;
      target.style.opacity = active ? 0 : 1;
      flying.style.visibility = active ? "visible" : "hidden";
      if (!active) {
        if (landscape) landscape.style.transform = "";
        return;
      }
      // Expand to a centered preview, then dock beside the project details.
      const rise = ease(t / 0.63),
        settle = ease((t - 0.63) / 0.37);
      const peak = Math.min(width * 0.9, height * 1.25);
      let x = mix(mix(from.x, width / 2, rise), to.x, settle);
      let y = mix(mix(from.y, height / 2, rise), to.y, settle);
      let size = mix(mix(from.w, peak, rise), to.w, settle);
      if (island) {
        const zoom = ease(t / 0.68);
        // Keep the initial approach and ease out the background zoom as the screen takes over.
        const approach = 1 + zoom * 6;
        const scale =
          approach > 2.25
            ? 2.25 + 1.6 * (1 - Math.exp(-(approach - 2.25) / 1.6))
            : approach;
        const dx = (width / 2 - from.x) * zoom,
          dy = (height / 2 - from.y) * zoom;
        if (t < 0.65)
          landscape.style.transform =
            "translate(" + dx + "px," + dy + "px) scale(" + scale + ")";
        const enter = ease((t - 0.27) / 0.39);
        size = mix(mix(from.w * scale, peak, enter), to.w, settle);
        x = mix(from.x + dx, to.x, settle);
        y = mix(from.y + dy, to.y, settle);
      }
      // Keep the frame and the destination pixel-aligned at handoff.
      flying.style.transform =
        "translate3d(" +
        x +
        "px," +
        y +
        "px,0) rotate(" +
        from.angle * (1 - rise) +
        "rad) scale(" +
        size / flyingWidth +
        ") translate(-50%,-50%)";
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(render);
    }
    const resize = new ResizeObserver(measure);
    for (const el of [root, source, target, stage, end]) resize.observe(el);
    window.addEventListener("scroll", schedule, { passive: true });
    preference.addEventListener("change", measure);
    wall?.addEventListener("scroll", measure, { passive: true });
    measure();
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      preference.removeEventListener("change", measure);
      wall?.removeEventListener("scroll", measure);
    };
  }, [ref, id, island]);
}
