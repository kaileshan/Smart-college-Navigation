
import { useState, useEffect } from "react";
import {
  Plus,
  Trash2,
  Search,
  Building2,
  DoorOpen,
} from "lucide-react";
import api from "../services/api";

function Rooms() {
  const [buildings, setBuildings] = useState([]);
  const [floors, setFloors] = useState([]);
  const [rooms, setRooms] = useState([]);

  const [buildingId, setBuildingId] = useState("");
  const [floorId, setFloorId] = useState("");
  const [roomName, setRoomName] = useState("");
  const [roomNumber, setRoomNumber] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Fetch Buildings, Floors and Rooms
  const fetchData = async () => {
    try {
      const [buildingResponse, floorResponse, roomResponse] =
        await Promise.all([
          api.get("/buildings"),
          api.get("/floors"),
          api.get("/rooms"),
        ]);

      setBuildings(buildingResponse.data);
      setFloors(floorResponse.data);
      setRooms(roomResponse.data);
    } catch (error) {
      console.error("Error fetching data:", error);
      alert("Unable to load rooms data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Available Floors Based on Selected Building
  const availableFloors = floors.filter(
    (floor) => floor.building?._id === buildingId
  );

  // Add Room
  const addRoom = async (e) => {
    e.preventDefault();

    if (
      !buildingId ||
      !floorId ||
      !roomName.trim() ||
      !roomNumber.trim()
    ) {
      alert("Please fill all fields.");
      return;
    }

    const duplicate = rooms.some(
      (room) =>
        room.floor?._id === floorId &&
        room.number.toLowerCase() === roomNumber.trim().toLowerCase()
    );

    if (duplicate) {
      alert("This room number already exists in this floor.");
      return;
    }

    try {
      const response = await api.post("/rooms", {
        building: buildingId,
        floor: floorId,
        name: roomName.trim(),
        number: roomNumber.trim(),
      });

      const [roomResponse] = await Promise.all([
        api.get("/rooms"),
      ]);

      setRooms(roomResponse.data);

      setBuildingId("");
      setFloorId("");
      setRoomName("");
      setRoomNumber("");

      alert("Room added successfully!");
    } catch (error) {
      alert(
        error.response?.data?.message || "Unable to add room."
      );
    }
  };

  // Delete Room
  const deleteRoom = async (id) => {
    if (!window.confirm("Are you sure you want to delete this room?")) {
      return;
    }

    try {
      await api.delete(`/rooms/${id}`);

      setRooms((previous) =>
        previous.filter((room) => room._id !== id)
      );

      alert("Room deleted successfully!");
    } catch (error) {
      alert("Unable to delete room.");
    }
  };

  // Search Rooms
  const filteredRooms = rooms.filter((room) => {
    const buildingName = room.building?.name || "";
    const floorName = room.floor?.name || "";

    const searchText =
      `${room.name} ${room.number} ${buildingName} ${floorName}`.toLowerCase();

    return searchText.includes(search.toLowerCase());
  });

  return (
    <div className="buildings-page">
      <div className="buildings-heading">
        <div>
          <h1>Rooms Management</h1>
          <p>Manage rooms inside each building and floor.</p>
        </div>
      </div>

      <div className="building-form-card">
        <h2><Plus size={20} /> Add New Room</h2>

        <form onSubmit={addRoom}>
          <div className="form-grid">
            <div className="form-group">
              <label>Select Building</label>
              <select
                value={buildingId}
                onChange={(e) => {
                  setBuildingId(e.target.value);
                  setFloorId("");
                }}
              >
                <option value="">Select Building</option>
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
                onChange={(e) => setFloorId(e.target.value)}
                disabled={!buildingId}
              >
                <option value="">Select Floor</option>
                {availableFloors.map((f) => (
                  <option key={f._id} value={f._id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Room Name</label>
              <input
                type="text"
                placeholder="Example: Computer Lab"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Room Number</label>
              <input
                type="text"
                placeholder="Example: G01"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="primary-button">
            <Plus size={18} /> Add Room
          </button>
        </form>
      </div>

      <div className="building-list-card">
        <div className="building-list-heading">
          <div>
            <h2>College Rooms</h2>
            <p>{filteredRooms.length} rooms available</p>
          </div>

          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search rooms..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="building-list">
          {loading ? (
            <p className="empty-message">Loading rooms...</p>
          ) : filteredRooms.length > 0 ? (
            filteredRooms.map((room) => (
              <div className="building-item" key={room._id}>
                <div className="building-info">
                  <div className="building-icon">
                    <DoorOpen size={25} />
                  </div>

                  <div className="building-details">
                    <h3>{room.name}</h3>
                    <p>
                      <Building2 size={14} />
                      {room.building?.name || "Unknown Building"}
                      {" · "}
                      {room.floor?.name || "Unknown Floor"}
                    </p>
                  </div>
                </div>

                <div className="building-details">
                  <span>{room.number}</span>
                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => deleteRoom(room._id)}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="empty-message">No rooms found.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Rooms;
