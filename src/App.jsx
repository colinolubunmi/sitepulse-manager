import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import Auth from "./Auth";
import "./App.css";

const initialWebsites = [
  {
    id: 1,
    name: "Smith Injury Law",
    url: "https://smithinjurylaw.com",
    industry: "Legal",
    platform: "WordPress",
    hosting: "WP Engine",
    status: "Healthy",
    performanceScore: 94,
    lastChecked: "May 16, 2026",
    openTasks: 0,
    notes: "Site is stable. No urgent maintenance needed.",
      tasks: [
    { id: 1, text: "Run plugin update check", completed: true },
    { id: 2, text: "Test contact forms", completed: true },
    { id: 3, text: "Review page speed", completed: false },
  ],
  },
  {
    id: 2,
    name: "Northside Spine Clinic",
    url: "https://northsidespineclinic.com",
    industry: "Healthcare",
    platform: "WordPress",
    hosting: "Cloudflare",
    status: "Needs Updates",
    performanceScore: 81,
    lastChecked: "May 15, 2026",
    openTasks: 3,
    notes: "Plugin updates pending. Review after backup is confirmed.",
      tasks: [
    { id: 1, text: "Run plugin update check", completed: true },
    { id: 2, text: "Test contact forms", completed: true },
    { id: 3, text: "Review page speed", completed: false },
  ],
  },
  {
    id: 3,
    name: "Metro Workers Comp",
    url: "https://metroworkerscomp.com",
    industry: "Legal",
    platform: "WordPress",
    hosting: "WP Engine",
    status: "Security Flag",
    performanceScore: 73,
    lastChecked: "May 14, 2026",
    openTasks: 5,
    notes: "Security headers need review. Confirm firewall and plugin status.",
      tasks: [
    { id: 1, text: "Run plugin update check", completed: true },
    { id: 2, text: "Test contact forms", completed: true },
    { id: 3, text: "Review page speed", completed: false },
  ],
  },
  {
    id: 4,
    name: "Canton Family Dental",
    url: "https://cantonfamilydental.com",
    industry: "Healthcare",
    platform: "WordPress",
    hosting: "SiteGround",
    status: "SEO Issue",
    performanceScore: 86,
    lastChecked: "May 13, 2026",
    openTasks: 2,
    notes: "Several service pages need title tag and meta description updates.",
      tasks: [
    { id: 1, text: "Run plugin update check", completed: true },
    { id: 2, text: "Test contact forms", completed: true },
    { id: 3, text: "Review page speed", completed: false },
  ],
  },
];

const statusFilters = ["All", "Healthy", "Needs Updates", "Security Flag", "SEO Issue"];

const emptyForm = {
  name: "",
  url: "",
  industry: "Legal",
  platform: "WordPress",
  hosting: "",
  status: "Healthy",
  performanceScore: 90,
  openTasks: 0,
  notes: "",
    tasks: [
    { id: 1, text: "Review plugin/theme updates", completed: false },
    { id: 2, text: "Check forms and email delivery", completed: false },
    { id: 3, text: "Review speed and Core Web Vitals", completed: false },
  ],
};

function getStatusClass(status) {
  if (status === "Healthy") return "healthy";
  if (status === "Needs Updates") return "warning";
  if (status === "Security Flag") return "danger";
  if (status === "SEO Issue") return "seo";
  return "";
}

function formatDate(dateValue) {
  if (!dateValue) return "Not checked yet";

  return new Date(dateValue).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function convertSupabaseSite(site) {
  return {
    id: site.id,
    name: site.name,
    url: site.url,
    industry: site.industry,
    platform: site.platform,
    hosting: site.hosting,
    status: site.status,
    performanceScore: site.performance_score,
    lastChecked: formatDate(site.last_checked),
    openTasks: site.open_tasks,
    notes: site.notes,
    tasks: site.tasks || [],
  };
}

function convertInitialSiteForSupabase(site) {
  return {
    name: site.name,
    url: site.url,
    industry: site.industry,
    platform: site.platform,
    hosting: site.hosting,
    status: site.status,
    performance_score: site.performanceScore,
    open_tasks: site.openTasks,
    notes: site.notes,
    tasks: site.tasks,
  };
}

function App() {
  const [websites, setWebsites] = useState([]);
const [searchTerm, setSearchTerm] = useState("");
const [activeStatus, setActiveStatus] = useState("All");
const [selectedSite, setSelectedSite] = useState(null);
const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
const [formData, setFormData] = useState(emptyForm);
const [editingSiteId, setEditingSiteId] = useState(null);
const [session, setSession] = useState(null);
const [isCheckingSession, setIsCheckingSession] = useState(true);

useEffect(() => {
  async function getSession() {
    const { data } = await supabase.auth.getSession();
    setSession(data.session);
    setIsCheckingSession(false);
  }

  getSession();

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, currentSession) => {
    setSession(currentSession);
  });

  return () => subscription.unsubscribe();
}, []);

