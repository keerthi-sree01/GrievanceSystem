import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, NotificationBing } from "iconsax-react";
import { useState } from "react";

export default function NotificationSettings() {
  const navigate = useNavigate();
  const [settings, setSettings] = useState({
    statusUpdates: true,
    upvotes: true,
    nearbyReports: false,
    communityUpdates: true,
  });

  const toggleSetting = (key: keyof typeof settings) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const items = [
    { key: "statusUpdates" as const, label: "Report Status Updates", desc: "Get notified when your report status changes" },
    { key: "upvotes" as const, label: "Upvotes on Your Reports", desc: "Get notified when someone confirms your report" },
    { key: "nearbyReports" as const, label: "Nearby New Reports", desc: "Get notified about new reports near you" },
    { key: "communityUpdates" as const, label: "Community Updates", desc: "General community activity notifications" },
  ];

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      <div className="flex items-center gap-2">
        <button onClick={() => navigate(-1)} className="p-1 rounded-lg active:bg-muted"><ArrowLeft size={20} /></button>
        <h2 className="text-lg font-extrabold text-foreground">Notification Settings</h2>
      </div>

      <div className="space-y-2">
        {items.map((item) => (
          <Card key={item.key} className="rounded-lg">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-semibold text-foreground">{item.label}</p>
                <p className="text-[10px] text-muted-foreground">{item.desc}</p>
              </div>
              <button
                onClick={() => toggleSetting(item.key)}
                className={`w-11 h-6 rounded-full transition-colors relative ${settings[item.key] ? "gradient-primary" : "bg-muted"}`}
              >
                <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${settings[item.key] ? "translate-x-5" : "translate-x-0.5"}`} />
              </button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
