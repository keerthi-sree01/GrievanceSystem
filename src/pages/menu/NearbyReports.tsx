import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Location } from "iconsax-react";

interface Report {
  id: string;
  title: string;
  category: string;
  status: string;
  latitude: number;
  longitude: number;
  created_at: string;
}

function getDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function NearbyReports() {
  const navigate = useNavigate();
  const [reports, setReports] = useState<(Report & { distance: number })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      async (pos) => {
        const { latitude: userLat, longitude: userLng } = pos.coords;
        const { data } = await supabase
          .from("reports")
          .select("id, title, category, status, latitude, longitude, created_at")
          .not("latitude", "is", null)
          .not("longitude", "is", null);

        const nearby = (data ?? [])
          .map((r: any) => ({ ...r, distance: getDistance(userLat, userLng, r.latitude, r.longitude) }))
          .filter((r) => r.distance <= 10)
          .sort((a, b) => a.distance - b.distance);

        setReports(nearby);
        setLoading(false);
      },
      () => setLoading(false)
    );
  }, []);

  const statusColor = (s: string) => {
    if (s === "resolved") return "bg-success/10 text-success";
    if (s === "in_progress") return "bg-warning/10 text-warning";
    return "bg-primary/10 text-primary";
  };

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      <div className="flex items-center gap-2">
        <button onClick={() => navigate(-1)} className="p-1 rounded-lg active:bg-muted"><ArrowLeft size={20} /></button>
        <h2 className="text-lg font-extrabold text-foreground">Nearby Reports</h2>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground text-center py-8">Getting your location...</p>
      ) : reports.length === 0 ? (
        <div className="flex flex-col items-center py-16 text-muted-foreground">
          <Location size={48} variant="Outline" className="mb-2" />
          <p className="text-sm">No reports near you (within 10km)</p>
        </div>
      ) : (
        <div className="space-y-2">
          {reports.map((r) => (
            <Card key={r.id} className="rounded-lg cursor-pointer active:bg-muted transition-colors" onClick={() => navigate(`/report/${r.id}`)}>
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-foreground truncate">{r.title}</p>
                    <p className="text-[10px] text-muted-foreground capitalize">{r.category.replace("_", " ")} · {r.distance.toFixed(1)} km away</p>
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
