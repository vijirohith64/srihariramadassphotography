import { getSiteConfig } from "@/lib/queries";
import { SettingsManager } from "@/components/admin/SettingsManager";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const config = await getSiteConfig();

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="border-b border-[#292929] pb-5">
        <p className="text-xs uppercase tracking-[0.2em] text-[#686868]">
          Configuration
        </p>
        <h1 className="mt-1 font-serif text-4xl font-light text-white">
          Website Settings
        </h1>
      </div>

      <SettingsManager initialConfig={config} />
    </div>
  );
}
