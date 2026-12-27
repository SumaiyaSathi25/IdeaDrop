import { useCallback, useEffect, useState } from "react";
import {
  ShieldCheck,
  LogOut,
  RefreshCw,
  Check,
  X,
  Trash2,
  RotateCcw,
  Search,
  Star,
  Clock,
  FileText,
  AlertTriangle,
  LockKeyhole,
} from "lucide-react";

import api from "../services/api";

const TOKEN_KEY = "ideadrop-admin-token";

const tabs = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "deleted", label: "Deleted" },
  { value: "all", label: "All Ideas" },
];

const statusStyles = {
  pending: "bg-amber-50 text-amber-700",
  approved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-rose-50 text-rose-700",
  removed: "bg-slate-100 text-slate-600",
  deleted: "bg-red-50 text-red-700",
};

function formatDate(date) {
  if (!date) return "Unknown date";

  return new Date(date).toLocaleString();
}

function AdminLogin({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/admin/login", {
        username,
        password,
      });

      const token = response.data.token;

      sessionStorage.setItem(TOKEN_KEY, token);
      onLogin(token);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Login failed. Please check your credentials.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-12 flex items-center justify-center">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
          <ShieldCheck size={28} />
        </div>

        <h1 className="text-center text-2xl font-bold text-slate-900">
          IdeaDrop Admin
        </h1>

        <p className="mt-2 text-center text-sm text-slate-500">
          Sign in to manage community ideas.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Username
            </label>

            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="username"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
              placeholder="Admin username"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
              placeholder="Admin password"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 font-semibold text-white transition hover:bg-teal-700 disabled:opacity-60"
          >
            <LockKeyhole size={18} />
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{value ?? 0}</p>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function AdminDashboard() {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY));
  const [activeTab, setActiveTab] = useState("pending");
  const [ideas, setIdeas] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [actionId, setActionId] = useState("");

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const logout = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setIdeas([]);
    setStats({});
  };

  const fetchStats = useCallback(async () => {
    if (!token) return;

    try {
      const response = await api.get("/admin/stats", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setStats(response.data.stats || {});
    } catch (err) {
      if (err.response?.status === 401) logout();
    }
  }, [token]);

  const fetchIdeas = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    setError("");

    try {
      const response = await api.get(`/admin/ideas?status=${activeTab}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setIdeas(response.data.ideas || []);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load ideas.");

      if (err.response?.status === 401) logout();
    } finally {
      setLoading(false);
    }
  }, [token, activeTab]);

  useEffect(() => {
    if (!token) return;

    const timer = setTimeout(() => {
      void fetchIdeas();
      void fetchStats();
    }, 0);

    return () => clearTimeout(timer);
  }, [token, fetchIdeas, fetchStats]);

  const performAction = async (idea, action) => {
    setActionId(idea._id);
    setError("");
    setNotice("");

    try {
      if (action === "approve") {
        await api.patch(`/admin/ideas/${idea._id}/approve`, {}, authConfig);
      }

      if (action === "reject") {
        const reason = window.prompt("Enter rejection reason (optional):");

        if (reason === null) return;

        await api.patch(
          `/admin/ideas/${idea._id}/reject`,
          { reason },
          authConfig,
        );
      }

      if (action === "remove") {
        const confirmed = window.confirm(
          "Move this idea to Deleted Ideas? You can restore it later.",
        );

        if (!confirmed) return;

        await api.patch(`/admin/ideas/${idea._id}/remove`, {}, authConfig);
      }

      if (action === "restore") {
        const confirmed = window.confirm(
          "Restore this idea to its previous status?",
        );

        if (!confirmed) return;

        await api.patch(`/admin/ideas/${idea._id}/restore`, {}, authConfig);
      }

      if (action === "permanent") {
        const confirmed = window.confirm(
          "Permanently delete this idea? This action cannot be undone.",
        );

        if (!confirmed) return;

        await api.delete(`/admin/ideas/${idea._id}/permanent`, authConfig);
      }

      if (action === "feature") {
        await api.patch(
          `/admin/ideas/${idea._id}/feature`,
          { isFeatured: !idea.isFeatured },
          authConfig,
        );
      }

      setNotice("Action completed successfully.");
      await fetchIdeas();
      await fetchStats();
    } catch (err) {
      setError(
        err.response?.data?.message || "Action failed. Please try again.",
      );
    } finally {
      setActionId("");
    }
  };

  if (!token) {
    return <AdminLogin onLogin={setToken} />;
  }

  const filteredIdeas = ideas.filter((idea) => {
    const text =
      `${idea.title} ${idea.description} ${idea.author}`.toLowerCase();

    return text.includes(search.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-teal-600 p-2 text-white">
              <ShieldCheck size={23} />
            </div>

            <div>
              <h1 className="font-bold text-slate-900">IdeaDrop Admin</h1>
              <p className="text-xs text-slate-500">Community management</p>
            </div>
          </div>

          <button
            onClick={logout}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
          <p className="mt-1 text-sm text-slate-500">
            Review, organize and moderate submitted ideas.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
          <StatCard
            label="Total Ideas"
            value={stats.total}
            icon={FileText}
            color="bg-teal-50 text-teal-600"
          />
          <StatCard
            label="Pending"
            value={stats.pending}
            icon={Clock}
            color="bg-amber-50 text-amber-600"
          />
          <StatCard
            label="Approved"
            value={stats.approved}
            icon={Check}
            color="bg-emerald-50 text-emerald-600"
          />
          <StatCard
            label="Rejected"
            value={stats.rejected}
            icon={X}
            color="bg-rose-50 text-rose-600"
          />
          <StatCard
            label="Deleted"
            value={stats.deleted}
            icon={Trash2}
            color="bg-red-50 text-red-600"
          />
          <StatCard
            label="Reports"
            value={stats.reports}
            icon={AlertTriangle}
            color="bg-orange-50 text-orange-600"
          />
        </div>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 p-4 sm:p-6">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Manage Ideas
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Select a status to view its ideas.
                </p>
              </div>

              <button
                onClick={() => {
                  fetchIdeas();
                  fetchStats();
                }}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {tabs.map((tab) => (
                <button
                  key={tab.value}
                  onClick={() => setActiveTab(tab.value)}
                  className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                    activeTab === tab.value
                      ? "bg-teal-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {tab.label}
                  {tab.value === "deleted" && (
                    <span className="ml-2">({stats.deleted || 0})</span>
                  )}
                </button>
              ))}
            </div>

            <div className="relative mt-5">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ideas..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-teal-500"
              />
            </div>
          </div>

          <div className="p-4 sm:p-6">
            {notice && (
              <div className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                {notice}
              </div>
            )}

            {error && (
              <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {loading ? (
              <div className="py-12 text-center text-sm text-slate-500">
                Loading ideas...
              </div>
            ) : filteredIdeas.length === 0 ? (
              <div className="py-14 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <FileText size={23} />
                </div>

                <h4 className="font-semibold text-slate-800">No ideas found</h4>

                <p className="mt-1 text-sm text-slate-500">
                  {activeTab === "deleted"
                    ? "Deleted ideas will appear here."
                    : "There are no ideas in this section yet."}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredIdeas.map((idea) => (
                  <article
                    key={idea._id}
                    className="rounded-2xl border border-slate-200 p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            statusStyles[idea.status] ||
                            "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {idea.status}
                        </span>

                        <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700">
                          {idea.category}
                        </span>

                        {idea.isFeatured && (
                          <span className="flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                            <Star size={12} />
                            Featured
                          </span>
                        )}
                      </div>

                      <span className="text-xs text-slate-400">
                        {formatDate(idea.createdAt)}
                      </span>
                    </div>

                    <h4 className="mt-4 text-lg font-bold text-slate-900">
                      {idea.title}
                    </h4>

                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                      {idea.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                      <span>By: {idea.author || "Anonymous"}</span>
                      <span>Votes: {idea.votes || 0}</span>
                      <span>Reports: {idea.reportCount || 0}</span>
                    </div>

                    {idea.status === "deleted" && (
                      <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">
                        <p>Deleted by: {idea.deletedBy || "Unknown"}</p>
                        <p className="mt-1">
                          Deleted at: {formatDate(idea.deletedAt)}
                        </p>
                        <p className="mt-1">
                          Reason: {idea.deletionReason || "Not specified"}
                        </p>
                        <p className="mt-1">
                          Previous status:{" "}
                          {idea.statusBeforeDeletion || "pending"}
                        </p>
                      </div>
                    )}

                    {idea.status === "rejected" && idea.rejectionReason && (
                      <p className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
                        Rejection reason: {idea.rejectionReason}
                      </p>
                    )}

                    <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                      {idea.status === "pending" && (
                        <>
                          <button
                            disabled={actionId === idea._id}
                            onClick={() => performAction(idea, "approve")}
                            className="flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                          >
                            <Check size={16} /> Approve
                          </button>

                          <button
                            disabled={actionId === idea._id}
                            onClick={() => performAction(idea, "reject")}
                            className="flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                          >
                            <X size={16} /> Reject
                          </button>
                        </>
                      )}

                      {idea.status === "approved" && (
                        <button
                          disabled={actionId === idea._id}
                          onClick={() => performAction(idea, "feature")}
                          className="flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-700 hover:bg-amber-100 disabled:opacity-50"
                        >
                          <Star size={16} />
                          {idea.isFeatured ? "Unfeature" : "Feature"}
                        </button>
                      )}

                      {["pending", "approved", "rejected", "removed"].includes(
                        idea.status,
                      ) && (
                        <button
                          disabled={actionId === idea._id}
                          onClick={() => performAction(idea, "remove")}
                          className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                        >
                          <Trash2 size={16} /> Move to Deleted
                        </button>
                      )}

                      {idea.status === "deleted" && (
                        <>
                          <button
                            disabled={actionId === idea._id}
                            onClick={() => performAction(idea, "restore")}
                            className="flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                          >
                            <RotateCcw size={16} /> Restore
                          </button>

                          <button
                            disabled={actionId === idea._id}
                            onClick={() => performAction(idea, "permanent")}
                            className="flex items-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                          >
                            <Trash2 size={16} /> Permanently Delete
                          </button>
                        </>
                      )}

                      {actionId === idea._id && (
                        <span className="self-center text-xs text-slate-500">
                          Processing...
                        </span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default AdminDashboard;
