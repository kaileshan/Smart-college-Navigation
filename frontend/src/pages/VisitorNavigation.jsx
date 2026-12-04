
import { useEffect, useState } from "react";
import { Search, Navigation, MapPin, Building2 } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import api from "../services/api";
import {
  findShortestPath,
  createNavigationGraph,
  getNavigationNodePoint,
} from "../utils/navigation";

function VisitorNavigation() {
  const [searchParams] = useSearchParams();

  const [buildings, setBuildings] = useState([]);
  const [floors, setFloors] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [mapData, setMapData] = useState(null);

  const [buildingId, setBuildingId] = useState(
    searchParams.get("buildingId") || ""
  );

  const [floorId, setFloorId] = useState(
    searchParams.get("floorId") || ""
  );

  const [locationId, setLocationId] = useState(
    searchParams.get("locationId") || "entrance"
  );

  const [search, setSearch] = useState("");
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadBuildings();
  }, []);

  const loadBuildings = async () => {
    try {
      const { data } = await api.get("/buildings");
      setBuildings(data);

      const requestedId = searchParams.get("buildingId");

      const selected = data.some((b) => b._id === requestedId)
        ? requestedId
        : data[0]?._id || "";

      setBuildingId(selected);
    } catch (error) {
      console.error(error);
      alert("Unable to load college buildings.");
    }
  };

  useEffect(() => {
    if (!buildingId) {
      setFloors([]);
      setFloorId("");
      return;
    }

    const loadFloors = async () => {
      try {
        const { data } = await api.get("/floors");

        const filtered = data.filter(
          (floor) =>
            String(floor.building?._id || floor.building) ===
            String(buildingId)
        );

        setFloors(filtered);

        const requestedId = searchParams.get("floorId");

        const selected = filtered.some(
          (floor) => floor._id === requestedId
        )
          ? requestedId
          : filtered[0]?._id || "";

        setFloorId(selected);
      } catch (error) {
        console.error(error);
        setFloors([]);
        setFloorId("");
      }
    };

    loadFloors();
  }, [buildingId]);

  // Load every room on the selected floor and merge new rooms
  // with the existing saved map without changing old positions.
  useEffect(() => {
    if (!floorId) {
      setRooms([]);
      setMapData(null);
      setSelectedRoom(null);
      return;
    }

    const loadFloor = async () => {
      setLoading(true);

      try {
        const [roomResponse, mapResponse] = await Promise.all([
          api.get("/rooms"),
          api.get(`/maps/floor/${floorId}`),
        ]);

        // Get all database rooms for this floor
        const floorRooms = roomResponse.data.filter(
          (room) =>
            String(room.floor?._id || room.floor) ===
            String(floorId)
        );

        // Read saved room layout
        const savedItems = (mapResponse.data?.rooms || []).map(
          (item) => ({
            ...item,
            room: item.room?._id || item.room,
            width: item.width || 210,
            height: item.height || 120,
          })
        );

        let updatedLayout = [];

        if (savedItems.length > 0) {
          // Existing saved room IDs
          const savedRoomIds = new Set(
            savedItems.map((item) => String(item.room))
          );

          // Find newly added rooms
          const newRooms = floorRooms.filter(
            (room) => !savedRoomIds.has(String(room._id))
          );

          // Find bottom edge of existing layout
          const maxY = savedItems.reduce(
            (max, item) =>
              Math.max(
                max,
                item.y + (item.height || 120)
              ),
            70
          );

          // Add new rooms below the existing layout
          const newItems = newRooms.map((room, index) => ({
            room: room._id,
            x: 30 + (index % 4) * 240,
            y:
              maxY +
              40 +
              Math.floor(index / 4) * 160,
            width: 210,
            height: 120,
          }));

          updatedLayout = [...savedItems, ...newItems];
        } else {
          // Create initial layout if no saved map exists
          updatedLayout = floorRooms.map((room, index) => ({
            room: room._id,
            x: 30 + (index % 4) * 240,
            y: 70 + Math.floor(index / 4) * 160,
            width: 210,
            height: 120,
          }));
        }

        setRooms(floorRooms);

        // Keep saved map dimensions and use the merged room layout
        setMapData({
          ...(mapResponse.data || {}),
          width: mapResponse.data?.width || 1000,
          height: Math.max(
            mapResponse.data?.height || 700,
            ...updatedLayout.map(
              (item) => item.y + (item.height || 120) + 190
            ),
            700
          ),
          rooms: updatedLayout,
        });

        setSelectedRoom(null);

        // If QR location is not on this floor, reset to entrance
        const requestedLocation = searchParams.get("locationId");

        if (
          requestedLocation &&
          requestedLocation !== "entrance" &&
          !floorRooms.some((room) => room._id === requestedLocation)
        ) {
          setLocationId("entrance");
        }
      } catch (error) {
        console.error("Visitor floor loading error:", error);
        setRooms([]);
        setMapData(null);
      } finally {
        setLoading(false);
      }
    };

    loadFloor();
  }, [floorId]);

  const layout = mapData?.rooms || [];

  const mapWidth = mapData?.width || 1000;
  const mapHeight = mapData?.height || 700;

  const corridorY = mapHeight - 150;
  const entranceX = mapWidth / 2;
  const entranceY = mapHeight - 45;

  const currentLocation =
    locationId === "entrance"
      ? null
      : rooms.find((room) => room._id === locationId);

  const currentLocationLabel = currentLocation
    ? `${currentLocation.name} (${currentLocation.number})`
    : "Main Entrance";

  const filteredRooms = rooms.filter((room) =>
    `${room.name} ${room.number}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const graph = createNavigationGraph(
    layout,
    mapWidth,
    mapHeight
  );

  const startNode =
    locationId === "entrance"
      ? "entrance"
      : `room_${locationId}`;

  const route =
    selectedRoom &&
    startNode !== `room_${selectedRoom._id}`
      ? findShortestPath(
          graph,
          startNode,
          `room_${selectedRoom._id}`
        )
      : null;

  const findLayout = (id) =>
    layout.find(
      (item) =>
        String(item.room?._id || item.room) === String(id)
    );

  const startLayout =
    locationId === "entrance"
      ? null
      : findLayout(locationId);

  const targetLayout = selectedRoom
    ? findLayout(selectedRoom._id)
    : null;

  const startX = startLayout
    ? startLayout.x + startLayout.width / 2
    : entranceX;

  const startY = startLayout
    ? startLayout.y + startLayout.height
    : entranceY - 25;

  const targetX = targetLayout
    ? targetLayout.x + targetLayout.width / 2
    : entranceX;

  const targetY = targetLayout
    ? targetLayout.y + targetLayout.height
    : corridorY;

  const routeCoordinates = route
    ? route.path
        .map((node) =>
          getNavigationNodePoint(
            node,
            layout,
            mapWidth,
            mapHeight
          )
        )
        .filter(Boolean)
    : [];

  const routePoints = routeCoordinates
    .map((point) => `${point.x},${point.y}`)
    .join(" ");

  const handleFloorChange = (id) => {
    setFloorId(id);
    setLocationId("entrance");
    setSelectedRoom(null);
    setSearch("");
  };

  const getRouteName = (node) => {
    if (node === "entrance") return "Main Entrance";
    if (node === "corridor") return "Main Corridor";

    const room = rooms.find(
      (item) => `room_${item._id}` === node
    );

    return room
      ? `${room.name} (${room.number})`
      : "Room";
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f1f5f9",
        padding: 20,
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div style={{ maxWidth: 1100, margin: "auto" }}>
        <header
          style={{
            background: "#1d4ed8",
            color: "white",
            padding: 25,
            borderRadius: 14,
            marginBottom: 20,
          }}
        >
          <h1 style={{ margin: 0 }}>
            <Navigation size={25} /> Smart College Navigation
          </h1>
          <p>Find your destination inside the college.</p>
        </header>

        <section style={cardStyle}>
          <h3>
            <Building2 size={19} /> Select Building & Floor
          </h3>

          <label>Building</label>
          <select
            value={buildingId}
            onChange={(e) => {
              setBuildingId(e.target.value);
              setLocationId("entrance");
              setSelectedRoom(null);
            }}
            style={selectStyle}
          >
            {buildings.map((building) => (
              <option key={building._id} value={building._id}>
                {building.name}
              </option>
            ))}
          </select>

          <label>Floor</label>
          <select
            value={floorId}
            onChange={(e) => handleFloorChange(e.target.value)}
            style={selectStyle}
          >
            {floors.map((floor) => (
              <option key={floor._id} value={floor._id}>
                {floor.name}
              </option>
            ))}
          </select>
        </section>

        <section style={cardStyle}>
          <h3>
            <MapPin size={19} /> Your Current Location
          </h3>

          <div
            style={{
              padding: 15,
              background: "#dcfce7",
              color: "#166534",
              borderRadius: 9,
              fontWeight: "bold",
            }}
          >
            <MapPin size={18} /> {currentLocationLabel}
          </div>

          <p style={{ color: "#64748b", fontSize: 13 }}>
            Location is selected using the QR Code you scanned.
          </p>

          <label>Change Starting Location</label>
          <select
            value={locationId}
            onChange={(e) => {
              setLocationId(e.target.value);
              setSelectedRoom(null);
            }}
            style={selectStyle}
          >
            <option value="entrance">Main Entrance</option>

            {rooms.map((room) => (
              <option key={room._id} value={room._id}>
                {room.name} - {room.number}
              </option>
            ))}
          </select>
        </section>

        <section style={cardStyle}>
          <h3>Search Your Destination</h3>

          <div style={{ position: "relative" }}>
            <Search
              size={20}
              style={{
                position: "absolute",
                left: 12,
                top: 13,
                color: "#64748b",
              }}
            />

            <input
              type="text"
              placeholder="Search room name or number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ ...selectStyle, paddingLeft: 40 }}
            />
          </div>

          {search && (
            <div>
              {filteredRooms.map((room) => (
                <button
                  key={room._id}
                  onClick={() => {
                    setSelectedRoom(room);
                    setSearch(`${room.name} (${room.number})`);
                  }}
                  style={searchButtonStyle}
                >
                  <MapPin size={16} /> {room.name} — {room.number}
                </button>
              ))}

              {filteredRooms.length === 0 && (
                <p>No matching rooms found.</p>
              )}
            </div>
          )}
        </section>

        <section style={cardStyle}>
          <h3>College Floor Map</h3>

          {loading ? (
            <p>Loading map...</p>
          ) : rooms.length === 0 ? (
            <p>No rooms available on this floor.</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <svg
                viewBox={`0 0 ${mapWidth} ${mapHeight}`}
                width="100%"
                style={{
                  minWidth: 550,
                  background: "#f8fafc",
                  border: "2px solid #cbd5e1",
                  borderRadius: 10,
                }}
              >
                {layout.map((item) => {
                  const room = rooms.find(
                    (r) =>
                      String(r._id) ===
                      String(item.room?._id || item.room)
                  );

                  if (!room) return null;

                  const active = selectedRoom?._id === room._id;
                  const isCurrent = locationId === room._id;

                  const width = item.width || 210;
                  const height = item.height || 120;

                  return (
                    <g key={room._id}>
                      <rect
                        x={item.x}
                        y={item.y}
                        width={width}
                        height={height}
                        rx="8"
                        fill={
                          active
                            ? "#bfdbfe"
                            : isCurrent
                              ? "#bbf7d0"
                              : "white"
                        }
                        stroke={
                          active
                            ? "#2563eb"
                            : isCurrent
                              ? "#16a34a"
                              : "#94a3b8"
                        }
                        strokeWidth={active || isCurrent ? 5 : 2}
                      />

                      <text
                        x={item.x + width / 2}
                        y={item.y + height / 2 - 5}
                        textAnchor="middle"
                        fontSize="18"
                        fontWeight="bold"
                        fill="#1e293b"
                      >
                        {room.name.length > 18
                          ? room.name.substring(0, 16) + "..."
                          : room.name}
                      </text>

                      <text
                        x={item.x + width / 2}
                        y={item.y + height / 2 + 20}
                        textAnchor="middle"
                        fontSize="15"
                        fill="#475569"
                      >
                        {room.number}
                      </text>
                    </g>
                  );
                })}

                <rect
                  x="30"
                  y={corridorY}
                  width={mapWidth - 60}
                  height="60"
                  rx="8"
                  fill="#cbd5e1"
                  stroke="#64748b"
                  strokeWidth="2"
                />

                <text
                  x={mapWidth / 2}
                  y={corridorY + 37}
                  textAnchor="middle"
                  fontSize="20"
                  fontWeight="bold"
                  fill="#334155"
                >
                  MAIN CORRIDOR
                </text>

                {selectedRoom && route && routeCoordinates.length > 1 && (
                  <>
                    <polyline
                      points={routePoints}
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="8"
                      strokeDasharray="14 9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    <circle
                      cx={targetX}
                      cy={targetY}
                      r="13"
                      fill="#2563eb"
                      stroke="white"
                      strokeWidth="4"
                    />
                  </>
                )}

                <circle
                  cx={startX}
                  cy={startY}
                  r="13"
                  fill="#16a34a"
                  stroke="white"
                  strokeWidth="4"
                />

                <circle
                  cx={entranceX}
                  cy={entranceY - 25}
                  r="8"
                  fill="#64748b"
                />

                <text
                  x={entranceX}
                  y={entranceY + 5}
                  textAnchor="middle"
                  fontSize="18"
                  fontWeight="bold"
                  fill="#166534"
                >
                  MAIN ENTRANCE
                </text>
              </svg>
            </div>
          )}

          {selectedRoom && (
            <div
              style={{
                background: "#eff6ff",
                padding: 18,
                borderRadius: 10,
                marginTop: 20,
              }}
            >
              <h3>
                <Navigation size={19} /> Navigation Details
              </h3>

              <p>
                From: <strong>{currentLocationLabel}</strong>
              </p>

              <p>
                Destination:{" "}
                <strong>
                  {selectedRoom.name} ({selectedRoom.number})
                </strong>
              </p>

              {route ? (
                <div style={{ color: "#1d4ed8" }}>
                  <p>
                    <strong>Distance:</strong>{" "}
                    {route.distance.toFixed(0)} map units
                  </p>

                  <p>
                    <strong>Route:</strong>{" "}
                    {route.path.map(getRouteName).join(" → ")}
                  </p>

                  <p>
                    <strong>Status:</strong> Route calculated successfully.
                  </p>
                </div>
              ) : (
                <p style={{ color: "#b45309" }}>
                  Select a different destination to view a route.
                </p>
              )}
            </div>
          )}
        </section>

        <p style={{ textAlign: "center", color: "#64748b" }}>
          Smart College Indoor Navigation System
        </p>
      </div>
    </div>
  );
}

const cardStyle = {
  background: "white",
  padding: 20,
  borderRadius: 14,
  marginBottom: 20,
};

const selectStyle = {
  display: "block",
  width: "100%",
  padding: 12,
  marginTop: 8,
  marginBottom: 18,
  border: "1px solid #cbd5e1",
  borderRadius: 8,
  fontSize: 15,
  background: "white",
};

const searchButtonStyle = {
  display: "block",
  width: "100%",
  padding: 12,
  textAlign: "left",
  background: "#eff6ff",
  border: "1px solid #bfdbfe",
  borderRadius: 8,
  marginBottom: 6,
  cursor: "pointer",
};

export default VisitorNavigation;
