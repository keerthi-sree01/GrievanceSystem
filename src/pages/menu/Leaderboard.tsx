import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Cup, Medal } from "iconsax-react";

interface LeaderEntry {
  user_id: string;
  count: number;
  display_name: string | null;
  avatar_url: string | null;
}

export default function Leaderboard() {
  const navigate = useNavigate();
  const [leaders, setLeaders] = useState<LeaderEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data: reports } = await supabase.from("reports").select("user_id");
      if (!reports) { setLoading(false); return; }

      const countMap: Record<string, number> = {};
      reports.forEach((r: any) => { countMap[r.user_id] = (countMap[r.user_id] || 0) + 1; });

      const userIds = Object.keys(countMap);
      if (userIds.length === 0) { setLoading(false); return; }

      const { data: profiles } = await supabase.from("profiles").select("user_id, display_name, avatar_url").in("user_id", userIds);

      const entries: LeaderEntry[] = userIds
        .map((uid) => {
          const prof = profiles?.find((p: any) => p.user_id === uid);
          return { user_id: uid, count: countMap[uid], display_name: prof?.display_name ?? null, avatar_url: prof?.avatar_url ?? null };
        })
        .sort((a, b) => b.count - a.count)
        .slice(0, 20);

      setLeaders(entries);
      setLoading(false);
    };
    fetch();
  }, []);

  const rankColor = (i: number) => {
    if (i === 0) return "text-warning";
    if (i === 1) return "text-muted-foreground";
    if (i === 2) return "text-primary";
    return "text-muted-foreground";
  };

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      <div className="flex items-center gap-2">
        <button onClick={() => navigate(-1)} className="p-1 rounded-lg active:bg-muted"><ArrowLeft size={20} /></button>
        <h2 className="text-lg font-extrabold text-foreground">Leaderboard</h2>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground text-center py-8">Loading...</p>
      ) : leaders.length === 0 ? (
        <div className="flex flex-col items-center py-16 text-muted-foreground">
          <Cup size={48} variant="Outline" className="mb-2" />
          <p className="text-sm">No contributors yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {leaders.map((l, i) => (
            <Card key={l.user_id} className="rounded-lg">
              <CardContent className="p-3 flex items-center gap-3">
                <span className={`text-lg font-extrabold w-6 text-center ${rankColor(i)}`}>
                  {i < 3 ? <Medal size={20} variant="Bold" className={rankColor(i)} /> : i + 1}
                </span>
                <div className="w-8 h-8 rounded-full bg-muted overflow-hidden shrink-0">
                  {l.avatar_url ? (
                    <img src={l.avatar_url} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs font-bold text-primary">
                      {(l.display_name || "U")[0]}
                    </div>
                  )}
                </div>
                <span className="text-sm font-semibold text-foreground flex-1">{l.display_name || "Anonymous"}</span>
                <span className="text-sm font-bold text-primary">{l.count}</span>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
