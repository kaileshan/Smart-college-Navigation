
import { useState, useEffect } from "react";
import { Building2, Plus, Trash2, Search } from "lucide-react";
import api from "../services/api";

function Buildings() {
  const [buildings, setBuildings] = useState([]);

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [floors, setFloors] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Fetch Buildings from MongoDB
  const fetchBuildings = async () => {
    try {
      const response = await api.get("/buildings");
      setBuildings(response.data);
    } catch (error) {
      console.error("Error fetching buildings:", error);
      alert("Unable to load buildings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBuildings();
  }, []);

  // Add Building
  const addBuilding = async (e) => {
    e.preventDefault();

    if (!name.trim() || !code.trim() || !floors) {
      alert("Please fill all fields");
      return;
    }

    try {
      const response = await api.post("/buildings", {
        name: name.trim(),
        code: code.trim(),
        floors: Number(floors),
      });

      setBuildings((previous) => [
        ...previous,
        response.data.building,
      ]);

      setName("");
      setCode("");
      setFloors("");

      alert("Building added successfully!");
    } catch (error) {
      alert(
        error.response?.data?.message || "Unable to add building."
      );
    }
  };

  // Delete Building
  const deleteBuilding = async (id) => {
    if (!window.confirm("Delete this building?")) return;

    try {
      await api.delete(`/buildings/${id}`);

      setBuildings((previous) =>
        previous.filter((building) => building._id !== id)
      );

      alert("Building deleted successfully!");
    } catch (error) {
      alert("Unable to delete building.");
    }
  };

  // Search Buildings
  const filteredBuildings = buildings.filter((building) =>
    building.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="buildings-page">
      <div className="buildings-heading">
        <div>
          <h1>Buildings Management</h1>
          <p>Manage all college buildings here.</p>
        </div>
      </div>

      <div className="building-form-card">
        <h2><Plus size={20} /> Add New Building</h2>

        <form onSubmit={addBuilding}>
          <div className="form-grid">
            <div className="form-group">
              <label>Building Name</label>
              <input
                type="text"
                placeholder="Enter building name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Building Code</label>
              <input
                type="text"
                placeholder="Example: MB-01"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Total Floors</label>
              <input
                type="number"
                min="1"
                placeholder="Enter total floors"
                value={floors}
                onChange={(e) => setFloors(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="primary-button">
            <Plus size={18} /> Add Building
          </button>
        </form>
      </div>

      <div className="building-list-card">
        <div className="building-list-heading">
          <div>
            <h2>College Buildings</h2>
            <p>{filteredBuildings.length} buildings available</p>
          </div>

          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search buildings..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="building-list">
          {loading ? (
            <p className="empty-message">Loading buildings...</p>
          ) : filteredBuildings.length > 0 ? (
            filteredBuildings.map((building) => (
              <div className="building-item" key={building._id}>
                <div className="building-info">
                  <div className="building-icon">
                    <Building2 size={25} />
                  </div>

                  <div>
                    <h3>{building.name}</h3>
                    <p>Code: {building.code}</p>
                  </div>
                </div>

                <div className="building-details">
                  <span>{building.floors} Floors</span>

                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => deleteBuilding(building._id)}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="empty-message">No buildings found.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Buildings;
