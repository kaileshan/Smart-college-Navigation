
import {
  LayoutDashboard,
  Building2,
  Layers,
  MapPin,
  Users,
  Settings,
  Bell,
  Navigation,
  QrCode,
} from "lucide-react";

import { NavLink, Outlet, useLocation } from "react-router-dom";

function MainLayout() {
  const menuItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Buildings", path: "/buildings", icon: Building2 },
    { name: "Floors", path: "/floors", icon: Layers },
    { name: "Rooms", path: "/rooms", icon: MapPin },
    { name: "Indoor Navigation", path: "/indoor-map", icon: Navigation },
    { name: "QR Code Generator", path: "/qr-generator", icon: QrCode },
    { name: "Users", path: "/users", icon: Users },
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  const location = useLocation();

  const currentPage =
    menuItems.find((item) => item.path === location.pathname)?.name ||
    "Dashboard";

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <Navigation size={28} />
          <h2>SmartNav</h2>
        </div>

        <p className="menu-label">MAIN MENU</p>

        <nav>
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                to={item.path}
                key={item.name}
                end={item.path === "/"}
                className={({ isActive }) =>
                  `menu-item ${isActive ? "active" : ""}`
                }
              >
                <Icon size={20} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <p>Smart College Navigation</p>
          <small>Admin Panel v1.0</small>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Header */}
        <header className="topbar">
          <div className="welcome">
            <h2>{currentPage}</h2>
            <p>Welcome back, Admin!</p>
          </div>

          <div className="header-actions">
            <button className="icon-button">
              <Bell size={20} />
            </button>

            <div className="admin-profile">
              <div className="avatar">A</div>
              <span>Administrator</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default MainLayout;
