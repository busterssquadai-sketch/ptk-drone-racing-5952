import { Hero } from "@/components/home/Hero";
import { TelemetryStrip } from "@/components/home/TelemetryStrip";
import { MissionBlock } from "@/components/home/MissionBlock";
import { FleetPreview } from "@/components/home/FleetPreview";
import { PilotsPreview } from "@/components/home/PilotsPreview";
import { KbPreview } from "@/components/home/KbPreview";
import { MediaPreview } from "@/components/home/MediaPreview";
import { CtaBand } from "@/components/home/CtaBand";
import { getDrones, getTeamStats } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";
import type { Metadata } from "next";

export const metadata: Metadata = pageMetadata({
  title: `${SITE.name} — гонки дронов ПТК НовГУ`,
  description: SITE.description,
  path: "/",
  og: "site",
  ogTitle: "ПТК 5952 — гонки дронов ПТК НовГУ",
  keywords: [
    "гонки дронов",
    "FPV",
    "drone racing",
    "ПТК НовГУ",
    "5952",
    "КСИК",
    "квадрокоптеры",
    "Великий Новгород",
    "студенческая команда",
  ],
});

export default function HomePage() {
  const drones = getDrones();
  const stats = getTeamStats();
  return (
    <>
      <Hero stats={{ totalHours: stats.totalHours, drones: stats.drones, wins: stats.wins, bestLap: stats.bestLap }} />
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
