import { ArrowDown, Sparkles } from "lucide-react";

function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-slate-950">
      <div className="absolute -left-32 -top-40 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />
      <div className="absolute -bottom-48 -right-20 h-96 w-96 rounded-full bg-violet-600/20 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-24 sm:px-8 md:grid-cols-2 md:py-32 lg:px-10">
        <div>
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-4 py-2 text-sm font-medium text-indigo-200">
            <Sparkles size={15} />A community for great ideas
          </div>

          <h2 className="max-w-2xl text-4xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">
            Great ideas deserve to be
            <span className="mt-2 block text-indigo-400">heard.</span>
          </h2>

          <p className="mt-7 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
            Discover fresh perspectives, share your thoughts, and support ideas
            that can make a difference.
          </p>

          <a
            href="#explore"
            className="mt-9 inline-flex items-center gap-3 rounded-xl bg-white px-6 py-4 text-sm font-bold text-slate-900 transition hover:-translate-y-1 hover:bg-indigo-50"
          >
            Explore ideas
            <ArrowDown size={18} />
          </a>
        </div>

        <div className="relative hidden md:block">
          <div className="absolute inset-0 rounded-[36px] bg-indigo-500/20 blur-3xl" />

          <div className="relative rounded-[30px] border border-white/10 bg-white/[0.06] p-7 shadow-2xl backdrop-blur-xl">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-400">
                  The power of ideas
                </p>
                <h3 className="mt-1 text-2xl font-bold text-white">
                  Think. Share. Inspire.
                </h3>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/20 text-indigo-300">
                <Sparkles size={25} />
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-5">
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                  Technology
                </span>
                <h4 className="mt-2 text-lg font-bold text-white">
                  Build something meaningful
                </h4>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Every great innovation begins with a simple idea.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-5">
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  Community
                </span>
                <h4 className="mt-2 text-lg font-bold text-white">
                  Better ideas, together
                </h4>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Share perspectives and inspire each other.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
