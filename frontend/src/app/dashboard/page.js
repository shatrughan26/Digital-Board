"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BellRing,
  CalendarCheck,
  FileText,
  Plus,
  Send,
  Trash2,
  Upload,
} from "lucide-react";
import AppHeader from "@/components/AppHeader";
import api, { getAccessToken, getCurrentUser } from "@/lib/api";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authChecking, setAuthChecking] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "General",
    priority: "Normal",
  });
  const [image, setImage] = useState(null);
  const [attachment, setAttachment] = useState(null);

  useEffect(() => {
    let active = true;
    let redirecting = false;

    if (!getAccessToken()) {
      redirecting = true;
      router.replace("/login");
      return;
    }

    async function verifySessionAndLoadNotices() {
      try {
        const authenticatedUser = await getCurrentUser();
        if (!active) return;
        if (authenticatedUser.role === "Student") {
          redirecting = true;
          router.replace("/board");
          return;
        }
        setUser(authenticatedUser);
        setAuthChecking(false);

        const response = await api.get("/notices/");
        if (active) {
          setNotices(response.data.results || response.data);
        }
      } catch (err) {
        if (active) {
          if (!getAccessToken()) {
            redirecting = true;
            router.replace("/login");
            return;
          }
          setError(
            err.response?.data?.detail ||
              "Unable to verify your session or load notices.",
          );
        }
      } finally {
        if (active && !redirecting) {
          setAuthChecking(false);
          setLoading(false);
        }
      }
    }

    verifySessionAndLoadNotices();
    return () => {
      active = false;
    };
  }, [router]);

  async function loadNotices() {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/notices/");
      setNotices(response.data.results || response.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load notices.");
    } finally {
      setLoading(false);
    }
  }

  async function createNotice(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const body = new FormData();
      body.append("title", form.title);
      body.append("description", form.description);
      body.append("priority", form.priority);
      body.append("category_name", form.category);
      body.append("status", "Draft");
      if (image) body.append("image", image);
      if (attachment) body.append("attachment", attachment);
      await api.post("/notices/", body);
      setForm({ title: "", description: "", category: "General", priority: "Normal" });
      setImage(null);
      setAttachment(null);
      await loadNotices();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Could not create the notice. Verify the Django notice fields and permissions.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteNotice(id) {
    if (!window.confirm("Delete this notice?")) return;
    try {
      await api.delete(`/notices/${id}/`);
      await loadNotices();
    } catch (err) {
      setError(err.response?.data?.detail || "Could not delete the notice.");
    }
  }

  async function publishNotice(id) {
    try {
      await api.post(`/notices/${id}/publish/`);
      await loadNotices();
    } catch (err) {
      setError(err.response?.data?.detail || "Could not publish the notice.");
    }
  }

  const counts = {
    total: notices.length,
    published: notices.filter((notice) =>
      ["Published", "PUBLISHED"].includes(notice.status),
    ).length,
    draft: notices.filter((notice) =>
      ["Draft", "DRAFT", "Pending Approval"].includes(notice.status),
    ).length,
  };

  if (authChecking) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 text-sm font-semibold text-slate-600">
        Verifying your session...
      </main>
    );
  }

  if (!user) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 px-4">
        <section className="max-w-md rounded-xl border border-amber-200 bg-white p-6 text-center">
          <p role="alert" className="text-sm text-slate-700">
            {error || "Your session could not be verified."}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-bold text-white"
          >
            Try again
          </button>
        </section>
      </main>
    );
  }

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold text-blue-700">Management workspace</p>
            <h1 className="mt-1 text-3xl font-black text-slate-900">
              {user?.role || "Faculty"} dashboard
            </h1>
          </div>
          <a
            href="/board"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700"
          >
            View public board
          </a>
        </div>

        <section className="mt-7 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Total notices", value: counts.total, icon: FileText, color: "bg-blue-50 text-blue-700" },
            { label: "Published", value: counts.published, icon: Send, color: "bg-emerald-50 text-emerald-700" },
            { label: "Draft / review", value: counts.draft, icon: CalendarCheck, color: "bg-amber-50 text-amber-700" },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-500">{label}</p>
                  <p className="mt-2 text-3xl font-black text-slate-900">{value}</p>
                </div>
                <span className={`grid h-11 w-11 place-items-center rounded-xl ${color}`}>
                  <Icon size={20} />
                </span>
              </div>
            </div>
          ))}
        </section>

        {error ? (
          <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <section className="mt-7 grid gap-6 lg:grid-cols-[380px_1fr]">
          <form onSubmit={createNotice} className="h-fit rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50 text-blue-700">
                <Plus size={18} />
              </span>
              <h2 className="font-extrabold text-slate-900">Create notice</h2>
            </div>

            <label className="mt-5 block text-xs font-bold uppercase tracking-wide text-slate-500">
              Title
              <input
                value={form.title}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
                className="mt-2 h-11 w-full rounded-lg border border-slate-300 px-3 text-sm normal-case text-slate-900"
                required
              />
            </label>
            <label className="mt-4 block text-xs font-bold uppercase tracking-wide text-slate-500">
              Description
              <textarea
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                className="mt-2 min-h-28 w-full resize-y rounded-lg border border-slate-300 px-3 py-3 text-sm normal-case text-slate-900"
                required
              />
            </label>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <label className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Category
                <select
                  value={form.category}
                  onChange={(event) => setForm({ ...form, category: event.target.value })}
                  className="mt-2 h-11 w-full rounded-lg border border-slate-300 px-2 text-sm normal-case text-slate-900"
                >
                  {["General", "Academic", "Examination", "Events", "Holidays", "Placement", "Emergency"].map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Priority
                <select
                  value={form.priority}
                  onChange={(event) => setForm({ ...form, priority: event.target.value })}
                  className="mt-2 h-11 w-full rounded-lg border border-slate-300 px-2 text-sm normal-case text-slate-900"
                >
                  {["Normal", "High", "Urgent"].map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 px-2 py-3 text-xs font-bold text-slate-600">
                <Upload size={15} />
                {image ? image.name : "Image"}
                <input type="file" accept="image/jpeg,image/png" onChange={(event) => setImage(event.target.files?.[0] || null)} className="hidden" />
              </label>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 px-2 py-3 text-xs font-bold text-slate-600">
                <FileText size={15} />
                {attachment ? attachment.name : "PDF"}
                <input type="file" accept="application/pdf" onChange={(event) => setAttachment(event.target.files?.[0] || null)} className="hidden" />
              </label>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="mt-5 h-11 w-full rounded-lg bg-blue-700 text-sm font-extrabold text-white disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save as draft"}
            </button>
          </form>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2">
                <BellRing size={18} className="text-slate-500" />
                <h2 className="font-extrabold text-slate-900">Recent notices</h2>
              </div>
              <button type="button" onClick={loadNotices} className="text-xs font-bold text-blue-700">Refresh</button>
            </div>
            {loading ? (
              <div className="p-5 text-sm text-slate-500">Loading notices...</div>
            ) : notices.length ? (
              <div className="divide-y divide-slate-100">
                {notices.map((notice) => (
                  <article key={notice.id} className="flex items-center gap-4 px-5 py-4">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold text-slate-900">{notice.title}</p>
                      <p className="mt-1 text-xs text-slate-500">{notice.status || "Draft"}</p>
                    </div>
                    {notice.status !== "Published" ? (
                      <button
                        type="button"
                        onClick={() => publishNotice(notice.id)}
                        className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700"
                      >
                        Publish
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => deleteNotice(notice.id)}
                      className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
                      aria-label={`Delete ${notice.title}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </article>
                ))}
              </div>
            ) : (
              <div className="p-10 text-center text-sm text-slate-500">No notices available.</div>
            )}
          </section>
        </section>
      </main>
    </>
  );
}
