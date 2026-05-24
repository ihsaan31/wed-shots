"use client";

import { Download, EyeOff, ImagePlus, LockKeyhole, RefreshCw } from "lucide-react";
import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { formatPhotoTime } from "@/lib/format";

type AdminPhoto = {
  id: string;
  imageUrl: string;
  guestName?: string;
  caption?: string;
  createdAt: string;
  isHidden: boolean;
};

export default function AdminPage() {
  const [pin, setPin] = useState("");
  const [isAuthed, setIsAuthed] = useState(false);
  const [photos, setPhotos] = useState<AdminPhoto[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const loadPhotos = useCallback(async () => {
    setIsLoading(true);
    setError("");
    const response = await fetch("/api/admin/photos", { cache: "no-store" });
    const payload = await response.json();
    setIsLoading(false);

    if (response.status === 401) {
      setIsAuthed(false);
      return;
    }

    if (!response.ok) {
      setError(payload.error || "Gagal memuat foto.");
      return;
    }

    setIsAuthed(true);
    setPhotos(payload.photos);
  }, []);

  useEffect(() => {
    void loadPhotos();
  }, [loadPhotos]);

  async function submitPin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin })
    });
    const payload = await response.json();

    if (!response.ok) {
      setError(payload.error || "PIN salah.");
      return;
    }

    setPin("");
    setIsAuthed(true);
    await loadPhotos();
  }

  async function hidePhoto(id: string) {
    const response = await fetch(`/api/admin/photos/${id}/hide`, { method: "POST" });
    const payload = await response.json();

    if (!response.ok) {
      setError(payload.error || "Gagal menyembunyikan foto.");
      return;
    }

    setPhotos((current) => current.map((photo) => (photo.id === id ? { ...photo, isHidden: true } : photo)));
  }

  if (!isAuthed) {
    return (
      <main className="page-shell compact-shell">
        <section className="auth-panel">
          <div className="panel-title">
            <LockKeyhole size={22} />
            <span>Admin</span>
          </div>
          <form onSubmit={submitPin} className="stack-form">
            <label>
              PIN admin
              <input
                value={pin}
                onChange={(event) => setPin(event.target.value)}
                inputMode="numeric"
                type="password"
                autoComplete="current-password"
                placeholder="Masukkan PIN"
              />
            </label>
            {error ? <p className="error-text">{error}</p> : null}
            <button className="primary-button" type="submit">
              <LockKeyhole size={18} />
              Masuk
            </button>
          </form>
          <Link className="secondary-link full-width" href="/">
            <ImagePlus size={18} />
            Kembali upload
          </Link>
        </section>
      </main>
    );
  }

  const activeCount = photos.filter((photo) => !photo.isHidden).length;

  return (
    <main className="page-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>{activeCount} foto aktif</h1>
        </div>
        <div className="topbar-actions">
          <button className="icon-button" onClick={loadPhotos} aria-label="Refresh admin">
            <RefreshCw size={18} />
          </button>
          <a className="primary-link" href="/api/admin/export">
            <Download size={18} />
            ZIP
          </a>
        </div>
      </header>
      {error ? <p className="error-text">{error}</p> : null}
      {isLoading ? <p className="muted">Memuat foto...</p> : null}
      <section className="admin-grid">
        {photos.map((photo) => (
          <article className={`admin-card ${photo.isHidden ? "is-hidden" : ""}`} key={photo.id}>
            <img src={photo.imageUrl} alt={photo.caption || photo.guestName || "Foto wedding"} />
            <div className="admin-card-body">
              <p className="photo-meta">{formatPhotoTime(photo.createdAt)}</p>
              <strong>{photo.guestName || "Anonim"}</strong>
              {photo.caption ? <p>{photo.caption}</p> : null}
              <button className="danger-button" disabled={photo.isHidden} onClick={() => hidePhoto(photo.id)}>
                <EyeOff size={16} />
                {photo.isHidden ? "Disembunyikan" : "Sembunyikan"}
              </button>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