useEffect(() => {
  async function loadWebsites() {
    setIsLoading(true);

    const { data, error } = await supabase
      .from("websites")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error loading websites:", error);
      setIsLoading(false);
      return;
    }

    if (data.length === 0) {
      const {
  data: { user },
} = await supabase.auth.getUser();

const starterSites = initialWebsites.map((site) => ({
  ...convertInitialSiteForSupabase(site),
  user_id: user.id,
}));

      const { data: insertedSites, error: insertError } = await supabase
        .from("websites")
        .insert(starterSites)
        .select();

      if (insertError) {
        console.error("Error seeding starter websites:", insertError);
        setIsLoading(false);
        return;
      }

      const convertedInsertedSites = insertedSites.map(convertSupabaseSite);
      setWebsites(convertedInsertedSites);
      setSelectedSite(convertedInsertedSites[0]);
      setIsLoading(false);
      return;
    }

    const convertedSites = data.map(convertSupabaseSite);
    setWebsites(convertedSites);
    setSelectedSite(convertedSites[0]);
    setIsLoading(false);
  }

  loadWebsites();
}, []);

  const filteredWebsites = websites.filter((site) => {
    const searchText = searchTerm.toLowerCase();

    const matchesSearch =
      site.name.toLowerCase().includes(searchText) ||
      site.industry.toLowerCase().includes(searchText) ||
      site.platform.toLowerCase().includes(searchText) ||
      site.hosting.toLowerCase().includes(searchText) ||
      site.status.toLowerCase().includes(searchText);

    const matchesStatus =
      activeStatus === "All" || site.status === activeStatus;

    return matchesSearch && matchesStatus;
  });

  const totalSites = websites.length;
  const needsUpdates = websites.filter(
    (site) => site.status === "Needs Updates"
  ).length;
  const securityFlags = websites.filter(
    (site) => site.status === "Security Flag"
  ).length;
  const seoIssues = websites.filter((site) => site.status === "SEO Issue").length;


  function handleExportCsv() {
  const headers = [
    "Name",
    "URL",
    "Industry",
    "Platform",
    "Hosting",
    "Status",
    "Performance Score",
    "Open Tasks",
    "Last Checked",
    "Notes",
  ];

  const rows = filteredWebsites.map((site) => [
    site.name,
    site.url,
    site.industry,
    site.platform,
    site.hosting,
    site.status,
    site.performanceScore,
    site.openTasks,
    site.lastChecked,
    site.notes,
  ]);

  const csvContent = [headers, ...rows]
    .map((row) =>
      row
        .map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`)
        .join(",")
    )
    .join("\n");

  const blob = new Blob([csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "sitepulse-websites.csv";
  link.click();

  URL.revokeObjectURL(url);
}

  async function handleLogout() {
  await supabase.auth.signOut();
}

  function handleInputChange(event) {
    const { name, value } = event.target;

    setFormData((currentFormData) => ({
      ...currentFormData,
      [name]: value,
    }));
  }



  async function handleToggleTask(taskId) {
  if (!selectedSite) return;

  const updatedTasks = (selectedSite.tasks || []).map((task) => {
    if (task.id === taskId) {
      return {
        ...task,
        completed: !task.completed,
      };
    }

    return task;
  });

  const updatedOpenTasks = updatedTasks.filter((task) => !task.completed).length;

  const { data, error } = await supabase
    .from("websites")
    .update({
      tasks: updatedTasks,
      open_tasks: updatedOpenTasks,
      last_checked: new Date().toISOString().split("T")[0],
    })
    .eq("id", selectedSite.id)
    .select()
    .single();

  if (error) {
    console.error("Error updating task:", error);
    alert("Something went wrong while updating the task.");
    return;
  }

  const updatedSite = convertSupabaseSite(data);

  setWebsites((currentWebsites) =>
    currentWebsites.map((site) =>
      site.id === updatedSite.id ? updatedSite : site
    )
  );

  setSelectedSite(updatedSite);
}

  async function handleDeleteSite() {
  const confirmed = window.confirm(
    `Are you sure you want to delete ${selectedSite.name}?`
  );

  if (!confirmed) return;

  const { error } = await supabase
    .from("websites")
    .delete()
    .eq("id", selectedSite.id);

  if (error) {
    console.error("Error deleting website:", error);
    alert("Something went wrong while deleting the website.");
    return;
  }

  const updatedWebsites = websites.filter(
    (site) => site.id !== selectedSite.id
  );

  setWebsites(updatedWebsites);

  if (updatedWebsites.length > 0) {
    setSelectedSite(updatedWebsites[0]);
  } else {
    setSelectedSite(null);
  }

  setShowForm(false);
  setEditingSiteId(null);
  setFormData(emptyForm);
}

  function handleEditSite() {
  setFormData({
    name: selectedSite.name,
    url: selectedSite.url,
    industry: selectedSite.industry,
    platform: selectedSite.platform,
    hosting: selectedSite.hosting,
    status: selectedSite.status,
    performanceScore: selectedSite.performanceScore,
    openTasks: selectedSite.openTasks,
    notes: selectedSite.notes,
  });

  setEditingSiteId(selectedSite.id);
  setShowForm(true);
}


function convertFormDataForSupabase(formData, userId) {
  return {
    name: formData.name,
    url: formData.url,
    industry: formData.industry,
    platform: formData.platform,
    hosting: formData.hosting,
    status: formData.status,
    performance_score: Number(formData.performanceScore),
    open_tasks: Number(formData.openTasks),
    notes: formData.notes,
    tasks: formData.tasks,
    last_checked: new Date().toISOString().split("T")[0],
    user_id: userId,
  };
}

async function handleSubmit(event) {
  event.preventDefault();

  if (editingSiteId) {
  const siteToUpdate = convertFormDataForSupabase(formData, session.user.id)

  const { data, error } = await supabase
    .from("websites")
    .update(siteToUpdate)
    .eq("id", editingSiteId)
    .select()
    .single();

  if (error) {
    console.error("Error updating website:", error);
    alert("Something went wrong while updating the website.");
    return;
  }

  const updatedSelectedSite = convertSupabaseSite(data);

  setWebsites((currentWebsites) =>
    currentWebsites.map((site) =>
      site.id === editingSiteId ? updatedSelectedSite : site
    )
  );

  setSelectedSite(updatedSelectedSite);
  setEditingSiteId(null);
  setFormData(emptyForm);
  setShowForm(false);
  return;
}

  const siteToSave = convertFormDataForSupabase(formData, session.user.id)

  const { data, error } = await supabase
    .from("websites")
    .insert(siteToSave)
    .select()
    .single();

  if (error) {
    console.error("Error adding website:", error);
    alert("Something went wrong while saving the website.");
    return;
  }

  const newSite = convertSupabaseSite(data);

  setWebsites((currentWebsites) => [newSite, ...currentWebsites]);
  setSelectedSite(newSite);
  setFormData(emptyForm);
  setShowForm(false);
  setActiveStatus("All");
  setSearchTerm("");
}

if (isCheckingSession) {
  return (
    <main className="app">
      <section className="panel">
        <h2>Checking session...</h2>
        <p>Confirming your login status.</p>
      </section>
    </main>
  );
}

if (!session) {
  return <Auth />;
}

if (isLoading) {
  return (
    <main className="app">
      <section className="panel">
        <h2>Loading websites...</h2>
        <p>Connecting to Supabase database.</p>
      </section>
    </main>
  );
}

  return (
    <main className="app">
      <section className="dashboard-header">
        <div>
          <p className="eyebrow">SitePulse Manager</p>
          <h1>Website Operations Dashboard</h1>
          <p className="header-text">
            Track client websites, performance issues, plugin updates, security status,
            and maintenance tasks in one place.
          </p>
        </div>

        <div className="header-actions">
  <button
    className="primary-button"
    onClick={() => {
      setShowForm(!showForm);
      setEditingSiteId(null);
      setFormData(emptyForm);
    }}
  >
    {showForm ? "Close Form" : "Add New Site"}
  </button>

  <button className="secondary-small-button" onClick={handleExportCsv}>
    Export CSV
  </button>

  <button className="secondary-small-button" onClick={handleLogout}>
    Log Out
  </button>
</div>
      </section>

      {showForm && (
        <section className="panel form-panel">
          <div className="panel-header">
            <div>
              <h2>{editingSiteId ? "Edit Website" : "Add Website"}</h2>
<p>
  {editingSiteId
    ? "Update the selected website record."
    : "Create a new site record for the maintenance dashboard."}
</p>
            </div>
          </div>

          <form className="site-form" onSubmit={handleSubmit}>
            <div className="form-grid">
              <label>
                Site Name
                <input
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Example Law Firm"
                  required
                />
              </label>

              <label>
                Website URL
                <input
                  name="url"
                  type="url"
                  value={formData.url}
                  onChange={handleInputChange}
                  placeholder="https://example.com"
                  required
                />
              </label>

              <label>
                Industry
                <select
                  name="industry"
                  value={formData.industry}
                  onChange={handleInputChange}
                >
                  <option>Legal</option>
                  <option>Healthcare</option>
                  <option>Home Services</option>
                  <option>Finance</option>
                  <option>Other</option>
                </select>
              </label>

              <label>
                Platform
                <select
                  name="platform"
                  value={formData.platform}
                  onChange={handleInputChange}
                >
                  <option>WordPress</option>
                  <option>Drupal</option>
                  <option>Webflow</option>
                  <option>Shopify</option>
                  <option>Custom</option>
                </select>
              </label>

              <label>
                Hosting
                <input
                  name="hosting"
                  type="text"
                  value={formData.hosting}
                  onChange={handleInputChange}
                  placeholder="WP Engine"
                  required
                />
              </label>

              <label>
                Status
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                >
                  <option>Healthy</option>
                  <option>Needs Updates</option>
                  <option>Security Flag</option>
                  <option>SEO Issue</option>
                </select>
              </label>

              <label>
                Performance Score
                <input
                  name="performanceScore"
                  type="number"
                  min="0"
                  max="100"
                  value={formData.performanceScore}
                  onChange={handleInputChange}
                />
              </label>

              <label>
                Open Tasks
                <input
                  name="openTasks"
                  type="number"
                  min="0"
                  value={formData.openTasks}
                  onChange={handleInputChange}
                />
              </label>
            </div>

            <label>
              Maintenance Notes
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                placeholder="Add maintenance notes, issues, or next steps."
                rows="4"
              />
            </label>

            <button className="primary-button" type="submit">
  {editingSiteId ? "Update Website" : "Save Website"}
</button>
          </form>
        </section>
      )}

      <section className="stats-grid">
        <div className="stat-card">
          <p>Total Sites</p>
          <h2>{totalSites}</h2>
        </div>

        <div className="stat-card">
          <p>Needs Updates</p>
          <h2>{needsUpdates}</h2>
        </div>

        <div className="stat-card">
          <p>Security Flags</p>
          <h2>{securityFlags}</h2>
        </div>

        <div className="stat-card">
          <p>SEO Issues</p>
          <h2>{seoIssues}</h2>
        </div>
      </section>

      <section className="dashboard-grid">
        <section className="panel">
          <div className="panel-header">
            <div>
              <h2>Client Websites</h2>
              <p>Production sites currently under maintenance.</p>
            </div>

            <input
              type="text"
              placeholder="Search websites..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <div className="filter-row">
            {statusFilters.map((status) => (
              <button
                key={status}
                className={`filter-button ${
                  activeStatus === status ? "active-filter" : ""
                }`}
                onClick={() => setActiveStatus(status)}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="site-list">
            {filteredWebsites.length > 0 ? (
              filteredWebsites.map((site) => (
                <button
                  className={`site-row ${
                    selectedSite?.id === site.id ? "selected-row" : ""
                  }`}
                  key={site.id}
                  onClick={() => setSelectedSite(site)}
                >
                  <div>
                    <h3>{site.name}</h3>
                    <p>
                      {site.platform} / {site.industry} / {site.hosting}
                    </p>
                  </div>

                  <span className={`status ${getStatusClass(site.status)}`}>
                    {site.status}
                  </span>
                </button>
              ))
            ) : (
              <div className="empty-state">
                <h3>No websites found</h3>
                <p>Try searching for another client, platform, status, or industry.</p>
              </div>
            )}
          </div>
        </section>

        <aside className="detail-card">
  {selectedSite ? (
    <>
      <div className="detail-header">
        <div>
          <p className="eyebrow">Selected Site</p>
          <h2>{selectedSite.name}</h2>
          <a href={selectedSite.url} target="_blank">
            {selectedSite.url}
          </a>
        </div>

        <span className={`status ${getStatusClass(selectedSite.status)}`}>
          {selectedSite.status}
        </span>
      </div>

      <div className="detail-stats">
        <div>
          <p>Performance</p>
          <strong>{selectedSite.performanceScore}</strong>
        </div>

        <div>
          <p>Open Tasks</p>
          <strong>{selectedSite.openTasks}</strong>
        </div>

        <div>
          <p>Last Checked</p>
          <strong>{selectedSite.lastChecked}</strong>
        </div>
      </div>

      <div className="task-box">
  <h3>Maintenance Tasks</h3>

  <div className="task-list">
    {(selectedSite.tasks || []).map((task) => (
      <label className="task-item" key={task.id}>
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => handleToggleTask(task.id)}
        />
        <span className={task.completed ? "task-complete" : ""}>
          {task.text}
        </span>
      </label>
    ))}
  </div>
</div>

      <div className="detail-actions">
        <button className="secondary-button" onClick={handleEditSite}>
          Edit Site
        </button>

        <button className="danger-button" onClick={handleDeleteSite}>
          Delete Site
        </button>
      </div>
    </>
  ) : (
    <div className="empty-state">
      <h3>No site selected</h3>
      <p>Add a website to start tracking maintenance details.</p>
    </div>
  )}
</aside>
      </section>
    </main>
  );
}

export default App;