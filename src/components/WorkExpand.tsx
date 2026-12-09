import { site } from "@/content/site";

export function WorkExpand() {
  return (
    <section className="flex justify-center px-page py-[clamp(1rem,1.25vw,1.5rem)]">
      <p className="w-full max-w-[928px] font-mono text-intro text-ink">{site.intro}</p>
    </section>
  );
}
