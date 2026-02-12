import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Chart, DocumentText1, TickCircle, Clock, Danger } from "iconsax-react";

interface Stats {
  total: number;
  open: number;
  in_progress: number;
  resolved: number;
  categories: { category: string; count: number }[];
}

export default function Statistics() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats>({ total: 0, open: 0, in_progress: 0, resolved: 0, categories: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const [{ count: total }, { count: open }, { count: inProg }, { count: resolved }, { data: allReports }] = await Promise.all([
        supabase.from("reports").select("*", { count: "exact", head: true }),
        supabase.from("reports").select("*", { count: "exact", head: true }).eq("status", "open"),
        supabase.from("reports").select("*", { count: "exact", head: true }).eq("status", "in_progress"),
        supabase.from("reports").select("*", { count: "exact", head: true }).eq("status", "resolved"),
        supabase.from("reports").select("category"),
      ]);

      const catMap: Record<string, number> = {};
      (allReports ?? []).forEach((r: any) => { catMap[r.category] = (catMap[r.category] || 0) + 1; });
      const categories = Object.entries(catMap).map(([category, count]) => ({ category, count })).sort((a, b) => b.count - a.count);

      setStats({ total: total ?? 0, open: open ?? 0, in_progress: inProg ?? 0, resolved: resolved ?? 0, categories });
      setLoading(false);
    };
    fetch();
  }, []);

  const resolutionRate = stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0;

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      <div className="flex items-center gap-2">
        <button onClick={() => navigate(-1)} className="p-1 rounded-lg active:bg-muted"><ArrowLeft size={20} /></button>
        <h2 className="text-lg font-extrabold text-foreground">Statistics</h2>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground text-center py-8">Loading...</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Total Reports", value: stats.total, icon: DocumentText1, color: "text-primary" },
              { label: "Open", value: stats.open, icon: Danger, color: "text-primary" },
              { label: "In Progress", value: stats.in_progress, icon: Clock, color: "text-warning" },
              { label: "Resolved", value: stats.resolved, icon: TickCircle, color: "text-success" },
            ].map((s) => (
              <Card key={s.label} className="rounded-lg">
                <CardContent className="p-3 flex flex-col items-center gap-1">
                  <s.icon size={20} variant="Bold" className={s.color} />
                  <span className="text-xl font-extrabold text-foreground">{s.value}</span>
                  <span className="text-[10px] text-muted-foreground">{s.label}</span>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="rounded-lg">
            <CardContent className="p-4">
              <h3 className="text-sm font-bold text-foreground mb-2">Resolution Rate</h3>
              <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                <div className="h-full gradient-primary rounded-full transition-all" style={{ width: `${resolutionRate}%` }} />
              </div>
              <p className="text-xs text-muted-foreground mt-1">{resolutionRate}% of reports resolved</p>
            </CardContent>
          </Card>

          <Card className="rounded-lg">
            <CardContent className="p-4">
              <h3 className="text-sm font-bold text-foreground mb-3">Top Categories</h3>
              <div className="space-y-2">
                {stats.categories.map((c) => (
                  <div key={c.category} className="flex items-center justify-between">
                    <span className="text-sm text-foreground capitalize">{c.category.replace("_", " ")}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-muted rounded-full h-2 overflow-hidden">
                        <div className="h-full gradient-primary rounded-full" style={{ width: `${stats.total > 0 ? (c.count / stats.total) * 100 : 0}%` }} />
                      </div>
                      <span className="text-xs text-muted-foreground w-6 text-right">{c.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
