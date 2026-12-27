import { Lightbulb, ArrowDown } from "lucide-react";

function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#dedfd7] bg-[#f8f7f2]">
      <nav className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
        <a
          href="/"
          className="inline-flex items-center gap-3"
          aria-label="IdeaDrop home"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0f766e] text-white">
            <Lightbulb size={23} strokeWidth={2.2} />
          </span>

          <span className="text-xl font-extrabold tracking-tight text-[#172c2a]">
            Idea<span className="text-[#0f766e]">Drop</span>
          </span>
        </a>

        <div className="hidden items-center gap-8 md:flex">
          <a
            href="#explore"
            className="text-sm font-medium text-slate-700 transition hover:text-teal-700"
          >
            Explore ideas
          </a>

          <a
            href="#about"
            className="text-sm font-medium text-slate-700 transition hover:text-teal-700"
          >
            About
          </a>
        </div>

        <a
          href="#explore"
          className="inline-flex items-center gap-2 rounded-lg border border-teal-700 px-4 py-2.5 text-sm font-semibold text-teal-800 transition hover:bg-teal-50"
        >
          Browse
          <ArrowDown size={16} />
        </a>
      </nav>
    </header>
  );
}

export default Navbar;
