import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink, Plus, Trash2 } from "lucide-react";
import { api } from "../api.js";
import { PriorityBadge, StageBadge } from "../components/Badges.jsx";
import { formatDate, STAGE_LABELS, STAGE_ORDER, toInputDate } from "../utils/format.js";

export function ApplicationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);
  const [form, setForm] = useState(null);
  const [noteText, setNoteText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await api.getApplication(id);
      setApp(res.data);
      setForm({
        company: res.data.company,
        role: res.data.role,
        location: res.data.location || "",
        type: res.data.type,
        status: res.data.status,
        priority: res.data.priority,
        salary: res.data.salary || "",
        jobUrl: res.data.jobUrl || "",
        followUpDate: toInputDate(res.data.followUpDate),
        contactName: res.data.contactName || "",
        contactEmail: res.data.contactEmail || "",
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  async function handleSave(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    try {
      const res = await api.updateApplication(id, {
        ...form,
        followUpDate: form.followUpDate || null,
      });
      setApp(res.data);
      setNotice("Application updated.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddNote(e) {
    e.preventDefault();
    if (!noteText.trim()) return;
    setError("");
    try {
      const res = await api.addNote(id, noteText);
      setApp(res.data);
      setNoteText("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteNote(noteId) {
    try {
      const res = await api.deleteNote(id, noteId);
      setApp(res.data);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteApp() {
    if (!window.confirm(`Delete application for ${app.company} — ${app.role}?`)) return;
    try {
      await api.deleteApplication(id);
      navigate("/applications");
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <div className="empty-state">Loading application...</div>;
  if (!app || !form) {
    return (
      <div className="card">
        <div className="alert alert-error">{error || "Application not found."}</div>
        <Link to="/applications" className="btn btn-secondary">
          <ArrowLeft size={14} /> Back to Applications
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 12 }}>
        <Link
          to="/applications"
          style={{ fontSize: 13, color: "var(--text-secondary)", display: "inline-flex", alignItems: "center", gap: 5 }}
        >
          <ArrowLeft size={14} /> Back to Applications
        </Link>
      </div>

      <header className="page-header">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <StageBadge status={app.status} />
            <PriorityBadge priority={app.priority} />
          </div>
          <h1 className="page-title" style={{ fontSize: 24 }}>{app.company}</h1>
          <p className="page-subtitle">
            {app.role} · {app.location} · Applied {formatDate(app.appliedDate)}
            {app.jobUrl && (
              <>
                {" · "}
                <a
                  href={app.jobUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: "var(--accent)", display: "inline-flex", alignItems: "center", gap: 3 }}
                >
                  Job Posting <ExternalLink size={12} />
                </a>
              </>
            )}
          </p>
        </div>
        <button type="button" className="btn btn-danger btn-sm" onClick={handleDeleteApp}>
          <Trash2 size={14} /> Delete
        </button>
      </header>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-info">{notice}</div>}

      <div className="grid-2">
        <div className="card">
          <h2 className="card-title">Application Details</h2>
          <form onSubmit={handleSave}>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="ed-company">Company</label>
                <input
                  id="ed-company"
                  className="input"
                  required
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="ed-role">Role</label>
                <input
                  id="ed-role"
                  className="input"
                  required
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="ed-status">Stage</label>
                <select
                  id="ed-status"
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
                <label htmlFor="ed-priority">Priority</label>
                <select
                  id="ed-priority"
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
                <label htmlFor="ed-location">Location</label>
                <input
                  id="ed-location"
                  className="input"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="ed-salary">Stipend / Salary</label>
                <input
                  id="ed-salary"
                  className="input"
                  value={form.salary}
                  onChange={(e) => setForm({ ...form, salary: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="ed-followup">Follow-up Date</label>
                <input
                  id="ed-followup"
                  type="date"
                  className="input"
                  value={form.followUpDate}
                  onChange={(e) => setForm({ ...form, followUpDate: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="ed-type">Type</label>
                <select
                  id="ed-type"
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
                <label htmlFor="ed-cname">Contact Name</label>
                <input
                  id="ed-cname"
                  className="input"
                  value={form.contactName}
                  onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="ed-cemail">Contact Email</label>
                <input
                  id="ed-cemail"
                  className="input"
                  value={form.contactEmail}
                  onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                />
              </div>
              <div className="field full">
                <label htmlFor="ed-url">Job Posting URL</label>
                <input
                  id="ed-url"
                  className="input"
                  value={form.jobUrl}
                  onChange={(e) => setForm({ ...form, jobUrl: e.target.value })}
                />
              </div>
            </div>
            <div style={{ marginTop: 14 }}>
              <button type="submit" className="btn btn-primary btn-sm">
                Save Changes
              </button>
            </div>
          </form>
        </div>

        <div className="card">
          <h2 className="card-title">Notes &amp; Prep Log</h2>
          <form onSubmit={handleAddNote} style={{ marginBottom: 16 }}>
            <textarea
              className="textarea"
              placeholder="Write interview notes, feedback, or next steps..."
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
            />
            <button type="submit" className="btn btn-secondary btn-sm" style={{ marginTop: 8 }}>
              <Plus size={14} /> Add Note
            </button>
          </form>

          {app.notes.length === 0 ? (
            <div className="empty-state">No notes yet.</div>
          ) : (
            [...app.notes].reverse().map((note) => (
              <div className="note-item" key={note._id}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginBottom: 5 }}>
                  <span style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                    {formatDate(note.createdAt)}
                  </span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ padding: "2px 6px" }}
                    onClick={() => handleDeleteNote(note._id)}
                    aria-label="Delete note"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
                <div style={{ fontSize: 13.5 }}>{note.text}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
