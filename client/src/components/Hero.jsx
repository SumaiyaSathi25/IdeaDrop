import { ArrowDown, Lightbulb } from "lucide-react";

function Hero() {
  return (
    <section className="border-b border-[#dce4db] bg-[#102c2a] text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 md:grid-cols-[1.5fr_1fr] md:py-24 lg:px-10">
        <div>
          <p className="mb-5 text-sm font-semibold tracking-wide text-teal-200">
            IdeaDrop Community
          </p>

          <h1 className="max-w-2xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Share ideas.
            <br />
            <span className="text-[#a7d8cf]">Explore perspectives.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-7 text-[#d4e5df] sm:text-lg">
            Submit an idea without creating an account. Explore community
            submissions, support ideas you find useful, and discover new
            perspectives.
          </p>

          <a
            href="#explore"
            className="mt-8 inline-flex items-center gap-3 rounded-lg bg-[#f8f7f2] px-5 py-3 text-sm font-semibold text-[#102c2a] transition hover:bg-teal-100"
          >
            Explore ideas
            <ArrowDown size={17} />
          </a>
        </div>

        <div className="hidden md:block">
          <div className="border-l border-[#54736d] pl-8">
            <div className="mb-6 flex items-center gap-3">
              <Lightbulb size={22} className="text-[#a7d8cf]" />

              <h2 className="text-lg font-semibold">How it works</h2>
            </div>

            <ol className="space-y-5">
              <li className="flex gap-4">
                <span className="text-sm font-medium text-teal-200">01</span>
                <span className="text-sm leading-6 text-[#d4e5df]">
                  Submit your idea without an account.
                </span>
              </li>

              <li className="flex gap-4">
                <span className="text-sm font-medium text-teal-200">02</span>
                <span className="text-sm leading-6 text-[#d4e5df]">
                  Your submission is reviewed by an admin.
                </span>
              </li>

              <li className="flex gap-4">
                <span className="text-sm font-medium text-teal-200">03</span>
                <span className="text-sm leading-6 text-[#d4e5df]">
                  Approved ideas become visible to the community.
                </span>
              </li>
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
