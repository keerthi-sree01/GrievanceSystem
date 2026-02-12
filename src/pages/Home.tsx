import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { DocumentText1, TickCircle, Clock, Add, Danger, Lamp, Trash, Drop, Car, VolumeHigh, Brush2, More } from "iconsax-react";

const categories = [
  { label: "Pothole", icon: Danger, value: "pothole" },
  { label: "Streetlight", icon: Lamp, value: "streetlight" },
  { label: "Garbage", icon: Trash, value: "garbage" },
  { label: "Water Leak", icon: Drop, value: "water_leak" },
  { label: "Road", icon: Car, value: "road_damage" },
  { label: "Noise", icon: VolumeHigh, value: "noise" },
  { label: "Vandalism", icon: Brush2, value: "vandalism" },
  { label: "Other", icon: More, value: "other" },
];

interface Report {
  id: string;
  title: string;
  category: string;
  status: string;
  created_at: string;
  upvote_count: number;
}

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ total: 0, resolved: 0, pending: 0 });
  const [recentReports, setRecentReports] = useState<Report[]>([]);
  const [profile, setProfile] = useState<{ display_name: string | null; full_name: string | null } | null>(null);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      const [{ data: prof }, { count: total }, { count: resolved }, { count: pending }, { data: recent }] = await Promise.all([
        supabase.from("profiles").select("display_name, full_name").eq("user_id", user.id).single(),
        supabase.from("reports").select("*", { count: "exact", head: true }),
        supabase.from("reports").select("*", { count: "exact", head: true }).eq("status", "resolved"),
        supabase.from("reports").select("*", { count: "exact", head: true }).eq("status", "open"),
        supabase.from("reports").select("id, title, category, status, created_at, upvote_count").order("created_at", { ascending: false }).limit(5),
      ]);
      setProfile(prof);
      setStats({ total: total ?? 0, resolved: resolved ?? 0, pending: pending ?? 0 });
      setRecentReports(recent ?? []);
    };

    fetchData();
  }, [user]);

  const displayName = profile?.display_name || profile?.full_name || "there";

  const statusColor = (s: string) => {
    if (s === "resolved") return "bg-success/10 text-success";
    if (s === "in_progress") return "bg-warning/10 text-warning";
    return "bg-primary/10 text-primary";
  };

  return (
    <div className="p-4 space-y-5 animate-fade-in">
      <div>
        <h2 className="text-xl font-extrabold text-foreground">Hi, {displayName} 👋</h2>
        <p className="text-sm text-muted-foreground">What would you like to report today?</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total", value: stats.total, icon: DocumentText1, color: "text-primary" },
          { label: "Resolved", value: stats.resolved, icon: TickCircle, color: "text-success" },
          { label: "Pending", value: stats.pending, icon: Clock, color: "text-warning" },
        ].map((s) => (
          <Card key={s.label} className="rounded-lg">
            <CardContent className="p-3 flex flex-col items-center gap-1">
              <s.icon size={20} variant="Bold" className={s.color} />
              <span className="text-lg font-extrabold text-foreground">{s.value}</span>
              <span className="text-[10px] text-muted-foreground font-medium">{s.label}</span>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Report Button */}
      <button
        onClick={() => navigate("/report")}
        className="w-full gradient-primary text-primary-foreground font-bold rounded-lg h-12 flex items-center justify-center gap-2 active:opacity-90 transition-opacity"
      >
        <Add size={20} /> New Report
      </button>

      {/* Category Shortcuts */}
      <div>
        <h3 className="text-sm font-bold text-foreground mb-3">Categories</h3>
        <div className="grid grid-cols-4 gap-2">
          {categories.map((c) => (
            <button
              key={c.value}
              onClick={() => navigate(`/report?category=${c.value}`)}
              className="flex flex-col items-center gap-1 p-2 rounded-lg bg-card border border-border active:bg-muted transition-colors"
            >
              <c.icon size={20} variant="Outline" className="text-primary" />
              <span className="text-[10px] font-medium text-muted-foreground">{c.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Reports */}
      <div>
        <h3 className="text-sm font-bold text-foreground mb-3">Recent Reports</h3>
        {recentReports.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">No reports yet. Be the first to report!</p>
        ) : (
          <div className="space-y-2">
            {recentReports.map((r) => (
              <Card key={r.id} className="rounded-lg cursor-pointer active:bg-muted transition-colors" onClick={() => navigate(`/report/${r.id}`)}>
                <CardContent className="p-3 flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">{r.title}</p>
                    <p className="text-[10px] text-muted-foreground capitalize">{r.category.replace("_", " ")}</p>
                  </div>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-lg capitalize ${statusColor(r.status)}`}>
                    {r.status.replace("_", " ")}
                  </span>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
