import type { EventGalleryImage } from "@/components/EventProductPage";

/** A visitor's interview, last in the photo row of the January ticket pages. Starts silent. */
export const interviewSlide = (n: 1 | 2, alt: string): EventGalleryImage => ({
  src: `/interviews/21-agustos-roportaj-${n}.mp4`,
  poster: `/interviews/21-agustos-roportaj-${n}-poster.jpg`,
  mediaType: "video",
  // Keeps both the faces and the burned-in subtitles in the frame on phones.
  position: n === 1 ? "50% 50%" : "50% 64%",
  label: "röportaj",
  alt,
  controls: true,
  hideCaption: true,
});
