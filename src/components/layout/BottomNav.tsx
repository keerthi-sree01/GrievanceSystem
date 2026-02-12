import { Home2, Map1, AddCircle, Profile } from "iconsax-react";
import { useLocation, useNavigate } from "react-router-dom";

const navItems = [
  { path: "/", label: "Home", Icon: Home2 },
  { path: "/map", label: "Map", Icon: Map1 },
  { path: "/report", label: "Report", Icon: AddCircle },
  { path: "/profile", label: "Profile", Icon: Profile },
];

export default function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border safe-bottom">
      <div className="flex items-center justify-around h-16">
        {navItems.map(({ path, label, Icon }) => {
          const isActive = location.pathname === path;
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className="flex flex-col items-center justify-center gap-0.5 flex-1 h-full transition-colors"
            >
              <Icon
                size={24}
                variant={isActive ? "Bold" : "Outline"}
                className={isActive ? "text-primary" : "text-muted-foreground"}
              />
              <span className={`text-[10px] font-semibold ${isActive ? "text-primary" : "text-muted-foreground"}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
