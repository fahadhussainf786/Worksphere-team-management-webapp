// Keep the API URL on the server so the browser does not need CORS configuration.
const apiUrl = process.env.WORKSPHERE_API_URL ?? "http://127.0.0.1:8000/api/v1";

// Ask Next.js to request fresh dashboard data while the API is evolving.
export const instant = false;

// Describe the small dashboard response returned by Laravel.
type BoardTask = { title: string; tag: string; tone: string };
type BoardColumn = { name: string; color: string; tasks: BoardTask[] };
type DashboardData = {
  title: string;
  stats: { label: string; value: number }[];
  next_step: string;
  board: BoardColumn[];
};

// Load the dashboard from Laravel before the page is rendered.
async function getDashboard(): Promise<{ connected: boolean; dashboard?: DashboardData }> {
  try {
    // Use the database-free endpoint until the MySQL phase begins.
    const response = await fetch(`${apiUrl}/dashboard`, { cache: "no-store" });

    // Show the offline state for a failed API response.
    if (!response.ok) return { connected: false };

    // Parse Laravel's JSON response into the page's simple data shape.
    const dashboard = (await response.json()) as DashboardData;

    // Confirm the payload contains the workspace title we need.
    return { connected: dashboard.title.length > 0, dashboard };
  } catch {
    // Keep the failure state useful if the backend is not running.
    return { connected: false };
  }
}

// Render a useful connection state instead of an empty error page.
function OfflineState() {
  return (
    <main className="offline-screen">
      <section className="offline-panel">
        <div className="brand-mark">W</div>
        <p className="brand-name">WorkSphere</p>
        <h1>Your workspace is offline.</h1>
        <p>Start the Laravel API to load the board and your team pulse.</p>
        <code>{apiUrl}/dashboard</code>
      </section>
    </main>
  );
}

// Keep lane colors in one place so the board stays visually consistent.
function laneClass(color: string) {
  if (color === "blue") return "lane-blue";
  if (color === "coral") return "lane-coral";
  return "lane-violet";
}

// Keep task markers distinct without adding decorative icons.
function taskClass(tone: string) {
  if (tone === "sky") return "task-mint";
  if (tone === "peach") return "task-coral";
  return "task-violet";
}

// Render the WorkSphere studio desk.
export default async function Home() {
  // Load the backend data before drawing the main interface.
  const result = await getDashboard();

  // Stop early with a clear repair action when the API is unavailable.
  if (!result.connected || !result.dashboard) return <OfflineState />;

  // Render a board-first workspace with a calm supporting activity panel.
  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="brand-lockup">
            <span className="brand-mark">W</span>
            <span className="brand-name">WorkSphere</span>
          </div>
          <button className="icon-button" aria-label="Open workspace menu">•••</button>
        </div>

        <div className="workspace-switcher">
          <span className="workspace-avatar">M</span>
          <span>
            <small>Workspace</small>
            <strong>My workspace</strong>
          </span>
          <span className="chevron">⌄</span>
        </div>

        <nav className="sidebar-nav" aria-label="Workspace navigation">
          <a className="nav-item active" href="#board"><span>▦</span> Board</a>
          <a className="nav-item" href="#today"><span>◷</span> Today</a>
          <a className="nav-item" href="#people"><span>○</span> People</a>
        </nav>

        <div className="sidebar-bottom">
          <p>Make progress visible.</p>
          <button className="profile-button"><span className="profile-avatar">ME</span><span>My profile</span><span>⌄</span></button>
        </div>
      </aside>

      <section className="workspace">
        <header className="workspace-header">
          <div>
            <p className="eyebrow">Tuesday, 19 November</p>
            <h1>Make progress visible.</h1>
            <p className="header-copy">{result.dashboard.title} keeps the next useful action close.</p>
          </div>
          <div className="header-actions">
            <span className="connection"><i /> Connected</span>
            <button className="primary-button">+ New task</button>
          </div>
        </header>

        <div className="workspace-grid">
          <section id="board" className="board-area">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Your board</p>
                <h2>Work in motion</h2>
              </div>
              <button className="quiet-button">Board settings</button>
            </div>

            <div className="stats-row">
              {result.dashboard.stats.map((stat) => (
                <div className="stat-line" key={stat.label}>
                  <span>{stat.label}</span>
                  <strong>{stat.value}</strong>
                </div>
              ))}
            </div>

            <div className="board-grid">
              {result.dashboard.board.map((column) => (
                <section className="board-column" key={column.name}>
                  <div className="column-heading">
                    <div><i className={laneClass(column.color)} /><h3>{column.name}</h3></div>
                    <span>{column.tasks.length}</span>
                  </div>
                  <div className="task-stack">
                    {column.tasks.map((task) => (
                      <article className="task-card" key={task.title}>
                        <div className="task-topline"><i className={taskClass(task.tone)} /><span>{task.tag}</span></div>
                        <h4>{task.title}</h4>
                        <div className="task-footer"><span>Assigned to me</span><b>ME</b></div>
                      </article>
                    ))}
                    <button className="add-card">+ Add a card</button>
                  </div>
                </section>
              ))}
            </div>
          </section>

          <aside id="today" className="today-panel">
            <div className="today-heading"><div><p className="eyebrow">Right now</p><h2>Today</h2></div><span className="today-spark">✦</span></div>
            <div className="today-callout"><span className="callout-line" /><p>{result.dashboard.next_step}</p></div>
            <div className="pulse-block" id="people">
              <p className="eyebrow">Team pulse</p>
              <div className="pulse-row"><span className="pulse-avatar mint">A</span><span><strong>Alex</strong><small>Shaping the first project</small></span><i className="pulse-dot" /></div>
              <div className="pulse-row"><span className="pulse-avatar violet">J</span><span><strong>Jamie</strong><small>Ready when you are</small></span><i className="pulse-dot idle" /></div>
            </div>
            <div className="today-footer"><span>Board health</span><strong>Just getting started</strong><div className="health-bar"><i /></div></div>
          </aside>
        </div>
      </section>
    </main>
  );
}
