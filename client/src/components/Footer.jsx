import { Lightbulb, ArrowUpRight } from "lucide-react";

function Footer() {
  return (
    <footer id="about" className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <a href="/" className="inline-flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <Lightbulb size={22} />
              </div>

              <span className="text-xl font-extrabold tracking-tight text-slate-900">
                Idea<span className="text-indigo-600">Drop</span>
              </span>
            </a>

            <p className="mt-4 max-w-sm text-sm leading-7 text-slate-500">
              A place where people share ideas, discover new perspectives, and
              inspire meaningful change.
            </p>
          </div>

          <a
            href="#explore"
            className="inline-flex items-center gap-2 text-sm font-bold text-indigo-600 transition hover:text-indigo-800"
          >
            Explore the community
            <ArrowUpRight size={17} />
          </a>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-slate-100 pt-6 text-xs font-medium text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} IdeaDrop. All rights reserved.</p>
          <p>Built to share ideas and inspire innovation.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
