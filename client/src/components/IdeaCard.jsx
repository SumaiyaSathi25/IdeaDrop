import { ThumbsUp, CalendarDays, UserRound, Flag } from "lucide-react";

function IdeaCard({ idea, onVote, onReport }) {
  const colors = {
    Technology: "bg-blue-50 text-blue-700 ring-blue-600/10",
    Education: "bg-violet-50 text-violet-700 ring-violet-600/10",
    Business: "bg-amber-50 text-amber-700 ring-amber-600/10",
    Environment: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
    Health: "bg-rose-50 text-rose-700 ring-rose-600/10",
    Other: "bg-slate-100 text-slate-700 ring-slate-600/10",
  };

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-slate-200/60 sm:p-7">
      <div className="mb-5 flex items-center justify-between gap-3">
        <span
          className={`rounded-full px-3 py-1.5 text-xs font-bold ring-1 ring-inset ${colors[idea.category] || colors.Other}`}
        >
          {idea.category}
        </span>

        <span className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-slate-400">
          <CalendarDays size={14} />
          {idea.time}
        </span>
      </div>

      {idea.isFeatured && (
        <span className="mb-3 flex items-center gap-1 text-xs font-bold text-amber-600">
          <span>★</span> Featured idea
        </span>
      )}

      <h3 className="mb-3 break-words text-xl font-bold leading-snug tracking-tight text-slate-900 transition group-hover:text-indigo-700">
        {idea.title}
      </h3>

      <p className="mb-7 flex-1 break-words whitespace-pre-wrap text-sm leading-7 text-slate-500">
        {idea.description}
      </p>

      <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <UserRound size={17} />
          </div>
          <span className="truncate text-sm font-semibold text-slate-700">
            {idea.author}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onVote(idea._id)}
          className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
            idea.voted
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-200 hover:bg-indigo-700"
              : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
          }`}
        >
          <ThumbsUp size={16} />
          {idea.votes || 0}
        </button>
      </div>

      <button
        type="button"
        onClick={() => onReport(idea)}
        className="mt-4 flex items-center gap-1.5 self-start text-xs font-medium text-slate-400 transition hover:text-rose-600"
      >
        <Flag size={13} />
        Report this idea
      </button>
    </article>
  );
}

export default IdeaCard;
