/** Address of the picture the server draws for a shared card. */
export const sharePicture = (kind: "kart" | "wrapped", code: string, story = false) =>
  `/api/share-image?${kind}=${code}${story ? "&boy=hikaye" : ""}`;

export type ShareResult = "sent" | "copied" | "failed" | "closed";

/** Phones open their own share sheet; elsewhere the link is copied. */
export async function shareLink(url: string, text: string): Promise<ShareResult> {
  const touch = window.matchMedia("(pointer: coarse)").matches;
  if (touch && navigator.share) {
    try {
      await navigator.share({ text, url });
      return "sent";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "closed";
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    return "copied";
  } catch {
    return "failed";
  }
}

export async function downloadPicture(address: string, fileName: string) {
  const response = await fetch(address);
  if (!response.ok || response.redirected) throw new Error("picture not drawn");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(await response.blob());
  link.download = fileName;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}
