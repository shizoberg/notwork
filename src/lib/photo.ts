// Netlify resizes our photos and serves them as WebP, about a quarter of the JPG's size on a phone.
// The service only exists on Netlify, so local development shows the original file.
const widths = [200, 400, 640, 828, 1080];

export const resizedPhoto = (src: string, width: number) =>
  import.meta.env.PROD
    ? `/.netlify/images?${new URLSearchParams({ url: src, w: String(width), q: "70" })}`
    : src;

/** `srcSet` and `sizes` for an <img>; `sizes` says how wide the photo is shown. */
export const photoSizes = (src: string, sizes: string) =>
  import.meta.env.PROD && /^\/.+\.(jpe?g|png)$/.test(src)
    ? { srcSet: widths.map((width) => `${resizedPhoto(src, width)} ${width}w`).join(", "), sizes }
    : undefined;
