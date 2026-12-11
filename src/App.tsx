import { Nav } from "./components/ic/Nav";
import { CursorTrail } from "./components/ic/CursorTrail";
import { Konami } from "./components/ic/Konami";
import { DotHero } from "./components/ic/DotHero";
import { PixelMultiply } from "./components/ic/PixelMultiply";
import { WorldParallax } from "./components/ic/WorldParallax";
import { QuestLog } from "./components/ic/QuestLog";
import { PartySelect } from "./components/ic/PartySelect";
import { Outro } from "./components/ic/Outro";
import { MotionToggle } from "./components/ic/MotionToggle";
import { Portfolio } from "./components/ic/Portfolio";

export function App() {
  return (
    <div className="ic">
      <CursorTrail />
      <Konami />
      <Nav />
      <MotionToggle />
      <main>
        <DotHero />
        <PixelMultiply />
        <WorldParallax />
        <QuestLog />
        <Portfolio />
        <PartySelect />
      </main>
      <Outro />
    </div>
  );
}
