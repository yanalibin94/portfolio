import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { FloatingUseCases } from "@/components/FloatingUseCases";
import { site } from "@/content/site";

export function Hero() {
  return (
    <div className="relative overflow-visible">
      <div className="flex min-w-0 max-w-full flex-col items-stretch px-page pt-[clamp(1.75rem,2.24vw,2.6875rem)] pb-[clamp(6.5rem,24vw,8.5rem)] md:pb-[clamp(3.25rem,5vw,4rem)]">
        <h1
          className="mx-auto mb-[clamp(0.35rem,1.2vw,0.85rem)]"
          style={{ width: "min(960px, calc(100vw - 2.5rem))" }}
        >
          <img
            src={site.hero.wordmark}
            alt={`${site.hero.greeting}, ${site.hero.name}`}
            className="mx-auto block h-auto w-full max-w-[785px] select-none"
            draggable={false}
          />
        </h1>

        <div
          className="relative mx-auto overflow-visible pb-[4%]"
          style={{ width: "min(960px, calc(100vw - 2.5rem))" }}
        >
          <BeforeAfterSlider />
          <FloatingUseCases />
        </div>

        <div className="mx-auto mt-[clamp(0.75rem,1.2vw,1.25rem)] h-[48px] w-px bg-ink" aria-hidden />
      </div>
    </div>
  );
}
