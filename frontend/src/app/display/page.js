"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Clock3, WifiOff } from "lucide-react";
import Image from "next/image";
import api, { mediaUrl } from "@/lib/api";

export default function DisplayPage() {
  const [notices, setNotices] = useState([]);
  const [events, setEvents] = useState([]);
  const [index, setIndex] = useState(0);
  const [now, setNow] = useState(new Date());
  const [error, setError] = useState("");

  async function loadContent() {
    setError("");
    try {
      const displayResponse = await api.get("/displays/1/notices/");
      setNotices(displayResponse.data.notices || []);
      setEvents(displayResponse.data.events || []);
      return;
    } catch {
      try {
        const [noticeResponse, eventResponse] = await Promise.allSettled([
          api.get("/notices/", { params: { status: "Published" } }),
          api.get("/events/", { params: { upcoming: "true" } }),
        ]);
        if (noticeResponse.status === "fulfilled") {
          setNotices(noticeResponse.value.data.results || noticeResponse.value.data);
        }
        if (eventResponse.status === "fulfilled") {
          setEvents(eventResponse.value.data.results || eventResponse.value.data);
        }
        if (noticeResponse.status === "rejected" && eventResponse.status === "rejected") {
          setError("Live content is unavailable. The Django backend could not be reached.");
        }
      } catch {
        setError("Live content is unavailable.");
      }
    }
  }

  useEffect(() => {
    const initialTimer = window.setTimeout(loadContent, 0);
    const contentTimer = window.setInterval(() => void loadContent(), 30000);
    const clockTimer = window.setInterval(() => setNow(new Date()), 1000);
    const rotationTimer = window.setInterval(() => {
      setIndex((current) => (notices.length ? (current + 1) % notices.length : 0));
    }, 9000);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(contentTimer);
      window.clearInterval(clockTimer);
      window.clearInterval(rotationTimer);
    };
  }, [notices.length]);

  const active = notices[index];

  return (
    <main className="grid min-h-screen grid-rows-[auto_1fr_auto] bg-slate-950 text-white">
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.28em] text-blue-400">Digital Board</p>
          <h1 className="mt-1 text-xl font-black sm:text-2xl">Campus Information Display</h1>
        </div>
        <div className="flex items-center gap-3 text-right">
          <Clock3 size={20} className="text-blue-400" />
          <div>
            <p className="text-lg font-black">
              {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </p>
            <p className="text-xs text-slate-400">
              {now.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })}
            </p>
          </div>
        </div>
      </header>

      {error ? (
        <section className="grid place-items-center px-6 text-center">
          <div>
            <WifiOff className="mx-auto text-slate-500" size={48} />
            <h2 className="mt-5 text-2xl font-black">Waiting for published content</h2>
            <p className="mt-3 text-slate-400">{error}</p>
          </div>
        </section>
      ) : active ? (
        <section className="grid min-h-0 gap-6 px-6 pb-6 sm:px-10 lg:grid-cols-[1.45fr_0.55fr]">
          <article className="relative overflow-hidden rounded-3xl bg-blue-700 p-8 sm:p-12">
            {active.priority === "Urgent" || active.priority === "High" ? (
              <span className="rounded-full bg-red-500 px-4 py-2 text-sm font-black uppercase tracking-wider">
                {active.priority}
              </span>
            ) : null}
            <div className="mt-8 max-w-4xl">
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-200">
                {active.category?.name || active.category_name || active.category || "Announcement"}
              </p>
              <h2 className="mt-4 text-4xl font-black leading-tight sm:text-6xl">
                {active.title}
              </h2>
              <p className="mt-6 max-w-3xl text-xl leading-8 text-blue-50 sm:text-2xl">
                {active.description || active.content || ""}
              </p>
            </div>
            {(active.thumbnail || active.image || active.cover_image) ? (
              <div className="absolute bottom-0 right-0 h-2/5 w-2/5 opacity-25">
                <Image
                  src={mediaUrl(active.thumbnail || active.image || active.cover_image)}
                  alt=""
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
            ) : null}
          </article>

          <aside className="grid content-start gap-4 rounded-3xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">
              Upcoming events
            </h2>
            {events.length ? (
              events.slice(0, 5).map((event) => (
                <article key={event.id} className="rounded-2xl bg-slate-800 p-4">
                  <p className="font-black">{event.title}</p>
                  <p className="mt-2 flex items-center gap-2 text-sm text-slate-400">
                    <CalendarDays size={15} />
                    {event.event_date || event.date
                      ? new Date(event.event_date || event.date).toLocaleString()
                      : "Date to be announced"}
                  </p>
                </article>
              ))
            ) : (
              <p className="text-sm text-slate-500">No upcoming events scheduled.</p>
            )}
          </aside>
        </section>
      ) : (
        <section className="grid place-items-center px-6 text-center">
          <div>
            <h2 className="text-3xl font-black">No active announcements</h2>
            <p className="mt-3 text-slate-400">Published notices will appear here automatically.</p>
          </div>
        </section>
      )}

      <footer className="flex items-center justify-between px-6 py-3 text-xs text-slate-500 sm:px-10">
        <span>Content refreshes every 30 seconds</span>
        {notices.length ? (
          <span>
            {index + 1} / {notices.length}
          </span>
        ) : null}
      </footer>
    </main>
  );
}
