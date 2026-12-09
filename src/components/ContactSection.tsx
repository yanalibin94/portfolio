import { ContactTrigger } from "@/components/MsnContact";
import { TypeCycle } from "@/components/TypeCycle";
import { site } from "@/content/site";

export function ContactSection() {
  return (
    <section
      id="contact"
      className="flex scroll-mt-32 flex-col items-center gap-[13px] px-page pt-[clamp(2.5rem,4vw,4rem)] pb-[clamp(4rem,6.25vw,7.5rem)] text-center"
    >
      <h2 className="min-h-[1.3em] font-display text-cta text-ink">
        <span className="sr-only">{site.contact.headings[0]}</span>
        <span aria-hidden="true">
          <TypeCycle phrases={site.contact.headings} />
        </span>
      </h2>
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 px-1">
        <p className="font-mono text-intro text-ink">{site.contact.lead}</p>
        <div className="flex flex-wrap items-center justify-center gap-x-[13px] gap-y-2">
          <a
            href={site.contact.linkedin}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 transition-opacity hover:opacity-60"
            aria-label="LinkedIn"
          >
            <img
              src="/images/icon-linkedin.svg"
              alt=""
              width={28}
              height={28}
            />
          </a>
          <ContactTrigger
            className="inline-flex shrink-0 transition-opacity hover:opacity-60"
            aria-label="Send a message"
          >
            <img src="/images/icon-mail.svg" alt="" width={24} height={24} />
          </ContactTrigger>
        </div>
      </div>
    </section>
  );
}
