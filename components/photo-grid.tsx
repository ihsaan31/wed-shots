import { formatPhotoTime } from "@/lib/format";

export type GalleryPhoto = {
  id: string;
  imageUrl: string;
  guestName?: string;
  caption?: string;
  createdAt: string;
};

export function PhotoGrid({ photos, emptyText }: { photos: GalleryPhoto[]; emptyText: string }) {
  if (photos.length === 0) {
    return <p className="empty-state">{emptyText}</p>;
  }

  return (
    <section className="photo-grid">
      {photos.map((photo) => (
        <article className="photo-card" key={photo.id}>
          <img src={photo.imageUrl} alt={photo.caption || photo.guestName || "Foto wedding"} loading="lazy" />
          <div className="photo-caption">
            <div>
              <strong>{photo.guestName || "Anonim"}</strong>
              {photo.caption ? <p>{photo.caption}</p> : null}
            </div>
            <span>{formatPhotoTime(photo.createdAt)}</span>
          </div>
        </article>
      ))}
    </section>
  );
}
