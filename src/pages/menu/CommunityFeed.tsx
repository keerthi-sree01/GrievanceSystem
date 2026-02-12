import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, People, Like1 } from "iconsax-react";

interface FeedReport {
  id: string;
  title: string;
  category: string;
  status: string;
  created_at: string;
  upvote_count: number;
  profiles: { display_name: string | null; avatar_url: string | null } | null;
}

export default function CommunityFeed() {
  const navigate = useNavigate();
  const [reports, setReports] = useState<FeedReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from("reports")
        .select("id, title, category, status, created_at, upvote_count, profiles:user_id(display_name, avatar_url)")
        .order("created_at", { ascending: false })
        .limit(50);
      setReports((data as any[]) ?? []);
      setLoading(false);
    };
    fetch();

    const channel = supabase
      .channel("community-feed")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "reports" }, () => fetch())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      <div className="flex items-center gap-2">
        <button onClick={() => navigate(-1)} className="p-1 rounded-lg active:bg-muted"><ArrowLeft size={20} /></button>
        <h2 className="text-lg font-extrabold text-foreground">Community Feed</h2>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground text-center py-8">Loading...</p>
      ) : reports.length === 0 ? (
        <div className="flex flex-col items-center py-16 text-muted-foreground">
          <People size={48} variant="Outline" className="mb-2" />
          <p className="text-sm">No reports in the community yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {reports.map((r) => (
            <Card key={r.id} className="rounded-lg cursor-pointer active:bg-muted transition-colors" onClick={() => navigate(`/report/${r.id}`)}>
              <CardContent className="p-3">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-6 h-6 rounded-full bg-muted overflow-hidden shrink-0">
                    {r.profiles?.avatar_url ? (
                      <img src={r.profiles.avatar_url} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-primary">
                        {(r.profiles?.display_name || "U")[0]}
                      </div>
                    )}
                  </div>
                  <span className="text-xs font-medium text-foreground">{r.profiles?.display_name || "Anonymous"}</span>
                  <span className="text-[10px] text-muted-foreground ml-auto">{new Date(r.created_at).toLocaleDateString()}</span>
                </div>
                <p className="text-sm font-semibold text-foreground">{r.title}</p>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-[10px] text-muted-foreground capitalize">{r.category.replace("_", " ")}</span>
                  <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                    <Like1 size={12} /> {r.upvote_count}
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
