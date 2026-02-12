import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft } from "iconsax-react";
import { useState } from "react";

export default function AppSettings() {
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(document.documentElement.classList.contains("dark"));

  const toggleDark = () => {
    document.documentElement.classList.toggle("dark");
    setDarkMode(!darkMode);
  };

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      <div className="flex items-center gap-2">
        <button onClick={() => navigate(-1)} className="p-1 rounded-lg active:bg-muted"><ArrowLeft size={20} /></button>
        <h2 className="text-lg font-extrabold text-foreground">App Settings</h2>
      </div>

      <Card className="rounded-lg">
        <CardContent className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-foreground">Dark Mode</p>
              <p className="text-[10px] text-muted-foreground">Switch between light and dark themes</p>
            </div>
            <button
              onClick={toggleDark}
              className={`w-11 h-6 rounded-full transition-colors relative ${darkMode ? "gradient-primary" : "bg-muted"}`}
            >
              <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${darkMode ? "translate-x-5" : "translate-x-0.5"}`} />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-foreground">Language</p>
              <p className="text-[10px] text-muted-foreground">Currently: English</p>
            </div>
            <span className="text-xs text-muted-foreground">English</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
