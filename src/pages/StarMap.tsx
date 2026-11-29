import Planetarium from "@/components/Planetarium";
import { PaperPage } from "@/components/PaperPage";

export default function StarMap() {
  return (
    <PaperPage wide sky="night" title="The star map" intro="Set the time and place. Find what rises above your horizon.">
      <Planetarium />
    </PaperPage>
  );
}
