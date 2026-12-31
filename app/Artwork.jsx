import { basePath } from "./paths";
export function Desk() {
  return (
    <div className="desk rise">
      <img
        src={basePath + "/desk.png"}
        srcSet={basePath + "/retina/desk.png.webp 2x"}
        width="1536"
        height="1024"
        alt="My desk overlooking a houseboat in the Kerala backwaters"
        loading="lazy"
      />
      <img
        className="display"
        src={basePath + "/work/1.jpg"}
        alt=""
        loading="lazy"
      />
      <span aria-hidden="true" />
    </div>
  );
}
export function Road({ internships = false }) {
  const image = basePath + "/studio/" + (internships ? "india" : "experience");
  return (
    <div className={internships ? "road india-road rise" : "road rise"}>
      <img
        src={image + ".webp"}
        srcSet={`${image}-1086.webp 1086w, ${image}.webp 2172w, ${image}-4344.webp 4344w, ${image}-12288.webp 12288w`}
        sizes="(min-width: 1819px) 1600px, 88vw"
        width="2172"
        height="724"
        alt={internships
          ? "Three internship desks show interface wireframes, Python development and a storefront connected to a database"
          : "Code, a dashboard and mobile apps for Flash Communications alongside responsive layouts and wireframes for Smart Strong Solutions"}
        loading="lazy"
      />
      {!internships && <svg viewBox="0 0 2172 724" aria-hidden="true">
        <path d="M1660 560 C1500 555 1380 635 1000 587 S350 522 620 468" />
      </svg>}
    </div>
  );
}
export function Post() {
  return (
    <a
      className="post rise"
      href="mailto:mubarismuhammed33@gmail.com"
      aria-label="Email Muhammed"
    >
      <img
        src={basePath + "/post.png"}
        srcSet={basePath + "/retina/post.png.webp 2x"}
        alt=""
        loading="lazy"
      />
    </a>
  );
}
