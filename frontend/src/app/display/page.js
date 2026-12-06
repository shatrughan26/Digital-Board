
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Archive, ChevronLeft, ChevronRight } from "lucide-react";
import api, { getAccessToken, getSavedUser, mediaUrl, subscribeToSavedUser } from "@/lib/api";

export default function DisplayPage() {
  const [notices, setNotices] = useState([]);
  const [index, setIndex] = useState(0);
  const [canManage, setCanManage] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    function updateManagementAccess() {
      const user = getSavedUser();
      setCanManage(
        Boolean(
          getAccessToken() &&
            ["Administrator", "Admin", "Faculty", "Super Admin"].includes(
              user?.role,
            ),
        ),
      );
    }

    updateManagementAccess();
    return subscribeToSavedUser(updateManagementAccess);
  }, []);

  async function loadContent() {
    try {
      const displayResponse = await api.get("/displays/1/notices/");
      setNotices(displayResponse.data.notices || []);
    } catch {
      try {
        const response = await api.get("/notices/", {
          params: { status: "Published" },
        });

        setNotices(response.data.results || response.data || []);
      } catch (error) {
        console.error("Unable to load notices:", error);
      }
    }
  }

  useEffect(() => {
    const initialLoad = window.setTimeout(loadContent, 0);

    const contentTimer = window.setInterval(() => {
      loadContent();
    }, 30000);

    return () => {
      window.clearTimeout(initialLoad);
      window.clearInterval(contentTimer);
    };
  }, []);

  useEffect(() => {
    if (notices.length <= 1) return;
    const rotationTimer = window.setInterval(() => {
      setIndex((current) => (current + 1) % notices.length);
    }, 10000);

    function handleKeyDown(event) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setIndex((current) => (current - 1 + notices.length) % notices.length);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setIndex((current) => (current + 1) % notices.length);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearInterval(rotationTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [notices.length]);

  const active = notices.length ? notices[index % notices.length] : null;

  const imagePath = active
    ? active.thumbnail || active.image || active.cover_image
    : null;

  async function removeFromDisplay() {
    if (
      !active ||
      !window.confirm(
        "Remove this poster from the public display? It will remain in your uploader profile.",
      )
    ) {
      return;
    }

    setArchiving(true);
    setActionError("");
    try {
      await api.post(`/notices/${active.id}/archive/`);
      const remainingNotices = notices.filter(
        (notice) => notice.id !== active.id,
      );
      setNotices(remainingNotices);
      setIndex((currentIndex) =>
        remainingNotices.length ? currentIndex % remainingNotices.length : 0,
      );
    } catch (error) {
      setActionError(
        error.response?.data?.detail || "Could not remove the poster from display.",
      );
    } finally {
      setArchiving(false);
    }
  }

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-black">
      {notices.length > 1 ? (
        <>
          <button
            type="button"
            onClick={() =>
              setIndex((current) => (current - 1 + notices.length) % notices.length)
            }
            className="absolute left-4 top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white backdrop-blur transition hover:bg-black/85"
            aria-label="Previous poster"
          >
            <ChevronLeft size={26} />
          </button>
          <button
            type="button"
            onClick={() =>
              setIndex((current) => (current + 1) % notices.length)
            }
            className="absolute right-4 top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white backdrop-blur transition hover:bg-black/85"
            aria-label="Next poster"
          >
            <ChevronRight size={26} />
          </button>
          <span className="sr-only" aria-live="polite">
            Poster {index + 1} of {notices.length}
          </span>
        </>
      ) : null}
      {canManage && active ? (
        <button
          type="button"
          onClick={removeFromDisplay}
          disabled={archiving}
          className="absolute right-4 top-4 z-10 flex items-center gap-2 rounded-lg bg-black/70 px-4 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-black/90 disabled:cursor-wait disabled:opacity-60"
          aria-label={`Remove ${active.title || "poster"} from display`}
        >
          <Archive size={18} />
          {archiving ? "Removing..." : "Remove from display"}
        </button>
      ) : null}
      {actionError ? (
        <p
          role="alert"
          className="absolute left-4 top-4 z-10 max-w-[calc(100%-2rem)] rounded-lg bg-red-950/90 px-4 py-3 text-sm font-semibold text-white"
        >
          {actionError}
        </p>
      ) : null}
      {imagePath ? (
        <Image
          src={mediaUrl(imagePath)}
          alt="Digital Board Display"
          fill
          priority
          unoptimized
          sizes="100vw"
          className="object-cover"
        />
      ) : null}
    </main>
  );
}
