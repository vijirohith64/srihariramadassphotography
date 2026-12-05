import { getSiteConfig } from "@/lib/queries";
import { CurrentWorkManager } from "@/components/admin/CurrentWorkManager";

export const dynamic = "force-dynamic";

export default async function AdminCurrentWorkPage() {
  const config = await getSiteConfig();

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="border-b border-[#292929] pb-5">
        <p className="text-xs uppercase tracking-[0.2em] text-[#686868]">
          In Progress
        </p>
        <h1 className="mt-1 font-serif text-4xl font-light text-white">
          Current Work
        </h1>
      </div>

      <CurrentWorkManager initialConfig={config} />
    </div>
  );
}
