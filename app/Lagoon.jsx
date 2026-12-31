import { useEffect, useRef } from "react";
export default function Lagoon() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const land = canvas.closest(".landscape");
    const image = land.querySelector("picture img");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let last = -100,
      model,
      frame,
      disposed = false,
      visible = false;
    function draw(now) {
      frame = 0;
      if (
        !visible ||
        !model ||
        canvas.parentElement.style.visibility === "hidden"
      )
        return;
      if (reduced.matches || now - last >= 15) {
        model.render(
          reduced.matches ? 0 : now / 1000,
          Number(land.dataset.turn || 0),
        );
        last = now;
      }
      if (!reduced.matches) frame = requestAnimationFrame(draw);
    }
    function wake() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    observer.observe(canvas);
    reduced.addEventListener("change", wake);
    window.addEventListener("scroll", wake, { passive: true });
    if (reduced.matches) {
      observer.disconnect();
      reduced.removeEventListener("change", wake);
      window.removeEventListener("scroll", wake);
      return;
    }
    import("./sea")
      .then((module) =>
        Promise.all([module, module.loadHarbour(), image.decode()]),
      )
      .then(([module, asset]) => {
        if (disposed) return;
        model = module.sea(canvas, image, asset);
        wake();
      })
      .catch(() => (canvas.hidden = true));
    return () => {
      disposed = true;
      observer.disconnect();
      reduced.removeEventListener("change", wake);
      window.removeEventListener("scroll", wake);
      cancelAnimationFrame(frame);
      model?.dispose();
    };
  }, []);
  return (
    <div className="lagoon" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}
