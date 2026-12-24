/** Pages where guests write about what they lived. No analytics or ad pixel runs here. */
export function isKulisPath(pathname: string) {
  return /^\/kulis(-panel|-sahne)?\/?$/.test(pathname);
}

export const kulisLimits = { min: 20, max: 600 };

export type KulisStory = {
  id: string;
  text: string;
  status: "new" | "approved" | "rejected";
  createdAt: string;
};
export type KulisState = { open: boolean; live: string | null };
export type KulisStage = { open: boolean; text: string | null };

export async function kulisRequest<T>(body: Record<string, unknown>): Promise<T> {
  const response = await fetch("/api/kulis", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error((await response.text()).slice(0, 160) || "Bir sorun oldu.");
  return (await response.json()) as T;
}
