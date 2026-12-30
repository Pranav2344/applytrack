import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarClock } from "lucide-react";
import { api } from "../api.js";
import { StageBadge } from "../components/Badges.jsx";
import { formatDate, getReminderLabel, STAGE_LABELS, STAGE_ORDER } from "../utils/format.js";

export function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getSummary()
      .then((res) => setSummary(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const total = summary?.total || 1;

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">Application Dashboard</h1>
          <p className="page-subtitle">
            Track where every job and internship application stands and never miss a follow-up.
          </p>
        </div>
        <Link to="/applications" className="btn btn-primary">
          Manage Applications <ArrowRight size={14} />
        </Link>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      <section className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Applications</div>
          <div className="kpi-value tabular">{loading ? "—" : summary?.total ?? 0}</div>
          <div className="kpi-meta">Saved, applied, and active</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Active Pipeline</div>
          <div className="kpi-value tabular">{loading ? "—" : summary?.activePipeline ?? 0}</div>
          <div className="kpi-meta">Assessments &amp; interviews</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Response Rate</div>
          <div className="kpi-value tabular">{loading ? "—" : `${summary?.responseRate ?? 0}%`}</div>
          <div className="kpi-meta">Of submitted applications</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Due Follow-Ups</div>
          <div className="kpi-value tabular">{loading ? "—" : summary?.dueFollowUps ?? 0}</div>
          <div className="kpi-meta">Next 7 days or overdue</div>
        </div>
      </section>

      <section className="grid-2">
        <div className="card">
          <h2 className="card-title">
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <CalendarClock size={15} /> Upcoming Reminders
            </span>
            <Link to="/applications" className="btn btn-secondary btn-sm">
              View all
            </Link>
          </h2>

          {loading ? (
            <div className="empty-state">Loading reminders...</div>
          ) : !summary?.upcomingFollowUps?.length ? (
            <div className="empty-state">No follow-ups due in the next 7 days.</div>
          ) : (
            summary.upcomingFollowUps.map((app) => (
              <div className="reminder-item" key={app._id}>
                <div>
                  <Link to={`/applications/${app._id}`} style={{ fontWeight: 600, fontSize: 13.5 }}>
                    {app.company} — {app.role}
                  </Link>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                    Follow up: {formatDate(app.followUpDate)} ({getReminderLabel(app.followUpDate)})
                  </div>
                </div>
                <StageBadge status={app.status} />
              </div>
            ))
          )}
        </div>

        <div className="card">
          <h2 className="card-title">Pipeline Breakdown</h2>
          {STAGE_ORDER.map((stage) => {
            const count = summary?.byStatus?.[stage] ?? 0;
            const pct = Math.round((count / total) * 100);
            const color =
              stage === "offer"
                ? "#166534"
                : stage === "interview"
                  ? "#1d4ed8"
                  : stage === "assessment"
                    ? "#b45309"
                    : stage === "rejected"
                      ? "#9f1c1c"
                      : "#334155";
            return (
              <div className="bar-row" key={stage}>
                <span>{STAGE_LABELS[stage]}</span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${pct}%`, background: color }} />
                </div>
                <span className="tabular" style={{ textAlign: "right" }}>{count}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
