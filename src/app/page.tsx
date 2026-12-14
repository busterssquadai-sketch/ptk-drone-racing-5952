import { Hero } from "@/components/home/Hero";
import { TelemetryStrip } from "@/components/home/TelemetryStrip";
import { MissionBlock } from "@/components/home/MissionBlock";
import { FleetPreview } from "@/components/home/FleetPreview";
import { PilotsPreview } from "@/components/home/PilotsPreview";
import { KbPreview } from "@/components/home/KbPreview";
import { MediaPreview } from "@/components/home/MediaPreview";
import { CtaBand } from "@/components/home/CtaBand";

export default function HomePage() {
  return (
    <>
      <Hero />
      <TelemetryStrip />
      <MissionBlock />
      <FleetPreview />
      <PilotsPreview />
      <KbPreview />
      <MediaPreview />
      <CtaBand />
    </>
  );
}
