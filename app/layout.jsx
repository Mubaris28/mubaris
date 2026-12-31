import "@fontsource-variable/inter-tight";
import "./base.css";
import "./theme.css";
import "./portfolio.css";
import "./wall.css";
export const metadata = {
  icons: { icon: "data:," },
  title: "Muhammed Mubaris — Full Stack Developer",
  description:
    "Indian full stack developer from Ernakulam, Kerala, currently working in Mauritius. Web and mobile projects, experience and contact.",
};
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
