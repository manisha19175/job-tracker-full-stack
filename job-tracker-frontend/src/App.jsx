import { useState } from "react";
import {
  Eye,
  EyeOff,
  BriefcaseBusiness,
  CheckCircle2,
  LayoutDashboard,
  ClipboardList,
  Plus,
  Search,
  Globe2,
  MapPin,
  CalendarDays,
  ExternalLink,
  Trash2,
  Building2,
  Clock3,
  XCircle,
  Bookmark,
  UserRound,
  Sparkles,
  Filter,
  RefreshCw,
  Menu,
  X,
} from "lucide-react";
import "./App.css";

const API_URL = "https://job-tracker-full-stack.onrender.com";

const STATUSES = [
  "Saved",
  "Applied",
  "Interview",
  "Selected",
  "Rejected",
];

async function readApiResponse(response) {
  const responseText = await response.text();
  let data;

  try {
    data = responseText ? JSON.parse(responseText) : {};
  } catch {
    throw new Error(
      `Invalid server response (HTTP ${response.status}). Please check the backend.`
    );
  }

  if (!response.ok) {
    const errorMessage =
      data.message ||
      data.detail ||
      data.error ||
      (typeof data === "object"
        ? Object.values(data).flat().join(" ")
        : "");

    throw new Error(
      errorMessage || `Request failed (HTTP ${response.status})`
    );
  }

  return data;
}

