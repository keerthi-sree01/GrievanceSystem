import { useState } from "react";
import { Outlet } from "react-router-dom";
import TopBar from "./TopBar";
import BottomNav from "./BottomNav";
import HamburgerMenu from "./HamburgerMenu";

export default function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background max-w-[430px] mx-auto relative">
      <TopBar onMenuOpen={() => setMenuOpen(true)} />
      <HamburgerMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <main className="pt-14 pb-16 min-h-screen">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}
