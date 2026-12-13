import { Lightbulb, ArrowUpRight } from "lucide-react";

function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
        <a href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
            <Lightbulb size={23} strokeWidth={2.2} />
          </div>

          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
              Idea<span className="text-indigo-600">Drop</span>
            </h1>
            <p className="text-[10px] font-semibold uppercase tracking-[2px] text-slate-400">
              Share your vision
            </p>
          </div>
        </a>

        <div className="hidden items-center gap-9 md:flex">
          <a
            href="#explore"
            className="text-sm font-semibold text-slate-600 transition hover:text-indigo-600"
          >
            Explore Ideas
          </a>

          <a
            href="#about"
            className="text-sm font-semibold text-slate-600 transition hover:text-indigo-600"
          >
            About
          </a>
        </div>

        <a
          href="#explore"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700"
        >
          Get Started
          <ArrowUpRight size={17} />
        </a>
      </nav>
    </header>
  );
}

export default Navbar;
