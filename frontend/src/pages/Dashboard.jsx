
import { useState, useEffect } from "react";
import api from "../services/api";
import {
  Building2,
  Layers,
  MapPin,
  Users,
  ArrowUpRight,
  Navigation
} from "lucide-react";

function Dashboard() {
  const [stats, setStats] = useState([
    { title: "Total Buildings", count: 0, icon: Building2 },
    { title: "Total Floors", count: 0, icon: Layers },
    { title: "Total Rooms", count: 0, icon: MapPin },
    { title: "Total Users", count: 0, icon: Users },
  ]);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const [buildings, floors, rooms, users] = await Promise.all([
        api.get("/buildings"),
        api.get("/floors"),
        api.get("/rooms"),
        api.get("/users"),
      ]);

      setStats([
        { title: "Total Buildings", count: buildings.data.length, icon: Building2 },
        { title: "Total Floors", count: floors.data.length, icon: Layers },
        { title: "Total Rooms", count: rooms.data.length, icon: MapPin },
        { title: "Total Users", count: users.data.length, icon: Users },
      ]);
    } catch (error) {
      console.error("Dashboard data loading failed:", error);
    }
  };

  return (
    <section className="dashboard-body">

      <div className="page-heading">
        <div>
          <h1>Overview</h1>
          <p>Manage your college navigation system.</p>
        </div>

        <button className="primary-button">
          + Add Building
        </button>
      </div>

      <div className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="stat-card" key={stat.title}>
              <div className="stat-top">
                <div className="stat-icon">
                  <Icon size={23} />
                </div>
                <ArrowUpRight size={19} />
              </div>

              <h2>{stat.count}</h2>
              <p>{stat.title}</p>
            </div>
          );
        })}
      </div>

      <div className="section-heading">
        <h2>Quick Actions</h2>
        <p>Access important features quickly.</p>
      </div>

      <div className="quick-actions">

        <div className="action-card">
          <Building2 size={28} />
          <h3>Manage Buildings</h3>
          <p>Add and manage college buildings.</p>
        </div>

        <div className="action-card">
          <Layers size={28} />
          <h3>Manage Floors</h3>
          <p>Add floors to each building.</p>
        </div>

        <div className="action-card">
          <MapPin size={28} />
          <h3>Manage Rooms</h3>
          <p>Add classrooms, labs and offices.</p>
        </div>

      </div>

      <div className="preview-card">
        <div>
          <h2>College Navigation</h2>
          <p>Explore buildings and find your destination.</p>

          <button className="secondary-button">
            Open Navigation <ArrowUpRight size={17} />
          </button>
        </div>

        <Navigation size={75} />
      </div>

    </section>
  );
}

export default Dashboard;
