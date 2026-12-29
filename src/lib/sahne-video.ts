import type { EventGalleryImage } from "@/components/EventProductPage";

/** What a sahne night is like, told on stage in 35 seconds. */
export const sahneVideo = {
  src: "/gece/sahne-tanitim.mp4",
  poster: "/gece/sahne-tanitim-poster.jpg",
};

/** The same video in the photo row; starts silent, like the interview. */
export const sahneVideoSlide: EventGalleryImage = {
  ...sahneVideo,
  mediaType: "video",
  position: "50% 45%",
  label: "sahne videosu",
  alt: "Video: notwork sahne'yi iki kişi sahnede anlatıyor",
  controls: true,
  hideCaption: true,
};
