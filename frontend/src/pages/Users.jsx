
import { useState, useEffect } from "react";
import api from "../services/api";
import { Plus, Trash2, Search, Users as UsersIcon } from "lucide-react";

function Users() {
  const [users, setUsers] = useState([]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("Student");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await api.get("/users");
      setUsers(response.data);
    } catch (error) {
      console.error("Error fetching users:", error);
      alert("Failed to load users.");
    }
  };

  const addUser = async (e) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !phone.trim() || !role) {
      alert("Please fill all fields.");
      return;
    }

    const duplicate = users.some(
      (user) => user.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (duplicate) {
      alert("This email already exists.");
      return;
    }

    try {
      await api.post("/users", {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        role,
      });

      await fetchUsers();

      setName("");
      setEmail("");
      setPhone("");
      setRole("Student");

      alert("User added successfully!");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to add user.");
    }
  };

  const deleteUser = async (id) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        await api.delete(`/users/${id}`);
        await fetchUsers();
      } catch (error) {
        alert("Failed to delete user.");
      }
    }
  };

  const filteredUsers = users.filter((user) =>
    `${user.name} ${user.email} ${user.phone} ${user.role}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="buildings-page">
      <div className="buildings-heading">
        <div>
          <h1>Users Management</h1>
          <p>Manage college administrators, staff and students.</p>
        </div>
      </div>

      <div className="building-form-card">
        <h2><Plus size={20} /> Add New User</h2>

        <form onSubmit={addUser}>
          <div className="form-grid">
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Enter full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="Enter email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="tel"
                placeholder="Enter phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>User Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="Admin">Admin</option>
                <option value="Staff">Staff</option>
                <option value="Student">Student</option>
              </select>
            </div>
          </div>

          <button type="submit" className="primary-button">
            <Plus size={18} /> Add User
          </button>
        </form>
      </div>

      <div className="building-list-card">
        <div className="building-list-heading">
          <div>
            <h2>College Users</h2>
            <p>{filteredUsers.length} users available</p>
          </div>

          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="building-list">
          {filteredUsers.length > 0 ? (
            filteredUsers.map((user) => (
              <div className="building-item" key={user._id}>
                <div className="building-info">
                  <div className="building-icon">
                    <UsersIcon size={25} />
                  </div>

                  <div className="building-details">
                    <h3>{user.name}</h3>
                    <p>{user.email} · {user.phone}</p>
                    <span>{user.role}</span>
                  </div>
                </div>

                <button
                  type="button"
                  className="delete-button"
                  onClick={() => deleteUser(user._id)}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))
          ) : (
            <p className="empty-message">No users found.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Users;
