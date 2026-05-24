"use client";

import { Camera, CheckCircle2, ImagePlus, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { compressImage } from "@/lib/image-compression";

type CaptureStatus = "idle" | "starting" | "ready" | "uploading" | "success" | "blocked";

export function UploadForm() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const previewUrlRef = useRef("");
  const [lastPreview, setLastPreview] = useState("");
  const [status, setStatus] = useState<CaptureStatus>("starting");
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function startCamera() {
      if (!navigator.mediaDevices?.getUserMedia) {
        if (isMounted) {
          setStatus("blocked");
          setError("Browser ini belum mendukung kamera langsung. Pakai upload foto sebagai cadangan.");
        }
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: "environment" },
            width: { ideal: 1440 },
            height: { ideal: 1920 }
          }
        });

        if (!isMounted) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        setError("");
        setStatus("ready");
      } catch {
        if (isMounted) {
          setStatus("blocked");
          setError("Kamera tidak bisa dibuka. Izinkan akses kamera atau upload foto dari galeri.");
        }
      }
    }

    startCamera();

    return () => {
      isMounted = false;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  async function uploadPhoto(photo: File) {
    setError("");
    setStatus("uploading");

    try {
      const formData = new FormData();
      formData.set("photo", photo);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Upload gagal.");
      }

      setLastPreview((currentPreview) => {
        if (currentPreview) {
          URL.revokeObjectURL(currentPreview);
        }

        const nextPreview = URL.createObjectURL(photo);
        previewUrlRef.current = nextPreview;
        return nextPreview;
      });
      setStatus("success");
      if (fileRef.current) {
        fileRef.current.value = "";
      }

      window.setTimeout(() => {
        if (streamRef.current) {
          setStatus("ready");
        }
      }, 1800);
    } catch (caught) {
      setStatus(streamRef.current ? "ready" : "blocked");
      setError(caught instanceof Error ? caught.message : "Upload gagal.");
    }
  }

  async function captureAndUpload() {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
      setError("Kamera belum siap. Coba lagi sebentar.");
      return;
    }

    const width = video.videoWidth || 1080;
    const height = video.videoHeight || 1440;
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");
    if (!context) {
      setError("Browser tidak bisa mengambil gambar dari kamera.");
      return;
    }

    context.drawImage(video, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/jpeg", 0.86);
    });

    if (!blob) {
      setError("Gagal mengambil foto. Coba lagi.");
      return;
    }

    await uploadPhoto(new File([blob], `wedding-shot-${Date.now()}.jpg`, { type: "image/jpeg" }));
  }

  async function uploadFallback(file?: File) {
    if (!file) {
      return;
    }

    try {
      const photo = await compressImage(file);
      await uploadPhoto(photo);
    } catch (caught) {
      setStatus("blocked");
      setError(caught instanceof Error ? caught.message : "Upload gagal.");
    }
  }

  const isBusy = status === "starting" || status === "uploading";
  const canCapture = status === "ready" || status === "success";

  return (
    <section className="camera-flow" aria-label="Ambil foto wedding">
      <div className={`camera-stage ${status === "blocked" ? "is-blocked" : ""}`}>
        <video ref={videoRef} className="camera-video" autoPlay muted playsInline />
        <canvas ref={canvasRef} className="camera-canvas" aria-hidden="true" />

        {status === "starting" ? (
          <div className="camera-overlay">
            <Loader2 className="spin" size={26} />
            Membuka kamera...
          </div>
        ) : null}

        {status === "blocked" ? (
          <div className="camera-overlay camera-fallback">
            <ImagePlus size={34} />
            <strong>Kamera belum aktif</strong>
            <span>Pilih foto dari galeri sebagai cadangan.</span>
            <label className="fallback-picker">
              Upload foto
              <input ref={fileRef} type="file" accept="image/*" capture="environment" onChange={(event) => uploadFallback(event.target.files?.[0])} />
            </label>
          </div>
        ) : null}
      </div>

      <button className="capture-button" type="button" disabled={!canCapture || isBusy} onClick={captureAndUpload}>
        {status === "uploading" ? <Loader2 className="spin" size={24} /> : <Camera size={24} />}
        {status === "uploading" ? "Mengirim..." : "Capture & kirim"}
      </button>

      {error ? <p className="error-text">{error}</p> : null}
      {status === "success" ? (
        <p className="success-text">
          <CheckCircle2 size={18} />
          Foto masuk ke galeri.
        </p>
      ) : null}

      <div className="latest-shot">
        <span>Preview terakhir</span>
        {lastPreview ? <img src={lastPreview} alt="Preview foto terakhir" /> : <p>Belum ada foto yang dikirim dari device ini.</p>}
      </div>
    </section>
  );
}
