"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, WifiOff } from "lucide-react";
import AppHeader from "@/components/AppHeader";
import NoticeCard from "@/components/NoticeCard";
import api from "@/lib/api";

export default function BoardPage() {
  const [notices, setNotices] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadNotices() {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/notices/", { params: { status: "Published" } });
      setNotices(response.data.results || response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to reach the Django backend. Start it and verify NEXT_PUBLIC_API_BASE_URL.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    api
      .get("/notices/", { params: { status: "Published" } })
      .then((response) => {
        setNotices(response.data.results || response.data);
      })
      .catch((err) => {
        setError(
          err.response?.data?.detail ||
            "Unable to reach the Django backend. Start it and verify NEXT_PUBLIC_API_BASE_URL.",
        );
      })
      .finally(() => setLoading(false));
  }, []);

  const categories = [
    "All",
    ...new Set(
      notices.map(
        (notice) =>
          notice.category?.name ||
          notice.category_name ||
          notice.category ||
          "General",
      ),
    ),
  ];

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    return notices.filter((notice) => {
      const noticeCategory =
        notice.category?.name ||
        notice.category_name ||
        notice.category ||
        "General";
      const matchesCategory =
        category === "All" || noticeCategory === category;
      const matchesSearch =
        !term ||
        `${notice.title} ${notice.description || ""} ${notice.content || ""}`
          .toLowerCase()
          .includes(term);
      return matchesCategory && matchesSearch;
    });
  }, [notices, search, category]);

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <section className="overflow-hidden rounded-3xl bg-slate-950 px-6 py-10 text-white sm:px-10">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-blue-300">
            Institution updates
          </p>
          <h1 className="mt-3 max-w-2xl text-3xl font-black tracking-tight sm:text-5xl">
            Important notices, all in one place.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
            Browse published announcements, academic updates, events, and
            downloadable documents.
          </p>
        </section>

        <section className="mt-7 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 sm:flex-row">
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl bg-slate-50 px-3">
            <Search size={18} className="text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search notices..."
              className="h-11 w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </label>
          <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">
            <SlidersHorizontal size={16} className="text-slate-400" />
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="h-11 bg-white text-sm font-semibold text-slate-700 focus:outline-none"
              aria-label="Filter by category"
            >
              {categories.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        </section>

        {loading ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-80 animate-pulse rounded-2xl bg-slate-200" />
            ))}
          </div>
        ) : error ? (
          <div className="mt-8 flex flex-col items-center rounded-2xl border border-amber-200 bg-amber-50 px-6 py-12 text-center">
            <WifiOff className="text-amber-600" size={28} />
            <h2 className="mt-3 font-extrabold text-slate-900">Could not load notices</h2>
            <p className="mt-2 max-w-lg text-sm text-slate-600">{error}</p>
            <button
              type="button"
              onClick={loadNotices}
              className="mt-5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-bold text-white"
            >
              Try again
            </button>
          </div>
        ) : filtered.length ? (
          <section className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((notice) => (
              <NoticeCard key={notice.id} notice={notice} />
            ))}
          </section>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 py-16 text-center">
            <p className="font-bold text-slate-700">No published notices found</p>
          </div>
        )}
      </main>
    </>
  );
}
