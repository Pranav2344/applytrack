import React from "react";
import { BrowserRouter, NavLink, Route, Routes } from "react-router-dom";
import { Briefcase, LayoutDashboard, ListChecks } from "lucide-react";
import { DashboardPage } from "./pages/DashboardPage.jsx";
import { ApplicationsPage } from "./pages/ApplicationsPage.jsx";
import { ApplicationDetailPage } from "./pages/ApplicationDetailPage.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <aside className="sidebar">
          <div className="brand">
            <div className="brand-mark">
              <Briefcase size={16} />
            </div>
            <div>
              <div className="brand-title">ApplyTrack</div>
              <div className="brand-sub">Job &amp; Internship Tracker</div>
            </div>
          </div>

          <nav className="nav-list">
            <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
              <LayoutDashboard size={16} /> Dashboard
            </NavLink>
            <NavLink to="/applications" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
              <ListChecks size={16} /> Applications
            </NavLink>
          </nav>

          <div className="sidebar-footer">
            MERN Stack App<br />
            MongoDB · Express · React · Node
          </div>
        </aside>

        <main className="main-area">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/applications" element={<ApplicationsPage />} />
            <Route path="/applications/:id" element={<ApplicationDetailPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
