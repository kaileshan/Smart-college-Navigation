
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import Buildings from "./pages/Buildings";
import MainLayout from "./layouts/MainLayout";
import Floors from "./pages/Floors";
import Rooms from "./pages/Rooms";
import Users from "./pages/Users";
import IndoorMap from "./pages/IndoorMap";
import VisitorNavigation from "./pages/VisitorNavigation";
import QRScanner from "./pages/QRScanner";
import QRCodeGenerator from "./pages/QRCodeGenerator";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Admin Dashboard */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/buildings" element={<Buildings />} />
          <Route path="/floors" element={<Floors />} />
          <Route path="/rooms" element={<Rooms />} />
          <Route path="/users" element={<Users />} />
          <Route path="/indoor-map" element={<IndoorMap />} />
          <Route path="/scan" element={<QRScanner />} />
          <Route path="/qr-generator" element={<QRCodeGenerator />} />
        </Route>

        {/* Student / Visitor Page */}
        <Route
          path="/navigate"
          element={<VisitorNavigation />}
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
