import { basePath } from "./paths";
import { useRef } from "react";
import Feature from "./Feature";
import useScene from "./useScene";

export default function Intro({ project }) {
  const ref = useRef(null);
  useScene(ref, project.id, true);
  return (
    <div className="scene" ref={ref}>
      <div className="stage">
        <div className="intro">
          <div className="identity">
            <h1>
              <svg viewBox="0 0 1100 158" aria-hidden="true">
                <path id="arc" d="M 10,145 Q 550,5 1090,145" fill="none" />
                <text>
                  <textPath
                    href="#arc"
                    textLength="1070"
                    lengthAdjust="spacingAndGlyphs"
                    startOffset="50%"
                    textAnchor="middle"
                  >
                    Muhammed Mubaris
                  </textPath>
                </text>
              </svg>
              <span>Muhammed Mubaris</span>
            </h1>
            <b>Full Stack Developer</b>
            <p>Home is Ernakulam, Kerala. I’m now based in Mauritius.</p>
          </div>
          <div className="landscape">
            <picture>
              <source
                media="(min-width:3000px)"
                srcSet={basePath + "/retina/island-8k.webp"}
              />
              <img
                width="1536"
                height="1024"
                src={basePath + "/retina/island.png.webp"}
                alt="Miniature island studio in Mauritius with a sailboat and Le Morne mountain"
                fetchPriority="high"
              />
            </picture>
            <div className="breeze" aria-hidden="true">
              {["west", "east", "tide"].map((part) => (
                <img
                  key={part}
                  className={part}
                  src={basePath + "/retina/island.png.webp"}
                  alt=""
                />
              ))}
            </div>
            <img
              data-source=""
              className="screen"
              src={`${basePath}/retina/${project.id}.jpg.webp`}
              alt=""
            />
          </div>
          <nav>
            <a href="#work">Work</a>
            <a href="#about">About</a>
            <a href={basePath + "/Muhammed-Mubaris.pdf"} download>
              Résumé
            </a>
            <a href="#contact">Contact</a>
          </nav>
        </div>
        <img
          className="flying"
          alt=""
          src={project.image}
          srcSet={`${basePath}/retina/${project.id}.jpg.webp 2x`}
        />
      </div>
      <Feature project={project} />
    </div>
  );
}
