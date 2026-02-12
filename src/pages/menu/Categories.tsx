import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Danger, Lamp, Trash, Drop, Car, VolumeHigh, Brush2, More } from "iconsax-react";

const categoryIcons: Record<string, any> = {
  pothole: Danger, streetlight: Lamp, garbage: Trash, water_leak: Drop,
  road_damage: Car, noise: VolumeHigh, vandalism: Brush2, other: More,
};

const categoryLabels: Record<string, string> = {
  pothole: "Pothole", streetlight: "Streetlight", garbage: "Garbage", water_leak: "Water Leak",
  road_damage: "Road Damage", noise: "Noise", vandalism: "Vandalism", other: "Other",
};

export default function Categories() {
  const navigate = useNavigate();
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("reports").select("category").then(({ data }) => {
      const map: Record<string, number> = {};
      (data ?? []).forEach((r: any) => { map[r.category] = (map[r.category] || 0) + 1; });
      setCounts(map);
      setLoading(false);
    });
  }, []);

  const allCategories = Object.keys(categoryLabels);

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      <div className="flex items-center gap-2">
        <button onClick={() => navigate(-1)} className="p-1 rounded-lg active:bg-muted"><ArrowLeft size={20} /></button>
        <h2 className="text-lg font-extrabold text-foreground">Categories</h2>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground text-center py-8">Loading...</p>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {allCategories.map((cat) => {
            const Icon = categoryIcons[cat] || More;
            return (
              <Card key={cat} className="rounded-lg cursor-pointer active:bg-muted transition-colors" onClick={() => navigate(`/category/${cat}`)}>
                <CardContent className="p-4 flex flex-col items-center gap-2">
                  <Icon size={28} variant="Bold" className="text-primary" />
                  <span className="text-sm font-semibold text-foreground">{categoryLabels[cat]}</span>
                  <span className="text-xs text-muted-foreground">{counts[cat] || 0} reports</span>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
