import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import LeafletMap from "@/components/map/LeafletMap";

export interface ReportPin {
  id: string;
  title: string;
  category: string;
  status: string;
  latitude: number;
  longitude: number;
}

export default function MapView() {
  const [reports, setReports] = useState<ReportPin[]>([]);

  useEffect(() => {
    const fetchReports = async () => {
      const { data } = await supabase
        .from("reports")
        .select("id, title, category, status, latitude, longitude")
        .not("latitude", "is", null)
        .not("longitude", "is", null);
      setReports((data as ReportPin[]) ?? []);
    };
    fetchReports();

    const channel = supabase
      .channel("map-reports")
      .on("postgres_changes", { event: "*", schema: "public", table: "reports" }, () => fetchReports())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  return (
    <div className="h-[calc(100vh-7.5rem)] relative">
      <LeafletMap reports={reports} />
    </div>
  );
}
