import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Save2 } from "iconsax-react";

interface SavedReport {
  id: string;
  report_id: string;
  reports: { id: string; title: string; category: string; status: string; created_at: string } | null;
}

export default function SavedReports() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [saved, setSaved] = useState<SavedReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("saved_reports")
      .select("id, report_id, reports:report_id(id, title, category, status, created_at)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setSaved((data as any[]) ?? []);
        setLoading(false);
      });
  }, [user]);

  const statusColor = (s: string) => {
    if (s === "resolved") return "bg-success/10 text-success";
    if (s === "in_progress") return "bg-warning/10 text-warning";
    return "bg-primary/10 text-primary";
  };

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      <div className="flex items-center gap-2">
        <button onClick={() => navigate(-1)} className="p-1 rounded-lg active:bg-muted"><ArrowLeft size={20} /></button>
        <h2 className="text-lg font-extrabold text-foreground">Saved Reports</h2>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground text-center py-8">Loading...</p>
      ) : saved.length === 0 ? (
        <div className="flex flex-col items-center py-16 text-muted-foreground">
          <Save2 size={48} variant="Outline" className="mb-2" />
          <p className="text-sm">No saved reports yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {saved.map((s) => s.reports && (
            <Card key={s.id} className="rounded-lg cursor-pointer active:bg-muted transition-colors" onClick={() => navigate(`/report/${s.reports!.id}`)}>
              <CardContent className="p-3 flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-foreground truncate">{s.reports!.title}</p>
                  <p className="text-[10px] text-muted-foreground capitalize">{s.reports!.category.replace("_", " ")}</p>
                </div>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-lg capitalize ml-2 ${statusColor(s.reports!.status)}`}>
                  {s.reports!.status.replace("_", " ")}
                </span>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
