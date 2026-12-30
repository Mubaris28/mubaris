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
export function Road() {
  return (
    <div className="road rise">
      <img
        src={basePath + "/road.png"}
        srcSet={basePath + "/retina/road.png.webp 2x"}
        alt="A winding road connects Flash Communications in Mauritius on the left with Smart Strong Solutions in Dubai on the right"
        loading="lazy"
      />
      <svg viewBox="0 0 2160 700" aria-hidden="true">
        <path d="M1650 560 C1490 520 1390 626 1130 574 S550 550 640 446 Q678 412 585 397" />
      </svg>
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
