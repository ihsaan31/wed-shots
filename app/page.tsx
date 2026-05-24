import { Images, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { UploadForm } from "@/components/upload-form";
import { eventConfig } from "@/lib/env";

export default function HomePage() {
  return (
    <main className="page-shell">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">{eventConfig.eventName}</p>
          <h1>{eventConfig.coupleNames}</h1>
          <p className="lede">
            Buka kamera, tekan capture, fotonya langsung masuk ke galeri bersama.
          </p>
          <div className="hero-actions">
            <Link className="secondary-link" href="/gallery">
              <Images size={18} />
              Lihat galeri
            </Link>
            <Link className="icon-link" href="/admin" aria-label="Admin">
              <LockKeyhole size={18} />
            </Link>
          </div>
        </div>
        <div className="upload-panel" aria-label="Upload foto wedding">
          <UploadForm />
        </div>
      </section>
    </main>
  );
}