function PasswordField({
  label,
  value,
  onChange,
  visible,
  onToggle,
  placeholder,
  autoComplete,
}) {
  return (
    <div className="auth-field">
      <label>{label}</label>

      <div className="auth-input-wrapper">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required
        />

        <button
          type="button"
          className="password-toggle-button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={onToggle}
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>
    </div>
  );
}

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Authentication
  const [authMode, setAuthMode] = useState("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

  // Add Job
  const [company, setCompany] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [location, setLocation] = useState("");
  const [jobUrl, setJobUrl] = useState("");
  const [status, setStatus] = useState("Applied");
  const [appliedDate, setAppliedDate] = useState("");

  // My Jobs
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Messages
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // External Jobs
  const [externalJobs, setExternalJobs] = useState([]);
  const [externalSearch, setExternalSearch] = useState("python");
  const [externalLoading, setExternalLoading] = useState(false);
  const [externalError, setExternalError] = useState("");

  // UI
  const [activeSection, setActiveSection] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [addLoading, setAddLoading] = useState(false);

  // Fetch authenticated user's jobs
  const fetchJobs = async () => {
    try {
      const response = await fetch(`${API_URL}/jobs/`, {
        credentials: "include",
      });

      const data = await readApiResponse(response);

      setJobs(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      console.error("Fetch jobs error:", err);
      setError(err.message || "Unable to fetch jobs");
    }
  };

  // Navigation
  const navigateTo = (section) => {
    setActiveSection(section);
    setSidebarOpen(false);

    document.getElementById(section)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // Switch authentication mode
  const switchAuthMode = (mode) => {
    setAuthMode(mode);
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirmPassword(false);
    setMessage("");
    setError("");
  };

  // Register
  const handleRegister = async (event) => {
    event.preventDefault();

    if (authLoading) return;

    setMessage("");
    setError("");

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setAuthLoading(true);

    try {
      const response = await fetch(`${API_URL}/register/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          username: username.trim(),
          email: email.trim(),
          password,
        }),
      });

      await readApiResponse(response);

      setMessage("Account created successfully! Please log in.");
      setPassword("");
      setConfirmPassword("");
      setAuthMode("login");
      setShowPassword(false);
      setShowConfirmPassword(false);
    } catch (err) {
      console.error("Registration error:", err);
      setError(err.message || "Unable to create your account");
    } finally {
      setAuthLoading(false);
    }
  };

  // Login
  const handleLogin = async (event) => {
    event.preventDefault();

    if (authLoading) return;

    setAuthLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/login/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      });

      const data = await readApiResponse(response);

      setUsername(data.username || username.trim());
      setIsLoggedIn(true);
      setPassword("");
      setError("");
      setMessage("");

      await fetchJobs();
    } catch (err) {
      console.error("Login error:", err);
      setError(err.message || "Unable to log in");
    } finally {
      setAuthLoading(false);
    }
  };

  // Add manual job
  const handleAddJob = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");
    setAddLoading(true);

    try {
      const response = await fetch(`${API_URL}/jobs/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          company,
          job_title: jobTitle,
          location,
          job_url: jobUrl,
          status,
          applied_date: appliedDate,
        }),
      });

      await readApiResponse(response);

      setMessage("Job added successfully!");

      setCompany("");
      setJobTitle("");
      setLocation("");
      setJobUrl("");
      setStatus("Applied");
      setAppliedDate("");

      await fetchJobs();
    } catch (err) {
      console.error("Add job error:", err);
      setError(err.message || "Unable to add job");
    } finally {
      setAddLoading(false);
    }
  };

  // Update job status
  const handleUpdateStatus = async (id, newStatus) => {
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/jobs/${id}/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          status: newStatus,
        }),
      });

      await readApiResponse(response);

      setMessage("Application status updated successfully!");
      await fetchJobs();
    } catch (err) {
      console.error("Update status error:", err);
      setError(err.message || "Unable to update status");
    }
  };

  // Delete job
  const handleDeleteJob = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this job?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/jobs/${id}/`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!response.ok) {
        await readApiResponse(response);
      }

      setMessage("Job deleted successfully!");
      await fetchJobs();
    } catch (err) {
      console.error("Delete job error:", err);
      setError(err.message || "Unable to delete job");
    }
  };

  // Search external jobs through Adzuna
  const fetchExternalJobs = async () => {
    if (!externalSearch.trim()) return;

    setExternalLoading(true);
    setExternalError("");
    setExternalJobs([]);

    try {
      const response = await fetch(
        `${API_URL}/jobs/external/?search=${encodeURIComponent(
          externalSearch.trim()
        )}`,
        {
          credentials: "include",
        }
      );

      const data = await readApiResponse(response);

      const results = Array.isArray(data)
        ? data
        : data.results || [];

      setExternalJobs(results);

      if (results.length === 0) {
        setExternalError("No jobs found for this search.");
      }
    } catch (err) {
      console.error("External jobs error:", err);
      setExternalError(
        err.message || "Unable to fetch external jobs"
      );
    } finally {
      setExternalLoading(false);
    }
  };

  // Save an external job
  const handleSaveExternalJob = async (job) => {
    setError("");
    setMessage("");

    const today = new Date().toISOString().split("T")[0];

    const savedJob = {
      company: job.company?.display_name || "Unknown Company",
      job_title: job.title || "Unknown Job",
      location: job.location?.display_name || "Unknown Location",
      job_url: job.redirect_url || "",
      status: "Saved",
      applied_date: today,
    };

    try {
      const response = await fetch(`${API_URL}/jobs/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(savedJob),
      });

      await readApiResponse(response);

      setMessage("External job saved to My Jobs!");
      await fetchJobs();
    } catch (err) {
      console.error("Save external job error:", err);
      setError(err.message || "Unable to save external job");
    }
  };

  // Filter jobs
  const filteredJobs = jobs.filter((job) => {
    const companyName = (job.company || "").toLowerCase();
    const title = (job.job_title || "").toLowerCase();
    const jobLocation = (job.location || "").toLowerCase();
    const query = search.toLowerCase();

    const matchesSearch =
      companyName.includes(query) ||
      title.includes(query) ||
      jobLocation.includes(query);

    const matchesStatus =
      statusFilter === "All" || job.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Dashboard counts
  const savedCount = jobs.filter(
    (job) => job.status === "Saved"
  ).length;

  const appliedCount = jobs.filter(
    (job) => job.status === "Applied"
  ).length;

  const interviewCount = jobs.filter(
    (job) => job.status === "Interview"
  ).length;

  const selectedCount = jobs.filter(
    (job) => job.status === "Selected"
  ).length;

  const rejectedCount = jobs.filter(
    (job) => job.status === "Rejected"
  ).length;

  const totalCount = jobs.length;

  const statusClass = (value) =>
    `status-badge status-${(value || "saved")
      .toLowerCase()
      .replace(/\s+/g, "-")}`;

  // Authentication screen
  if (!isLoggedIn) {
    const isRegister = authMode === "register";

    return (
      <div className="login-page">
        <section className="auth-layout">
          <div className="auth-brand-panel">
            <div className="brand-logo">
              <span className="brand-icon">
                <BriefcaseBusiness size={25} />
              </span>
              <span>JobTracker</span>
            </div>

            <div className="brand-content">
              <span className="brand-eyebrow">
                YOUR CAREER, ORGANIZED
              </span>

              <h1>
                Make your next
                <br />
                career move
                <br />
                <span>with confidence.</span>
              </h1>

              <p>
                Keep every application organized, follow your progress,
                and stay focused on the opportunities that matter.
              </p>

              <div className="brand-features">
                <div>
                  <CheckCircle2 size={19} />
                  <span>Track applications in one place</span>
                </div>
                <div>
                  <CheckCircle2 size={19} />
                  <span>Monitor interviews and progress</span>
                </div>
                <div>
                  <CheckCircle2 size={19} />
                  <span>Discover external opportunities</span>
                </div>
              </div>
            </div>

            <div className="brand-footer">
              Organize your search. Move your career forward.
            </div>
          </div>

          <div className="auth-form-panel">
            <div className="auth-card">
              <div className="auth-mobile-logo">
                <BriefcaseBusiness size={23} />
                <span>JobTracker</span>
              </div>

              <div className="auth-heading">
                <span className="auth-eyebrow">
                  {isRegister ? "GET STARTED" : "WELCOME BACK"}
                </span>

                <h2>
                  {isRegister
                    ? "Create your account"
                    : "Sign in to your account"}
                </h2>

                <p>
                  {isRegister
                    ? "Start organizing your job search today."
                    : "Enter your details to access your dashboard."}
                </p>
              </div>

              <div className="auth-tabs">
                <button
                  type="button"
                  className={!isRegister ? "active" : ""}
                  onClick={() => switchAuthMode("login")}
                >
                  Login
                </button>

                <button
                  type="button"
                  className={isRegister ? "active" : ""}
                  onClick={() => switchAuthMode("register")}
                >
                  Create account
                </button>
              </div>

              <form
                className="auth-form"
                onSubmit={isRegister ? handleRegister : handleLogin}
              >
                <div className="auth-field">
                  <label htmlFor="auth-username">Username</label>
                  <input
                    id="auth-username"
                    type="text"
                    value={username}
                    onChange={(event) =>
                      setUsername(event.target.value)
                    }
                    placeholder="Enter your username"
                    autoComplete="username"
                    required
                  />
                </div>

                {isRegister && (
                  <div className="auth-field">
                    <label htmlFor="auth-email">
                      Email address <span>(optional)</span>
                    </label>
                    <input
                      id="auth-email"
                      type="email"
                      value={email}
                      onChange={(event) =>
                        setEmail(event.target.value)
                      }
                      placeholder="Enter your email address"
                      autoComplete="email"
                    />
                  </div>
                )}

                <PasswordField
                  label="Password"
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  visible={showPassword}
                  onToggle={() =>
                    setShowPassword((current) => !current)
                  }
                  placeholder="Enter your password"
                  autoComplete={
                    isRegister ? "new-password" : "current-password"
                  }
                />

                {isRegister && (
                  <PasswordField
                    label="Confirm password"
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
                    visible={showConfirmPassword}
                    onToggle={() =>
                      setShowConfirmPassword((current) => !current)
                    }
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                  />
                )}

                {isRegister && (
                  <p className="password-hint">
                    Use at least 8 characters for your password.
                  </p>
                )}

                <button
                  type="submit"
                  className="auth-submit-button"
                  disabled={authLoading}
                >
                  {authLoading
                    ? isRegister
                      ? "Creating account..."
                      : "Signing in..."
                    : isRegister
                      ? "Create account"
                      : "Sign in"}
                </button>
              </form>

              {message && (
                <p className="success-message">{message}</p>
              )}

              {error && (
                <p className="error-message">{error}</p>
              )}

              <p className="auth-switch-text">
                {isRegister
                  ? "Already have an account?"
                  : "Don't have an account?"}{" "}
                <button
                  type="button"
                  onClick={() =>
                    switchAuthMode(isRegister ? "login" : "register")
                  }
                >
                  {isRegister ? "Login" : "Create account"}
                </button>
              </p>

              <p className="auth-security-note">
                Your applications are stored in your account.
              </p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // Main dashboard
  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <span className="sidebar-brand-icon">
            <BriefcaseBusiness size={23} />
          </span>
          <span>JobTracker</span>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          <button
            className={activeSection === "overview" ? "nav-item active" : "nav-item"}
            onClick={() => navigateTo("overview")}
          >
            <LayoutDashboard size={19} />
            <span>Overview</span>
          </button>

          <button
            className={activeSection === "my-jobs" ? "nav-item active" : "nav-item"}
            onClick={() => navigateTo("my-jobs")}
          >
            <ClipboardList size={19} />
            <span>My Applications</span>
            <span className="nav-count">{totalCount}</span>
          </button>

          <button
            className={activeSection === "add-job" ? "nav-item active" : "nav-item"}
            onClick={() => navigateTo("add-job")}
          >
            <Plus size={19} />
            <span>Add New Job</span>
          </button>

          <button
            className={activeSection === "external-jobs" ? "nav-item active" : "nav-item"}
            onClick={() => navigateTo("external-jobs")}
          >
            <Globe2 size={19} />
            <span>Find Jobs</span>
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <Sparkles size={20} />
            <strong>Stay organized</strong>
            <p>Keep track of every opportunity and your career progress.</p>
          </div>

          <div className="sidebar-user">
            <div className="profile-avatar">
              {(username || "U").charAt(0).toUpperCase()}
            </div>
            <div className="sidebar-user-info">
              <strong>{username}</strong>
              <span>Account</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle menu"
            >
              {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            <div>
              <span className="topbar-eyebrow">WORKSPACE</span>
              <h2>Job Management</h2>
            </div>
          </div>

          <div className="topbar-profile">
            <div className="profile-avatar">
              {(username || "U").charAt(0).toUpperCase()}
            </div>
            <div className="topbar-user-info">
              <strong>{username}</strong>
              <span>Signed in</span>
            </div>
          </div>
        </header>

        <main className="dashboard-main">
          {message && (
            <div className="alert alert-success">
              <CheckCircle2 size={18} />
              {message}
              <button onClick={() => setMessage("")} aria-label="Dismiss">
                <X size={17} />
              </button>
            </div>
          )}

          {error && (
            <div className="alert alert-error">
              <XCircle size={18} />
              {error}
              <button onClick={() => setError("")} aria-label="Dismiss">
                <X size={17} />
              </button>
            </div>
          )}

          {/* Overview */}
          <section id="overview" className="overview-section">
            <div className="welcome-heading">
              <div>
                <span className="section-eyebrow">OVERVIEW</span>
                <h1>Welcome back, {username}!</h1>
                <p>
                  Here's an overview of your job search activity.
                </p>
              </div>

              <button
                className="primary-button"
                onClick={() => navigateTo("add-job")}
              >
                <Plus size={18} />
                Add New Job
              </button>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Applications</span>
                  <span className="stat-icon blue">
                    <ClipboardList size={20} />
                  </span>
                </div>
                <strong>{totalCount}</strong>
                <p>All tracked opportunities</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Saved Jobs</span>
                  <span className="stat-icon purple">
                    <Bookmark size={20} />
                  </span>
                </div>
                <strong>{savedCount}</strong>
                <p>Opportunities bookmarked</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Applied</span>
                  <span className="stat-icon orange">
                    <BriefcaseBusiness size={20} />
                  </span>
                </div>
                <strong>{appliedCount}</strong>
                <p>Applications submitted</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Interviews</span>
                  <span className="stat-icon green">
                    <CalendarDays size={20} />
                  </span>
                </div>
                <strong>{interviewCount}</strong>
                <p>Interview opportunities</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Selected</span>
                  <span className="stat-icon green">
                    <CheckCircle2 size={20} />
                  </span>
                </div>
                <strong>{selectedCount}</strong>
                <p>Successful applications</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Rejected</span>
                  <span className="stat-icon red">
                    <XCircle size={20} />
                  </span>
                </div>
                <strong>{rejectedCount}</strong>
                <p>Closed applications</p>
              </div>
            </div>

            <div className="overview-bottom">
              <div className="overview-message">
                <div className="overview-message-icon">
                  <Sparkles size={23} />
                </div>
                <div>
                  <h3>Your job search, all in one place</h3>
                  <p>
                    Track saved opportunities, monitor application
                    progress, and keep your next career move organized.
                  </p>
                </div>
              </div>

              <div className="quick-actions">
                <button onClick={() => navigateTo("my-jobs")}>
                  <ClipboardList size={17} />
                  View Applications
                </button>
                <button onClick={() => navigateTo("external-jobs")}>
                  <Globe2 size={17} />
                  Explore Jobs
                </button>
              </div>
            </div>
          </section>

          {/* Add Job */}
          <section id="add-job" className="content-section">
            <div className="section-heading">
              <div>
                <span className="section-eyebrow">JOB MANAGEMENT</span>
                <h2>Add New Application</h2>
                <p>Enter the details of a job opportunity you want to track.</p>
              </div>
            </div>

            <div className="content-card">
              <form className="professional-job-form" onSubmit={handleAddJob}>
                <div className="form-grid">
                  <div className="form-field">
                    <label>Company Name *</label>
                    <div className="field-with-icon">
                      <Building2 size={18} />
                      <input
                        type="text"
                        value={company}
                        onChange={(event) => setCompany(event.target.value)}
                        placeholder="e.g. Infosys"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-field">
                    <label>Job Title *</label>
                    <div className="field-with-icon">
                      <BriefcaseBusiness size={18} />
                      <input
                        type="text"
                        value={jobTitle}
                        onChange={(event) => setJobTitle(event.target.value)}
                        placeholder="e.g. Python Developer"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-field">
                    <label>Job Location *</label>
                    <div className="field-with-icon">
                      <MapPin size={18} />
                      <input
                        type="text"
                        value={location}
                        onChange={(event) => setLocation(event.target.value)}
                        placeholder="e.g. Hyderabad / Remote"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-field">
                    <label>Job URL *</label>
                    <div className="field-with-icon">
                      <ExternalLink size={18} />
                      <input
                        type="url"
                        value={jobUrl}
                        onChange={(event) => setJobUrl(event.target.value)}
                        placeholder="https://..."
                        required
                      />
                    </div>
                  </div>

                  <div className="form-field">
                    <label>Application Status *</label>
                    <select
                      value={status}
                      onChange={(event) => setStatus(event.target.value)}
                    >
                      {STATUSES.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label>Application Date *</label>
                    <div className="field-with-icon">
                      <CalendarDays size={18} />
                      <input
                        type="date"
                        value={appliedDate}
                        onChange={(event) =>
                          setAppliedDate(event.target.value)
                        }
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="form-footer">
                  <span>* Required fields</span>
                  <button
                    type="submit"
                    className="primary-button"
                    disabled={addLoading}
                  >
                    <Plus size={18} />
                    {addLoading ? "Adding..." : "Add Application"}
                  </button>
                </div>
              </form>
            </div>
          </section>

          {/* My Jobs */}
          <section id="my-jobs" className="content-section">
            <div className="section-heading jobs-heading">
              <div>
                <span className="section-eyebrow">YOUR RECORDS</span>
                <h2>My Applications</h2>
                <p>View and manage all your tracked job opportunities.</p>
              </div>

              <button
                className="outline-button"
                onClick={fetchJobs}
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>

            <div className="content-card jobs-table-card">
              <div className="table-toolbar">
                <div className="table-search">
                  <Search size={18} />
                  <input
                    type="text"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search company, job title or location..."
                  />
                </div>

                <div className="filter-control">
                  <Filter size={17} />
                  <select
                    value={statusFilter}
                    onChange={(event) =>
                      setStatusFilter(event.target.value)
                    }
                  >
                    <option value="All">All statuses</option>
                    {STATUSES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="table-summary">
                <span>
                  Showing <strong>{filteredJobs.length}</strong> of{" "}
                  <strong>{totalCount}</strong> applications
                </span>
              </div>

              {filteredJobs.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">
                    <ClipboardList size={28} />
                  </div>
                  <h3>No applications found</h3>
                  <p>
                    Add a job or change your search and filter criteria.
                  </p>
                  <button
                    className="primary-button"
                    onClick={() => navigateTo("add-job")}
                  >
                    <Plus size={17} />
                    Add Your First Job
                  </button>
                </div>
              ) : (
                <div className="table-scroll">
                  <table className="jobs-table">
                    <thead>
                      <tr>
                        <th>JOB DETAILS</th>
                        <th>LOCATION</th>
                        <th>APPLIED DATE</th>
                        <th>STATUS</th>
                        <th>ACTIONS</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredJobs.map((job) => (
                        <tr key={job.id}>
                          <td>
                            <div className="job-company-cell">
                              <div className="company-icon">
                                <Building2 size={19} />
                              </div>
                              <div>
                                <strong>{job.job_title}</strong>
                                <span>{job.company}</span>
                              </div>
                            </div>
                          </td>

                          <td>
                            <span className="table-location">
                              <MapPin size={14} />
                              {job.location}
                            </span>
                          </td>

                          <td>
                            <span className="table-date">
                              {job.applied_date || "—"}
                            </span>
                          </td>

                          <td>
                            <select
                              className={statusClass(job.status)}
                              value={job.status}
                              onChange={(event) =>
                                handleUpdateStatus(
                                  job.id,
                                  event.target.value
                                )
                              }
                              aria-label={`Update status for ${job.job_title}`}
                            >
                              {STATUSES.map((item) => (
                                <option key={item} value={item}>
                                  {item}
                                </option>
                              ))}
                            </select>
                          </td>

                          <td>
                            <div className="table-actions">
                              {job.job_url && (
                                <a
                                  className="icon-action view-action"
                                  href={job.job_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  title="View job"
                                  aria-label="View job"
                                >
                                  <ExternalLink size={17} />
                                </a>
                              )}

                              <button
                                className="icon-action delete-action"
                                type="button"
                                onClick={() => handleDeleteJob(job.id)}
                                title="Delete job"
                                aria-label="Delete job"
                              >
                                <Trash2 size={17} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>

          {/* External Jobs */}
          <section id="external-jobs" className="content-section">
            <div className="section-heading">
              <div>
                <span className="section-eyebrow">DISCOVER OPPORTUNITIES</span>
                <h2>External Job Search</h2>
                <p>
                  Explore job listings powered by the Adzuna API.
                </p>
              </div>
            </div>

            <div className="content-card external-card">
              <form
                className="external-search"
                onSubmit={(event) => {
                  event.preventDefault();
                  fetchExternalJobs();
                }}
              >
                <div className="external-search-input">
                  <Search size={19} />
                  <input
                    type="text"
                    value={externalSearch}
                    onChange={(event) =>
                      setExternalSearch(event.target.value)
                    }
                    placeholder="Search Python, React, Data Analyst..."
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={externalLoading}
                >
                  <Search size={17} />
                  {externalLoading ? "Searching..." : "Search Jobs"}
                </button>
              </form>

              {externalError && (
                <div className="external-empty-message">
                  {externalLoading ? (
                    "Searching for opportunities..."
                  ) : (
                    externalError
                  )}
                </div>
              )}

              {externalLoading && (
                <div className="loading-state">
                  <RefreshCw size={22} className="spin-icon" />
                  <span>Finding job opportunities...</span>
                </div>
              )}

              {!externalLoading && externalJobs.length > 0 && (
                <>
                  <div className="external-results-heading">
                    <strong>Search Results</strong>
                    <span>{externalJobs.length} opportunities</span>
                  </div>

                  <div className="external-jobs-grid">
                    {externalJobs.map((job, index) => (
                      <article
                        className="external-job-card"
                        key={job.id || index}
                      >
                        <div className="external-job-top">
                          <div className="company-icon">
                            <Building2 size={20} />
                          </div>
                          <span className="source-label">ADZUNA</span>
                        </div>

                        <h3>{job.title}</h3>

                        <p className="external-company">
                          {job.company?.display_name || "Unknown Company"}
                        </p>

                        <div className="external-job-meta">
                          <span>
                            <MapPin size={14} />
                            {job.location?.display_name || "Location not specified"}
                          </span>

                          <span>
                            <BriefcaseBusiness size={14} />
                            {job.category?.label || "General"}
                          </span>
                        </div>

                        <p className="external-description">
                          {job.description
                            ? `${job.description.substring(0, 180)}...`
                            : "No description available."}
                        </p>

                        <div className="external-job-actions">
                          <a
                            href={job.redirect_url}
                            target="_blank"
                            rel="noreferrer"
                          >
                            View Details <ExternalLink size={15} />
                          </a>

                          <button
                            type="button"
                            onClick={() => handleSaveExternalJob(job)}
                          >
                            <Bookmark size={15} />
                            Save Job
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </>
              )}

              {!externalLoading &&
                !externalError &&
                externalJobs.length === 0 && (
                  <div className="external-placeholder">
                    <div className="empty-state-icon">
                      <Globe2 size={28} />
                    </div>
                    <h3>Discover your next opportunity</h3>
                    <p>
                      Enter a job title or skill above to explore
                      external job listings.
                    </p>
                  </div>
                )}

              <p className="adzuna-note">
                Job listings provided by Adzuna.
              </p>
            </div>
          </section>

          <footer className="dashboard-footer">
            <span>JobTracker</span>
            <span>Organize your search. Move your career forward.</span>
          </footer>
        </main>
      </div>

      {sidebarOpen && (
        <button
          className="sidebar-overlay"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}

export default App;