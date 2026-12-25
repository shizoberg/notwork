import type { MerchProduct } from "@/lib/merch";

export function ProductPhoto({ photo }: { photo: MerchProduct["photos"][number] }) {
  return (
    <span className="ms-photo" data-zoom={photo.zoom}>
      <img src={`/community/${photo.n}.jpg`} alt={photo.alt} />
    </span>
  );
}
