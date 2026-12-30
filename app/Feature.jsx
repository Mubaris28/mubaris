import { basePath } from "./paths";
export default function Feature({ project }) {
  return (
    <section id="work" tabIndex={-1}>
      <div className="feature">
        <img
          className="target"
          src={project.image}
          srcSet={`${basePath}/retina/${project.id}.jpg.webp 2x`}
          alt={project.name + " homepage"}
        />
        <div className="caption">
          <h2>Selected work</h2>
          <h3>{project.name}</h3>
          <small>{project.type}</small>
          <p>{project.description}</p>
          <a
            className="cta"
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            View project ↗
          </a>
          <a href="#projects">Project index ↓</a>
        </div>
      </div>
    </section>
  );
}
