import type { EventGalleryImage } from "@/components/EventProductPage";

/** A visitor's interview, last in the photo row of the January ticket pages. Starts silent. */
export const interviewSlide = (n: 1 | 2, alt: string): EventGalleryImage => ({
  src: `/interviews/21-agustos-roportaj-${n}.mp4`,
  poster: `/interviews/21-agustos-roportaj-${n}-poster.jpg`,
  mediaType: "video",
  label: "röportaj",
  alt,
  controls: true,
  hideCaption: true,
});
