
import { useEffect, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Download, QrCode } from "lucide-react";
import api from "../services/api";

function QRCodeGenerator() {
  const [buildings, setBuildings] = useState([]);
  const [floors, setFloors] = useState([]);
  const [rooms, setRooms] = useState([]);

  const [buildingId, setBuildingId] = useState("");
  const [floorId, setFloorId] = useState("");
  const [locationId, setLocationId] = useState("entrance");

  useEffect(() => {
    loadBuildings();
  }, []);

  const loadBuildings = async () => {
    try {
      const { data } = await api.get("/buildings");
      setBuildings(data);

      if (data.length) {
        setBuildingId(data[0]._id);
      }
    } catch {
      alert("Unable to load buildings.");
    }
  };

  useEffect(() => {
    if (!buildingId) return;

    const loadFloors = async () => {
      try {
        const { data } = await api.get("/floors");

        const filtered = data.filter(
          (f) => f.building?._id === buildingId
        );

        setFloors(filtered);
        setFloorId(filtered[0]?._id || "");
      } catch {
        setFloors([]);
        setFloorId("");
      }
    };

    loadFloors();
  }, [buildingId]);

  useEffect(() => {
    if (!floorId) {
      setRooms([]);
      return;
    }

    const loadRooms = async () => {
      try {
        const { data } = await api.get("/rooms");

        setRooms(
          data.filter((r) => r.floor?._id === floorId)
        );
      } catch {
        setRooms([]);
      }
    };

    loadRooms();
    setLocationId("entrance");
  }, [floorId]);

  const qrUrl = buildingId && floorId
    ? `${window.location.origin}/navigate?buildingId=${buildingId}&floorId=${floorId}&locationId=${locationId}`
    : "";

  const downloadQR = () => {
    const canvas = document.getElementById("college-location-qr");

    if (!canvas) return;

    const link = document.createElement("a");
    link.download = `college-qr-${locationId}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const selectedRoom = rooms.find(
    (room) => room._id === locationId
  );

  return (
    <div style={{ padding: 25, maxWidth: 800, margin: "auto" }}>
      <h1>
        <QrCode size={25} /> Location QR Generator
      </h1>

      <p>
        Generate a separate QR Code for each college location.
      </p>

      <label>Building</label>
      <select
        value={buildingId}
        onChange={(e) => setBuildingId(e.target.value)}
        style={selectStyle}
      >
        {buildings.map((b) => (
          <option key={b._id} value={b._id}>
            {b.name}
          </option>
        ))}
      </select>

      <label>Floor</label>
      <select
        value={floorId}
        onChange={(e) => setFloorId(e.target.value)}
        style={selectStyle}
      >
        {floors.map((f) => (
          <option key={f._id} value={f._id}>
            {f.name}
          </option>
        ))}
      </select>

      <label>QR Code Location</label>
      <select
        value={locationId}
        onChange={(e) => setLocationId(e.target.value)}
        style={selectStyle}
      >
        <option value="entrance">Main Entrance</option>

        {rooms.map((room) => (
          <option key={room._id} value={room._id}>
            {room.name} - {room.number}
          </option>
        ))}
      </select>

      {qrUrl && (
        <div
          style={{
            marginTop: 25,
            padding: 25,
            background: "white",
            border: "1px solid #e2e8f0",
            borderRadius: 12,
            textAlign: "center",
          }}
        >
          <h2>
            {selectedRoom
              ? selectedRoom.name
              : "Main Entrance"}
          </h2>

          <QRCodeCanvas
            id="college-location-qr"
            value={qrUrl}
            size={240}
            level="H"
            includeMargin
          />

          <p
            style={{
              fontSize: 12,
              color: "#64748b",
              wordBreak: "break-all",
              marginTop: 15,
            }}
          >
            {qrUrl}
          </p>

          <button
            onClick={downloadQR}
            style={buttonStyle}
          >
            <Download size={17} /> Download QR Code
          </button>
        </div>
      )}
    </div>
  );
}

const selectStyle = {
  display: "block",
  width: "100%",
  padding: 12,
  margin: "8px 0 18px",
  border: "1px solid #cbd5e1",
  borderRadius: 8,
};

const buttonStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
  marginTop: 15,
  padding: "12px 20px",
  background: "#2563eb",
  color: "white",
  border: 0,
  borderRadius: 8,
  cursor: "pointer",
};

export default QRCodeGenerator;
