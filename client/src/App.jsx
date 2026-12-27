import { useCallback, useEffect, useState } from "react";
import { Search, Plus, Trash2, Clock } from "lucide-react";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import IdeaCard from "./components/IdeaCard";
import IdeaForm from "./components/IdeaForm";
import Footer from "./components/Footer";
import AdminDashboard from "./components/AdminDashboard";
import api from "./services/api";

const TOKEN_STORAGE_KEY = "ideadrop-deletion-tokens";
const LAST_SUBMISSION_KEY = "ideadrop-last-submission";

const getVoterId = () => {
  let voterId = localStorage.getItem("ideadrop-voter-id");

  if (!voterId) {
    voterId = crypto.randomUUID();
    localStorage.setItem("ideadrop-voter-id", voterId);
  }

  return voterId;
};

const readDeletionTokens = () => {
  try {
    return JSON.parse(localStorage.getItem(TOKEN_STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
};

function PublicApp() {
  const [ideas, setIdeas] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("newest");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [deletionTokens, setDeletionTokens] = useState(readDeletionTokens);
  const [currentTime, setCurrentTime] = useState(() => Date.now());

  const [lastSubmission, setLastSubmission] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(LAST_SUBMISSION_KEY) || "null");
    } catch {
      return null;
    }
  });

  const voterId = getVoterId();

  // Update current time so Delete buttons expire automatically.
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 10000);

    return () => clearInterval(timer);
  }, []);

  const fetchIdeas = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/ideas", {
        params: {
          search,
          category: category === "All" ? "" : category,
          sort,
        },
      });

      const formattedIdeas = response.data.ideas.map((idea) => ({
        ...idea,
        voted: idea.voters?.includes(voterId) || false,
        time: new Date(idea.createdAt).toLocaleDateString(),
      }));

      setIdeas(formattedIdeas);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not load ideas. Please check your server connection.",
      );
    } finally {
      setLoading(false);
    }
  }, [search, category, sort, voterId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchIdeas();
    }, 250);

    return () => clearTimeout(timer);
  }, [fetchIdeas]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchIdeas();
    }, 250);

    return () => clearTimeout(timer);
  }, [fetchIdeas]);

  // Submit a new idea.
  const handleAddIdea = async (formData) => {
    try {
      const response = await api.post("/ideas", formData);
      const { idea, deletionToken } = response.data;

      const tokenMap = readDeletionTokens();

      tokenMap[idea._id] = {
        token: deletionToken,
        createdAt: idea.createdAt,
      };

      localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(tokenMap));

      setDeletionTokens({ ...tokenMap });

      const submissionInfo = {
        id: idea._id,
        title: idea.title,
        createdAt: idea.createdAt,
      };

      localStorage.setItem(LAST_SUBMISSION_KEY, JSON.stringify(submissionInfo));

      setLastSubmission(submissionInfo);
      setShowForm(false);

      setSuccess(
        "Your idea has been submitted and is waiting for admin approval.",
      );
    } catch (err) {
      throw new Error(
        err.response?.data?.message ||
          "Could not submit your idea. Please try again.",
        { cause: err },
      );
    }
  };

  // Vote for an idea.
  const handleVote = async (ideaId) => {
    try {
      const response = await api.post(`/ideas/${ideaId}/vote`, {
        voterId,
      });

      setIdeas((previous) =>
        previous.map((idea) =>
          idea._id === ideaId
            ? {
                ...idea,
                votes: response.data.votes,
                voted: response.data.voted,
              }
            : idea,
        ),
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Could not update your vote. Please try again.",
      );
    }
  };

  // Report an idea.
  const handleReport = async (idea) => {
    const reason = window.prompt(
      "Report reason: Spam, Abusive content, Personal information, Inappropriate content, or Other",
    );

    if (!reason) return;

    const allowedReasons = [
      "Spam",
      "Abusive content",
      "Personal information",
      "Inappropriate content",
      "Other",
    ];

    const selectedReason = allowedReasons.find(
      (item) => item.toLowerCase() === reason.trim().toLowerCase(),
    );

    if (!selectedReason) {
      alert("Please enter one of the listed report reasons.");
      return;
    }

    const details = window.prompt("Additional details (optional):") || "";

    try {
      await api.post(`/ideas/${idea._id}/report`, {
        reason: selectedReason,
        details,
      });

      alert("Thank you. Your report has been received.");
    } catch (err) {
      alert(err.response?.data?.message || "Could not submit your report.");
    }
  };

  // Check whether this browser owns the idea and the one-hour period is active.
  const canDeleteIdea = (ideaId) => {
    const savedToken = deletionTokens[ideaId];

    if (!savedToken) return false;

    const age = currentTime - new Date(savedToken.createdAt).getTime();

    return age >= 0 && age <= 60 * 60 * 1000;
  };

  // Delete an idea using its private deletion token.
  const handleDeleteIdea = async (ideaId) => {
    const savedToken = deletionTokens[ideaId];

    if (!savedToken || !canDeleteIdea(ideaId)) {
      alert(
        "The one-hour deletion period has expired or token is unavailable.",
      );
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete your submitted idea?",
    );

    if (!confirmed) return;

    try {
      await api.delete(`/ideas/${ideaId}`, {
        headers: {
          "x-deletion-token": savedToken.token,
        },
      });

      const updatedTokens = { ...deletionTokens };
      delete updatedTokens[ideaId];

      localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(updatedTokens));

      setDeletionTokens(updatedTokens);

      setIdeas((previous) => previous.filter((idea) => idea._id !== ideaId));

      if (lastSubmission?.id === ideaId) {
        localStorage.removeItem(LAST_SUBMISSION_KEY);
        setLastSubmission(null);
      }

      setSuccess("Your submitted idea has been deleted.");
    } catch (err) {
      alert(err.response?.data?.message || "Could not delete your idea.");
    }
  };

  // Admin dashboard route.
  if (window.location.pathname === "/admin") {
    return <AdminDashboard />;
  }

  return (
    <div className="min-h-screen bg-[#f8f7f2]">
      <Navbar />
      <Hero />

      <main
        id="explore"
        className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10"
      >
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-teal-600">
              Community ideas
            </p>

            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
              Explore Ideas
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Discover ideas that have been reviewed and approved by our team.
            </p>
          </div>

          <button
            onClick={() => {
              setSuccess("");
              setShowForm(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-3 font-bold text-white shadow-lg shadow-teal-200 transition hover:bg-teal-700"
          >
            <Plus size={18} />
            Share an Idea
          </button>
        </div>

        {success && (
          <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-800">
            {success}
          </div>
        )}

        {/* Latest submission section */}
        {lastSubmission && (
          <div className="mb-8 rounded-2xl border border-teal-100 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="mb-2 flex items-center gap-2 text-sm font-bold text-teal-700">
                  <Clock size={16} />
                  Your latest submission
                </div>

                <h3 className="font-bold text-slate-900">
                  {lastSubmission.title}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Waiting for admin approval. It is not public yet.
                </p>
              </div>

              {canDeleteIdea(lastSubmission.id) && (
                <button
                  onClick={() => handleDeleteIdea(lastSubmission.id)}
                  className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-bold text-rose-700 hover:bg-rose-100"
                >
                  <Trash2 size={15} />
                  Delete submission
                </button>
              )}
            </div>
          </div>
        )}

        {/* Search, category and sorting */}
        <div className="mb-8 grid gap-4 md:grid-cols-[1fr_210px_180px]">
          <div className="relative">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search ideas..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-50"
            />
          </div>

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-500"
          >
            {[
              "All",
              "Technology",
              "Education",
              "Business",
              "Environment",
              "Health",
              "Other",
            ].map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All categories" : item}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-500"
          >
            <option value="newest">Newest first</option>
            <option value="popular">Most popular</option>
            <option value="featured">Featured first</option>
          </select>
        </div>

        {error && (
          <div className="mb-6 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
            {error}
          </div>
        )}

        {/* Ideas list */}
        {loading ? (
          <div className="py-16 text-center text-slate-500">
            Loading ideas...
          </div>
        ) : ideas.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
            <h3 className="text-lg font-bold text-slate-800">
              No approved ideas yet
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Be the first to share an idea with the community.
            </p>

            <button
              onClick={() => setShowForm(true)}
              className="mt-5 rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white hover:bg-teal-700"
            >
              Share your idea
            </button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {ideas.map((idea) => (
              <div key={idea._id} className="flex flex-col gap-3">
                <IdeaCard
                  idea={idea}
                  onVote={handleVote}
                  onReport={handleReport}
                />

                {/* Delete button only for ideas with a valid private token */}
                {canDeleteIdea(idea._id) && (
                  <div className="flex justify-end">
                    <button
                      onClick={() => handleDeleteIdea(idea._id)}
                      className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                    >
                      <Trash2 size={15} />
                      Delete your idea
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      {showForm && (
        <IdeaForm onSubmit={handleAddIdea} onClose={() => setShowForm(false)} />
      )}

      <Footer />
    </div>
  );
}

function App() {
  return <PublicApp />;
}

export default App;
