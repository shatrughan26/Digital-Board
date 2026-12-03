"use client";

import { CalendarDays, Download, ExternalLink, ImageIcon, FileText } from "lucide-react";
import Image from "next/image";
import { mediaUrl } from "@/lib/api";

export default function NoticeCard({ notice }) {
  const image = notice.thumbnail || notice.image || notice.cover_image;
  const attachment = notice.attachment || notice.pdf;
  const category = notice.category?.name || notice.category_name || notice.category || "General";
  const department = notice.department?.name || notice.department_name || notice.department;
  const date = notice.published_at || notice.publication_date || notice.created_at;

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      {image ? (
        <div className="relative h-44 w-full">
          <Image
          src={mediaUrl(image)}
          alt=""
          fill
          unoptimized
          className="object-cover"
          />
        </div>
      ) : (
        <div className="flex h-44 items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 text-blue-300">
          <ImageIcon size={42} />
        </div>
      )}
      <div className="p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">{category}</span>
          {notice.priority === "Urgent" || notice.priority === "High" ? (
            <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700">
              {notice.priority}
            </span>
          ) : null}
        </div>
        <h2 className="text-lg font-extrabold leading-snug text-slate-900">{notice.title}</h2>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">
          {notice.description || notice.content || ""}
        </p>
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <CalendarDays size={14} />
            {date ? new Date(date).toLocaleDateString() : department || "Campus"}
          </span>
          {attachment ? (
            <a
              href={mediaUrl(attachment)}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold text-blue-700 hover:bg-blue-50"
            >
              <Download size={14} />
              Download
            </a>
          ) : (
            <button type="button" className="flex items-center gap-1.5 text-xs font-bold text-slate-400" aria-label="View notice">
              <ExternalLink size={14} />
              View
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
