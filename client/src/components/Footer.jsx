import { Lightbulb, ArrowUpRight } from "lucide-react";

function Footer() {
  return (
    <footer id="about" className="border-t border-[#dedfd7] bg-[#f8f7f2]">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <a href="/" className="inline-flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0f766e] text-white">
                <Lightbulb size={22} strokeWidth={2.2} />
              </span>

              <span className="text-xl font-extrabold tracking-tight text-[#172c2a]">
                Idea<span className="text-[#0f766e]">Drop</span>
              </span>
            </a>

            <p className="mt-4 max-w-md text-sm leading-6 text-slate-600">
              A moderated community platform for sharing and exploring ideas
              without registration.
            </p>
          </div>

          <a
            href="#explore"
            className="inline-flex items-center gap-2 text-sm font-semibold text-teal-800 hover:text-teal-600"
          >
            Explore ideas
            <ArrowUpRight size={16} />
          </a>
        </div>

        <div className="mt-8 border-t border-[#dedfd7] pt-5 text-xs text-slate-500">
          © {new Date().getFullYear()} IdeaDrop
        </div>
      </div>
    </footer>
  );
}

export default Footer;
