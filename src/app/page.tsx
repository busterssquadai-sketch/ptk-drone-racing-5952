import { Hero } from "@/components/home/Hero";
import { TelemetryStrip } from "@/components/home/TelemetryStrip";
import { MissionBlock } from "@/components/home/MissionBlock";
import { FleetPreview } from "@/components/home/FleetPreview";
import { PilotsPreview } from "@/components/home/PilotsPreview";
import { KbPreview } from "@/components/home/KbPreview";
import { MediaPreview } from "@/components/home/MediaPreview";
import { CtaBand } from "@/components/home/CtaBand";
import { getDrones, getTeamStats } from "@/lib/data";

export default function HomePage() {
  const drones = getDrones();
  const stats = getTeamStats();
  return (
    <>
      <Hero stats={{ totalHours: stats.totalHours, drones: stats.drones, wins: stats.wins }} />
      <TelemetryStrip />
      <MissionBlock />
      <FleetPreview drones={drones} />
      <PilotsPreview />
      <KbPreview />
      <MediaPreview />
      <CtaBand />
    </>
  );
}
