"use client";

import { Camera, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { PhotoGrid, type GalleryPhoto } from "@/components/photo-grid";

export default function GalleryPage() {
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPhotos = useCallback(async () => {
    setError("");
    const response = await fetch("/api/photos", { cache: "no-store" });
    const payload = await response.json();

    if (!response.ok) {
      setError(payload.error || "Gagal memuat galeri.");
      return;
    }

    setPhotos(payload.photos);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    void loadPhotos();
    const interval = window.setInterval(loadPhotos, 5000);
    return () => window.clearInterval(interval);
  }, [loadPhotos]);

  return (
    <main className="page-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Live gallery</p>
          <h1>Perspektif Tamu</h1>
        </div>
        <div className="topbar-actions">
          <button className="icon-button" onClick={loadPhotos} aria-label="Refresh galeri">
            <RefreshCw size={18} />
          </button>
          <Link className="primary-link" href="/">
            <Camera size={18} />
            Upload
          </Link>
        </div>
      </header>
      {error ? <p className="error-text">{error}</p> : null}
      {isLoading ? <p className="muted">Memuat foto...</p> : <PhotoGrid photos={photos} emptyText="Belum ada foto. Jadilah yang pertama upload." />}
    </main>
  );
}
