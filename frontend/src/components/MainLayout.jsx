import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function MainLayout() {
  const { pathname } = useLocation();
  const fullWidth = pathname === "/";

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <Navbar />
      <main className={`flex-1 ${fullWidth ? "" : "mx-auto w-full max-w-6xl px-4 py-8"}`}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}