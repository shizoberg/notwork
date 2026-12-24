import * as Dialog from "@radix-ui/react-dialog";
import { Play, X } from "lucide-react";
import { RevealText } from "@/components/HomeMotion";

const videos = [1, 2, 3, 4].map((n) => ({
  src: `/interviews/21-agustos-roportaj-${n}.mp4`,
  poster: `/interviews/21-agustos-roportaj-${n}-poster.jpg`,
}));

/** Silent loops of attendee interviews; a tap opens one with sound. */
export function InterviewReels({ title = "gelenler anlatıyor" }: { title?: string }) {
  return (
    <section className="iv">
      <h2 className="ev-in">
        <RevealText text={title} effect="rise" />
      </h2>
      <ul>
        {videos.map(({ src, poster }, index) => (
          <li key={src}>
            <Dialog.Root>
              <Dialog.Trigger aria-label={`${index + 1}. röportajı sesli izle`}>
                <video
                  src={src}
                  poster={poster}
                  muted
                  loop
                  autoPlay
                  playsInline
                  preload="metadata"
                />
                <span aria-hidden="true">
                  <Play size={22} fill="currentColor" />
                </span>
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Overlay className="np-shade" />
                <Dialog.Content className="iv-player" aria-describedby={undefined}>
                  <Dialog.Title className="sr-only">Katılımcı röportajı {index + 1}</Dialog.Title>
                  <video src={src} poster={poster} controls autoPlay playsInline />
                  <Dialog.Close className="np-close" aria-label="Kapat">
                    <X size={24} aria-hidden="true" />
                  </Dialog.Close>
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
          </li>
        ))}
      </ul>
    </section>
  );
}
