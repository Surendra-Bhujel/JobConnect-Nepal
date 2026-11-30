import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { dbUser, logout } = useAuth();
  return (
    <div style={{ maxWidth: 500, margin: "40px auto" }}>
      <h2>Welcome, {dbUser.name}</h2>
      <p>Email: {dbUser.email}</p>
      <p>Role: {dbUser.role}</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}