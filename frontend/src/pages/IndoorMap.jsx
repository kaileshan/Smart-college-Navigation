
import { useEffect, useState } from "react";
import { Building2, Save, Navigation, Move } from "lucide-react";
import api from "../services/api";
import {
  findShortestPath,
  createNavigationGraph,
} from "../utils/navigation";

function IndoorMap() {
  const [buildings, setBuildings] = useState([]);
  const [floors, setFloors] = useState([]);
  const [rooms, setRooms] = useState([]);

  const [buildingId, setBuildingId] = useState(
    () => localStorage.getItem("indoorMapBuildingId") || ""
  );

  const [floorId, setFloorId] = useState(
    () => localStorage.getItem("indoorMapFloorId") || ""
  );

  const [selectedRoom, setSelectedRoom] = useState(null);
  const [savedMap, setSavedMap] = useState(null);
  const [layoutItems, setLayoutItems] = useState([]);
  const [dragging, setDragging] = useState(null);
  const [loading, setLoading] = useState(false);

  const makeLayout = (list) =>
    list.map((room, index) => ({
      room: room._id,
      x: 30 + (index % 4) * 240,
      y: 70 + Math.floor(index / 4) * 160,
      width: 210,
      height: 120,
    }));

  useEffect(() => {
    loadBuildings();
  }, []);

  const loadBuildings = async () => {
    try {
      const { data } = await api.get("/buildings");

      setBuildings(data);

      const stored = localStorage.getItem("indoorMapBuildingId");

      const next = data.some((b) => b._id === stored)
        ? stored
        : data[0]?._id || "";

      setBuildingId(next);

      if (next) {
        localStorage.setItem("indoorMapBuildingId", next);
      } else {
        localStorage.removeItem("indoorMapBuildingId");
        localStorage.removeItem("indoorMapFloorId");
      }
    } catch (error) {
      console.error(error);
      alert("Unable to load buildings.");
    }
  };

  useEffect(() => {
    if (buildingId) {
      loadFloors();
    } else {
      setFloors([]);
      setFloorId("");
    }
  }, [buildingId]);

  const loadFloors = async () => {
    try {
      const { data } = await api.get("/floors");

      const list = data.filter(
        (f) =>
          String(f.building?._id || f.building) ===
          String(buildingId)
      );

      setFloors(list);

      const stored = localStorage.getItem("indoorMapFloorId");

      const next = list.some((f) => f._id === stored)
        ? stored
        : list[0]?._id || "";

      setFloorId(next);

      if (next) {
        localStorage.setItem("indoorMapFloorId", next);
      } else {
        localStorage.removeItem("indoorMapFloorId");
      }
    } catch (error) {
      console.error(error);
      alert("Unable to load floors.");
    }
  };

  useEffect(() => {
    if (floorId) {
      loadFloorData();
    } else {
      setRooms([]);
      setSavedMap(null);
      setLayoutItems([]);
      setSelectedRoom(null);
    }
  }, [floorId]);

  // UPDATED: Existing layout preserve + new rooms automatically add
  const loadFloorData = async () => {
    setLoading(true);

    try {
      const [roomResponse, mapResponse] = await Promise.all([
        api.get("/rooms"),
        api.get(`/maps/floor/${floorId}`),
      ]);

      // Get all rooms belonging to the selected floor
      const list = roomResponse.data.filter(
        (room) =>
          String(room.floor?._id || room.floor) ===
          String(floorId)
      );

      setRooms(list);

      // Get previously saved room positions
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
        // Identify rooms already present in saved map
        const savedRoomIds = new Set(
          savedItems.map((item) => String(item.room))
        );

        // Find newly added rooms
        const newRooms = list.filter(
          (room) => !savedRoomIds.has(String(room._id))
        );

        // Preserve old positions and place new rooms below them
        const maxY = savedItems.reduce(
          (max, item) =>
            Math.max(
              max,
              item.y + (item.height || 120)
            ),
          70
        );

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
        // First-time map creation
        updatedLayout = makeLayout(list);
      }

      setSavedMap(mapResponse.data);
      setLayoutItems(updatedLayout);
      setSelectedRoom(null);

    } catch (error) {
      console.error("Floor map loading error:", error);

      setRooms([]);
      setSavedMap(null);
      setLayoutItems([]);

      alert("Unable to load floor map. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const roomLayout = layoutItems.length
    ? layoutItems
    : makeLayout(rooms);

  const mapWidth = savedMap?.width || 1000;

  const maxBottom = roomLayout.reduce(
    (max, item) =>
      Math.max(max, item.y + (item.height || 120)),
    500
  );

  const mapHeight = Math.max(700, maxBottom + 190);

  const corridorY = mapHeight - 150;
  const entranceX = mapWidth / 2;
  const entranceY = mapHeight - 45;

  const saveMap = async () => {
    if (!buildingId || !floorId || !rooms.length) {
      alert("Please select a floor containing rooms.");
      return;
    }

    try {
      const { data } = await api.post("/maps", {
        building: buildingId,
        floor: floorId,
        width: mapWidth,
        height: mapHeight,
        rooms: roomLayout,
      });

      setSavedMap(data.map);

      alert("Floor map saved successfully!");
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Unable to save map."
      );
    }
  };

  const svgPoint = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();

    return {
      x: ((event.clientX - rect.left) / rect.width) * mapWidth,
      y: ((event.clientY - rect.top) / rect.height) * mapHeight,
    };
  };

  const startDrag = (event, item, room) => {
    event.preventDefault();
    event.stopPropagation();

    const point = svgPoint(event);

    setSelectedRoom(room);

    setDragging({
      id: String(item.room?._id || item.room),
      offsetX: point.x - item.x,
      offsetY: point.y - item.y,
    });

    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const moveRoom = (event) => {
    if (!dragging) return;

    const point = svgPoint(event);

    setLayoutItems((current) =>
      current.map((item) => {
        if (
          String(item.room?._id || item.room) !== dragging.id
        ) {
          return item;
        }

        const w = item.width || 210;
        const h = item.height || 120;

        return {
          ...item,
          x: Math.max(
            0,
            Math.min(
              mapWidth - w,
              point.x - dragging.offsetX
            )
          ),
          y: Math.max(
            60,
            Math.min(
              corridorY - h - 15,
              point.y - dragging.offsetY
            )
          ),
        };
      })
    );
  };

  const currentBuilding = buildings.find(
    (b) => b._id === buildingId
  );

  const currentFloor = floors.find(
    (f) => f._id === floorId
  );

  const graph = createNavigationGraph(roomLayout);

  const route = selectedRoom
    ? findShortestPath(
        graph,
        "entrance",
        `room_${selectedRoom._id}`
      )
    : null;

  const distance = Math.round(route?.distance ?? 0);
  const seconds = Math.ceil(distance / 1.2);

  const selectedLayout = selectedRoom
    ? roomLayout.find(
        (item) =>
          String(item.room?._id || item.room) ===
          String(selectedRoom._id)
      )
    : null;

  const targetX = selectedLayout
    ? selectedLayout.x + selectedLayout.width / 2
    : entranceX;

  const targetY = selectedLayout
    ? selectedLayout.y + selectedLayout.height
    : corridorY;

  const routePoints =
    selectedRoom && route
      ? `${entranceX},${entranceY - 25} ${entranceX},${corridorY + 30} ${targetX},${corridorY + 30} ${targetX},${targetY}`
      : "";

  return (
    <div className="buildings-page">
      <div className="buildings-heading">
        <div>
          <h1>Indoor Navigation</h1>
          <p>
            Explore your college building and floor layout.
          </p>
        </div>
      </div>

      <div className="building-form-card">
        <h2>
          <Building2 size={20} /> Select College Location
        </h2>

        <div className="form-grid">
          <div className="form-group">
            <label>Select Building</label>

            <select
              value={buildingId}
              onChange={(e) => {
                const id = e.target.value;

                setBuildingId(id);

                localStorage.setItem(
                  "indoorMapBuildingId",
                  id
                );

                setFloorId("");

                localStorage.removeItem("indoorMapFloorId");
              }}
            >
              {buildings.map((b) => (
                <option key={b._id} value={b._id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Select Floor</label>

            <select
              value={floorId}
              onChange={(e) => {
                const id = e.target.value;

                setFloorId(id);

                if (id) {
                  localStorage.setItem(
                    "indoorMapFloorId",
                    id
                  );
                } else {
                  localStorage.removeItem("indoorMapFloorId");
                }
              }}
            >
              {floors.map((f) => (
                <option key={f._id} value={f._id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="building-list-card">
        <div className="building-list-heading">
          <div>
            <h2>College Floor Map</h2>

            <p>
              {currentBuilding?.name || "No building"} ·{" "}
              {currentFloor?.name || "No floor selected"}
            </p>
          </div>

          <button
            className="primary-button"
            onClick={saveMap}
            disabled={!rooms.length || loading}
          >
            <Save size={18} /> Save Map
          </button>
        </div>

        {loading ? (
          <p className="empty-message">
            Loading floor map...
          </p>
        ) : rooms.length ? (
          <>
            <p
              style={{
                color: "#64748b",
                marginBottom: 12,
              }}
            >
              <Move
                size={15}
                style={{ verticalAlign: "middle" }}
              />{" "}
              Drag rooms to rearrange them, then click Save Map.
            </p>

            <div
              style={{
                background: "#eef3f9",
                borderRadius: 14,
                padding: 20,
                overflowX: "auto",
              }}
            >
              <div
                style={{
                  minWidth: 650,
                  background: "#fff",
                  borderRadius: 12,
                  overflow: "hidden",
                  border: "5px solid #64748b",
                  boxShadow:
                    "0 8px 25px rgba(15,23,42,0.10)",
                }}
              >
                <svg
                  viewBox={`0 0 ${mapWidth} ${mapHeight}`}
                  width="100%"
                  style={{
                    display: "block",
                    background: "#f8fafc",
                    touchAction: "none",
                    cursor: dragging ? "grabbing" : "default",
                  }}
                  role="img"
                  aria-label="College indoor floor map"
                  onPointerMove={moveRoom}
                  onPointerUp={() => setDragging(null)}
                  onPointerCancel={() => setDragging(null)}
                >
                  <defs>
                    <pattern
                      id="floorGrid"
                      width="25"
                      height="25"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M 25 0 L 0 0 0 25"
                        fill="none"
                        stroke="#e2e8f0"
                        strokeWidth="1"
                      />
                    </pattern>
                  </defs>

                  <rect
                    x="0"
                    y="0"
                    width={mapWidth}
                    height={mapHeight}
                    fill="url(#floorGrid)"
                  />

                  <rect
                    x="30"
                    y="15"
                    width={mapWidth - 60}
                    height="40"
                    rx="8"
                    fill="#dbeafe"
                  />

                  <text
                    x={mapWidth / 2}
                    y="41"
                    textAnchor="middle"
                    fontSize="21"
                    fontWeight="bold"
                    fill="#1e40af"
                  >
                    {currentBuilding?.name || "COLLEGE BUILDING"} ·{" "}
                    {currentFloor?.name || ""}
                  </text>

                  {roomLayout.map((item) => {
                    const room = rooms.find(
                      (r) =>
                        String(r._id) ===
                        String(item.room?._id || item.room)
                    );

                    if (!room) return null;

                    const active =
                      selectedRoom?._id === room._id;

                    const w = item.width || 210;
                    const h = item.height || 120;

                    return (
                      <g
                        key={room._id}
                        onPointerDown={(e) =>
                          startDrag(e, item, room)
                        }
                        onClick={() => setSelectedRoom(room)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (
                            e.key === "Enter" ||
                            e.key === " "
                          ) {
                            setSelectedRoom(room);
                          }
                        }}
                        style={{
                          cursor: dragging
                            ? "grabbing"
                            : "grab",
                        }}
                      >
                        <rect
                          x={item.x}
                          y={item.y}
                          width={w}
                          height={h}
                          rx="9"
                          fill={active ? "#dbeafe" : "#fff"}
                          stroke={
                            active ? "#2563eb" : "#94a3b8"
                          }
                          strokeWidth={active ? 5 : 2}
                        />

                        <text
                          x={item.x + w / 2}
                          y={item.y + h / 2 - 5}
                          textAnchor="middle"
                          fontSize="18"
                          fontWeight="bold"
                          fill="#1e293b"
                          pointerEvents="none"
                        >
                          {room.name.length > 18
                            ? room.name.substring(0, 16) + "..."
                            : room.name}
                        </text>

                        <text
                          x={item.x + w / 2}
                          y={item.y + h / 2 + 22}
                          textAnchor="middle"
                          fontSize="15"
                          fill="#475569"
                          pointerEvents="none"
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
                    fontSize="21"
                    fontWeight="bold"
                    fill="#334155"
                  >
                    MAIN CORRIDOR
                  </text>

                  {selectedRoom && route && (
                    <>
                      <polyline
                        points={routePoints}
                        fill="none"
                        stroke="#2563eb"
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray="14 9"
                        pointerEvents="none"
                      />

                      <circle
                        cx={targetX}
                        cy={targetY}
                        r="12"
                        fill="#2563eb"
                        stroke="#fff"
                        strokeWidth="4"
                        pointerEvents="none"
                      />
                    </>
                  )}

                  <circle
                    cx={entranceX}
                    cy={entranceY - 25}
                    r="13"
                    fill="#16a34a"
                    stroke="#fff"
                    strokeWidth="4"
                  />

                  <text
                    x={entranceX}
                    y={entranceY + 5}
                    textAnchor="middle"
                    fontSize="18"
                    fontWeight="bold"
                    fill="#166534"
                  >
                    MAIN ENTRANCE / EXIT
                  </text>
                </svg>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                gap: 20,
                flexWrap: "wrap",
                marginTop: 15,
                color: "#475569",
                fontSize: 14,
              }}
            >
              <span>⬜ Available Room</span>
              <span>🟦 Selected Room</span>
              <span>🟩 Entrance</span>
              <span>🔵 Route</span>
            </div>

            {selectedRoom && (
              <div
                style={{
                  marginTop: 20,
                  padding: 20,
                  background: "#eff6ff",
                  borderRadius: 12,
                  border: "1px solid #bfdbfe",
                }}
              >
                <h3>
                  <Navigation
                    size={19}
                    style={{ verticalAlign: "middle" }}
                  />{" "}
                  Navigation Route
                </h3>

                <p style={{ marginTop: 12 }}>
                  Destination: <strong>{selectedRoom.name}</strong>
                </p>

                <p>
                  Room Number: <strong>{selectedRoom.number}</strong>
                </p>

                <div
                  style={{
                    display: "flex",
                    gap: 20,
                    flexWrap: "wrap",
                    marginTop: 15,
                    color: "#1d4ed8",
                  }}
                >
                  <div>
                    <strong>Distance</strong>
                    <p>{distance} meters (demo)</p>
                  </div>

                  <div>
                    <strong>Walking Time</strong>
                    <p>
                      {Math.floor(seconds / 60)} min{" "}
                      {seconds % 60} sec (demo)
                    </p>
                  </div>
                </div>

                <p
                  style={{
                    marginTop: 15,
                    color: "#475569",
                  }}
                >
                  Demo route visualization. Actual walking
                  directions require an accurate floor plan and
                  mapped pathways.
                </p>
              </div>
            )}
          </>
        ) : (
          <p className="empty-message">
            No rooms available on this floor. Add rooms first.
          </p>
        )}
      </div>
    </div>
  );
}

export default IndoorMap;
