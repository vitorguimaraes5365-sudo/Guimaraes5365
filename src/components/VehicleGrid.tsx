import type { Vehicle } from "@/lib/db/schema";
import type { StoreSettings } from "@/lib/settings";
import { contactLink } from "@/lib/whatsapp";
import { interestMessage } from "@/lib/messages";
import { VehicleCard } from "./VehicleCard";
import { siteUrl } from "@/lib/seo";

export function VehicleGrid({ list, s }: { list: Vehicle[]; s: StoreSettings }) {
  return (
    <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((v) => (
        <VehicleCard key={v.id} v={v} interestHref={contactLink(s, interestMessage(v, siteUrl()))} />
      ))}
    </div>
  );
}
