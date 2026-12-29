import { GalleryImage } from "@/types/Gallery";

function normalizeGalleryItem(item: unknown): GalleryImage | null {
  if (typeof item === "string") {
    if (item === "") return null;
    const queryIndex = item.indexOf("?");
    const id = queryIndex === -1 ? item : item.slice(0, queryIndex);
    return { id, src: item };
  }

  if (item && typeof item === "object") {
    const candidate = item as { id?: unknown; src?: unknown };
    if (typeof candidate.id === "string" && typeof candidate.src === "string" && candidate.src !== "") {
      return item as GalleryImage;
    }
  }

  return null;
}

export default async function getGalleryImages(): Promise<GalleryImage[]> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_FORM_ENDPOINT}`, {
    method: "POST",
    body: JSON.stringify({
      type: "gallery",
      username: process.env.NEXT_PUBLIC_ARTIST_USERNAME,
    }),
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) throw new Error(`Gallery request failed with ${res.status}`);

  const data = await res.json();
  if (!Array.isArray(data)) return [];

  return data
    .map(normalizeGalleryItem)
    .filter((item): item is GalleryImage => item !== null);
}
