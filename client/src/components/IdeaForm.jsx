import { useState } from "react";
import { X, Lightbulb, Send } from "lucide-react";
import { validateIdeaContent } from "../utils/contentFilter";

const categories = [
  "Technology",
  "Education",
  "Business",
  "Environment",
  "Health",
  "Other",
];

function IdeaForm({ onSubmit, onClose }) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Technology",
    author: "",
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const cleanData = {
      ...formData,
      title: formData.title.trim(),
      description: formData.description.trim(),
      author: formData.author.trim() || "Anonymous",
    };

    if (cleanData.title.length < 5 || cleanData.description.length < 20) {
      setError(
        "Title must be at least 5 characters and description at least 20 characters.",
      );
      return;
    }

    if (validateIdeaContent(cleanData)) {
      setError("Please remove inappropriate language before submitting.");
      return;
    }

    try {
      setSubmitting(true);
      await onSubmit(cleanData);
    } catch (err) {
      setError(err.message || "Could not submit your idea.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="my-auto w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
        <div className="mb-7 flex items-start justify-between">
          <div>
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Lightbulb size={25} />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              Share your idea
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Your idea will be reviewed by an admin before publication.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close form"
          >
            <X size={21} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Idea title
            </label>
            <input
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              minLength={5}
              maxLength={100}
              placeholder="Give your idea a clear title"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
            />
            <p className="mt-1 text-right text-xs text-slate-400">
              {formData.title.length}/100
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              minLength={20}
              maxLength={1000}
              rows={5}
              placeholder="Explain your idea and how it could help..."
              className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm leading-6 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
            />
            <p className="mt-1 text-right text-xs text-slate-400">
              {formData.description.length}/1000
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Category
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Display name{" "}
              <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input
              name="author"
              value={formData.author}
              onChange={handleChange}
              maxLength={50}
              placeholder="Anonymous"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </p>
          )}

          <div className="rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-800">
            Your idea will remain private until an admin approves it. After
            submission, keep your private deletion token safe.
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:opacity-60"
          >
            <Send size={17} />
            {submitting ? "Submitting..." : "Submit for review"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default IdeaForm;
