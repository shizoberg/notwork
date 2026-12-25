import * as Dialog from "@radix-ui/react-dialog";
import { Link } from "@tanstack/react-router";
import { Play, X } from "lucide-react";
import { useEffect, useState } from "react";
import { COOKIE_CONSENT_CHANGED_EVENT, getCookieConsent } from "@/lib/privacy-choice";
import { todayInTurkey } from "@/lib/site-events";
import { shortDay } from "@/lib/night-card";
import { wrapped, wrappedNights, wrappedSeasonEnds } from "@/lib/wrapped-2026";

const key = "notwork-pop-up-seen";
// Never over a ticket page: nothing should stand between a visitor and the ticket.
const places = ["/", "/etkinlikler", "/networking", "/merch"];
const wrappedSeason = () => todayInTurkey() <= wrappedSeasonEnds;

function seen() {
  try {
    return window.localStorage.getItem(key) !== null;
  } catch {
    return true;
  }
}

function remember() {
  try {
    window.localStorage.setItem(key, "1");
  } catch {
    // Without storage `seen` is always true, so the invitation never opens.
  }
}

/** Greets each visitor once a season with the year's story, after the cookie question is settled. */
export function WrappedInvite({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const here = places.includes(pathname);
  useEffect(() => {
    if (pathname.startsWith("/wrapped")) remember();
    if (!here || !wrappedSeason() || seen()) return;
    let timer = 0;
    const show = () => {
      if (getCookieConsent() === null) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setOpen(true), 900);
    };
    show();
    window.addEventListener(COOKIE_CONSENT_CHANGED_EVENT, show);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(COOKIE_CONSENT_CHANGED_EVENT, show);
    };
  }, [here, pathname]);
  const change = (next: boolean) => {
    setOpen(next);
    if (!next) remember();
  };
  return (
    <Dialog.Root open={open && here} onOpenChange={change}>
      <Dialog.Portal>
        <Dialog.Overlay className="np-shade" />
        <Dialog.Content className="wi">
          <i aria-hidden="true" />
          <Dialog.Title>
            <span>notwork</span> <span>wrapped</span> <span>2026</span>
          </Dialog.Title>
          <Dialog.Description>
            Yılın hazır. {shortDay(wrappedNights[0].dateIso)}&apos;tan{" "}
            {shortDay(wrappedNights[wrappedNights.length - 1].dateIso)}&apos;a,{" "}
            {wrapped.cities.length} şehir ve sen.
          </Dialog.Description>
          <Dialog.Close asChild>
            <Link
              to="/wrapped"
              search={{ izle: true }}
              className="wr-go"
              data-analytics-label="Wrapped daveti: izle"
            >
              <Play size={20} fill="currentColor" aria-hidden="true" /> İzle
            </Link>
          </Dialog.Close>
          <Dialog.Close className="np-close" aria-label="Kapat">
            <X size={24} aria-hidden="true" />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
