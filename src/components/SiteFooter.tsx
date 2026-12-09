import { site } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto flex min-h-[clamp(5rem,6.3vw,7.5rem)] flex-col items-center justify-center gap-1 border-t border-rule px-page py-6">
      <p className="text-center text-[10px] leading-normal text-ink-soft">
        {site.contact.location}
      </p>
      <p className="text-center text-[10px] leading-normal text-ink-soft">
        {site.footer.copyright}
      </p>
    </footer>
  );
}
