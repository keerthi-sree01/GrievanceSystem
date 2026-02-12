import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, DocumentText1 } from "iconsax-react";

interface Report {
  id: string;
  title: string;
  category: string;
  status: string;
  created_at: string;
  upvote_count: number;
}

export default function MyReports() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("reports")
      .select("id, title, category, status, created_at, upvote_count")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setReports((data as Report[]) ?? []);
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
        <h2 className="text-lg font-extrabold text-foreground">My Reports</h2>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground text-center py-8">Loading...</p>
      ) : reports.length === 0 ? (
        <div className="flex flex-col items-center py-16 text-muted-foreground">
          <DocumentText1 size={48} variant="Outline" className="mb-2" />
          <p className="text-sm">You haven't submitted any reports yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {reports.map((r) => (
            <Card key={r.id} className="rounded-lg cursor-pointer active:bg-muted transition-colors" onClick={() => navigate(`/report/${r.id}`)}>
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-foreground truncate">{r.title}</p>
                    <p className="text-[10px] text-muted-foreground capitalize">{r.category.replace("_", " ")} · {new Date(r.created_at).toLocaleDateString()}</p>
                  </div>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-lg capitalize ml-2 ${statusColor(r.status)}`}>
                    {r.status.replace("_", " ")}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
