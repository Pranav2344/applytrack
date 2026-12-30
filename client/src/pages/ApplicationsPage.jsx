import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import { api } from "../api.js";
import { PriorityBadge } from "../components/Badges.jsx";
import { Modal } from "../components/Modal.jsx";
import { formatDate, STAGE_LABELS, STAGE_ORDER } from "../utils/format.js";

const EMPTY_FORM = {
  company: "",
  role: "",
  location: "Remote",
  type: "internship",
  status: "applied",
  priority: "medium",
  salary: "",
  jobUrl: "",
  followUpDate: "",
  contactName: "",
  contactEmail: "",
  initialNote: "",
};

export function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [filters, setFilters] = useState({
    search: "",
    status: "all",
    type: "all",
    priority: "all",
    sort: "newest",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  async function load(activeFilters = filters) {
    setLoading(true);
    setError("");
    try {
      const res = await api.getApplications(activeFilters);
      setApplications(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => load(filters), 160);
    return () => clearTimeout(timer);
  }, [filters]);

  async function handleQuickStageChange(id, newStatus) {
    setError("");
    try {
      await api.updateApplication(id, { status: newStatus });
      await load(filters);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      await api.createApplication({
        ...form,
        followUpDate: form.followUpDate || null,
      });
      setShowAdd(false);
      setForm(EMPTY_FORM);
      await load(filters);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">Applications</h1>
          <p className="page-subtitle">
            Search, filter, update stages inline, and keep notes for every role you apply to.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setFormError("");
            setShowAdd(true);
          }}
        >
          <Plus size={15} /> Add Application
        </button>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <div className="filters-bar">
          <div style={{ position: "relative", flex: "1 1 220px" }}>
            <Search size={14} style={{ position: "absolute", left: 10, top: 10, color: "var(--text-muted)" }} />
            <input
              className="input"
              style={{ width: "100%", paddingLeft: 32 }}
              placeholder="Search company, role, location..."
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
            />
          </div>
          <select
            className="select"
            value={filters.status}
            onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
          >
            <option value="all">All Stages</option>
            {STAGE_ORDER.map((s) => (
              <option key={s} value={s}>{STAGE_LABELS[s]}</option>
            ))}
          </select>
          <select
            className="select"
            value={filters.type}
            onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value }))}
          >
            <option value="all">All Types</option>
            <option value="internship">Internship</option>
            <option value="full-time">Full-time</option>
            <option value="contract">Contract</option>
          </select>
          <select
            className="select"
            value={filters.priority}
            onChange={(e) => setFilters((f) => ({ ...f, priority: e.target.value }))}
          >
            <option value="all">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select
            className="select"
            value={filters.sort}
            onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value }))}
          >
            <option value="newest">Recently Updated</option>
            <option value="followup">Follow-up Soonest</option>
            <option value="company">Company (A–Z)</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>

        {loading ? (
          <div className="empty-state">Loading applications...</div>
        ) : applications.length === 0 ? (
          <div className="empty-state">No applications found. Click “Add Application” to get started.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Company &amp; Role</th>
                  <th>Type</th>
                  <th>Location</th>
                  <th>Priority</th>
                  <th>Stage</th>
                  <th>Follow-up</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app._id} className="hoverable">
                    <td>
                      <Link to={`/applications/${app._id}`} style={{ fontWeight: 600 }}>
                        {app.company}
                      </Link>
                      <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                        {app.role}
                      </div>
                    </td>
                    <td style={{ textTransform: "capitalize" }}>{app.type}</td>
                    <td>{app.location}</td>
                    <td><PriorityBadge priority={app.priority} /></td>
                    <td>
                      <select
                        className="select"
                        style={{ padding: "4px 8px", fontSize: 12 }}
                        value={app.status}
                        onChange={(e) => handleQuickStageChange(app._id, e.target.value)}
                      >
                        {STAGE_ORDER.map((s) => (
                          <option key={s} value={s}>{STAGE_LABELS[s]}</option>
                        ))}
                      </select>
                    </td>
                    <td className="tabular">{formatDate(app.followUpDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showAdd && (
        <Modal title="Add Job / Internship Application" onClose={() => setShowAdd(false)}>
          {formError && <div className="alert alert-error">{formError}</div>}
          <form onSubmit={handleCreate}>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="app-company">Company *</label>
                <input
                  id="app-company"
                  className="input"
                  required
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  placeholder="e.g., Frigga Cloud Labs"
                />
              </div>
              <div className="field">
                <label htmlFor="app-role">Role *</label>
                <input
                  id="app-role"
                  className="input"
                  required
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  placeholder="e.g., Software Developer Intern"
                />
              </div>
              <div className="field">
                <label htmlFor="app-type">Type</label>
                <select
                  id="app-type"
                  className="select"
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                >
                  <option value="internship">Internship</option>
                  <option value="full-time">Full-time</option>
                  <option value="contract">Contract</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="app-status">Stage</label>
                <select
                  id="app-status"
                  className="select"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  {STAGE_ORDER.map((s) => (
                    <option key={s} value={s}>{STAGE_LABELS[s]}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="app-location">Location</label>
                <input
                  id="app-location"
                  className="input"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="app-priority">Priority</label>
                <select
                  id="app-priority"
                  className="select"
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="app-salary">Stipend / Salary</label>
                <input
                  id="app-salary"
                  className="input"
                  placeholder="e.g., ₹30,000/mo"
                  value={form.salary}
                  onChange={(e) => setForm({ ...form, salary: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="app-followup">Follow-up Reminder Date</label>
                <input
                  id="app-followup"
                  type="date"
                  className="input"
                  value={form.followUpDate}
                  onChange={(e) => setForm({ ...form, followUpDate: e.target.value })}
                />
              </div>
              <div className="field full">
                <label htmlFor="app-url">Job Posting URL</label>
                <input
                  id="app-url"
                  className="input"
                  placeholder="https://..."
                  value={form.jobUrl}
                  onChange={(e) => setForm({ ...form, jobUrl: e.target.value })}
                />
              </div>
              <div className="field full">
                <label htmlFor="app-note">Initial Note (optional)</label>
                <textarea
                  id="app-note"
                  className="textarea"
                  placeholder="Referral name, assessment deadline, or key prep points..."
                  value={form.initialNote}
                  onChange={(e) => setForm({ ...form, initialNote: e.target.value })}
                />
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 18 }}>
              <button type="button" className="btn btn-secondary" onClick={() => setShowAdd(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving..." : "Save Application"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
