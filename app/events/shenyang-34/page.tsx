import Lobby from "./lobby";
import "./teams.css";
export const metadata = {
  title: "沈阳市第34届魔方公开赛 · 团体组队",
  robots: { index: false },
};
export default function Page() {
  return (
    <section className="container sy34">
      <header>
        <div>
          <h1>沈阳市第34届魔方公开赛 · 团体组队</h1>
          <p>2027年1月2日　沈阳文化路万达广场</p>
        </div>
        <a
          href="https://cubing.com/competition/Cubing-Shenyang-34th-Open-2026"
          target="_blank"
          rel="noreferrer"
        >
          赛事规程 ↗
        </a>
      </header>
      <Lobby />
    </section>
  );
}
