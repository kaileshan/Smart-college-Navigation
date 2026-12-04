
import { useState, useEffect } from "react";
import {
  Layers,
  Plus,
  Trash2,
  Search,
  Building2,
} from "lucide-react";
import api from "../services/api";

function Floors() {
  const [buildings, setBuildings] = useState([]);
  const [floors, setFloors] = useState([]);

  const [buildingId, setBuildingId] = useState("");
  const [floorName, setFloorName] = useState("");
  const [floorNumber, setFloorNumber] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Fetch Buildings and Floors
  const fetchData = async () => {
    try {
      const [buildingResponse, floorResponse] = await Promise.all([
        api.get("/buildings"),
        api.get("/floors"),
      ]);

      setBuildings(buildingResponse.data);
      setFloors(floorResponse.data);
    } catch (error) {
      console.error("Error fetching data:", error);
      alert("Unable to load buildings or floors.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Add Floor
  const addFloor = async (e) => {
    e.preventDefault();

    if (!buildingId || !floorName.trim() || floorNumber === "") {
      alert("Please fill all fields");
      return;
    }

    const number = Number(floorNumber);

    const duplicate = floors.some(
      (floor) =>
        floor.building?._id === buildingId &&
        floor.floorNumber === number
    );

    if (duplicate) {
      alert("This floor number already exists in this building");
      return;
    }

    try {
      const response = await api.post("/floors", {
        building: buildingId,
        name: floorName.trim(),
        floorNumber: number,
      });

      setFloors((previous) => [
        response.data.floor,
        ...previous,
      ]);

      setBuildingId("");
      setFloorName("");
      setFloorNumber("");

      alert("Floor added successfully!");
    } catch (error) {
      alert(
        error.response?.data?.message || "Unable to add floor."
      );
    }
  };

  // Delete Floor
  const deleteFloor = async (id) => {
    if (!window.confirm("Delete this floor?")) return;

    try {
      await api.delete(`/floors/${id}`);

      setFloors((previous) =>
        previous.filter((floor) => floor._id !== id)
      );

      alert("Floor deleted successfully!");
    } catch (error) {
      alert("Unable to delete floor.");
    }
  };

  // Search Floors
  const filteredFloors = floors.filter((floor) => {
    const buildingName = floor.building?.name || "";

    const searchText =
      `${floor.name} ${buildingName}`.toLowerCase();

    return searchText.includes(search.toLowerCase());
  });

  return (
    <div className="buildings-page">

      <div className="buildings-heading">
        <div>
          <h1>Floors Management</h1>
          <p>Manage floors inside each college building.</p>
        </div>
      </div>

      {/* Add Floor Form */}
      <div className="building-form-card">
        <h2>
          <Plus size={20} /> Add New Floor
        </h2>

        <form onSubmit={addFloor}>
          <div className="form-grid">

            <div className="form-group">
              <label>Select Building</label>

              <select
                value={buildingId}
                onChange={(e) => setBuildingId(e.target.value)}
              >
                <option value="">Select Building</option>

                {buildings.map((building) => (
                  <option key={building._id} value={building._id}>
                    {building.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Floor Name</label>

              <input
                type="text"
                placeholder="Example: First Floor"
                value={floorName}
                onChange={(e) => setFloorName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Floor Number</label>

              <input
                type="number"
                min="0"
                placeholder="Example: 1"
                value={floorNumber}
                onChange={(e) => setFloorNumber(e.target.value)}
              />
            </div>

          </div>

          <button type="submit" className="primary-button">
            <Plus size={18} /> Add Floor
          </button>
        </form>
      </div>

      {/* Floor List */}
      <div className="building-list-card">

        <div className="building-list-heading">
          <div>
            <h2>College Floors</h2>
            <p>{filteredFloors.length} floors available</p>
          </div>

          <div className="search-box">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search floors or buildings..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="building-list">

          {loading ? (
            <p className="empty-message">Loading floors...</p>
          ) : filteredFloors.length > 0 ? (
            filteredFloors.map((floor) => (

              <div className="building-item" key={floor._id}>

                <div className="building-info">
                  <div className="building-icon">
                    <Layers size={25} />
                  </div>

                  <div>
                    <h3>{floor.name}</h3>
                    <p>
                      <Building2 size={14} />
                      {floor.building?.name || "Unknown Building"}
                    </p>
                  </div>
                </div>

                <div className="building-details">
                  <span>Floor {floor.floorNumber}</span>

                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => deleteFloor(floor._id)}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

              </div>

            ))
          ) : (
            <p className="empty-message">No floors found.</p>
          )}

        </div>
      </div>

    </div>
  );
}

export default Floors;
