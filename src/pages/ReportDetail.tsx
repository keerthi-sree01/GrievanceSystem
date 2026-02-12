import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ArrowLeft, Like1, Location, Clock } from "iconsax-react";

interface ReportData {
  id: string;
  title: string;
  description: string | null;
  category: string;
  status: string;
  severity: string;
  latitude: number | null;
  longitude: number | null;
  address: string | null;
  upvote_count: number;
  created_at: string;
  user_id: string;
}

export default function ReportDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [report, setReport] = useState<ReportData | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [hasUpvoted, setHasUpvoted] = useState(false);
  const [reporter, setReporter] = useState<{ display_name: string | null; avatar_url: string | null } | null>(null);

  useEffect(() => {
    if (!id) return;
    const fetchReport = async () => {
      const { data } = await supabase.from("reports").select("*").eq("id", id).single();
      if (data) {
        setReport(data as ReportData);
        // Fetch images
        const { data: imgs } = await supabase.from("report_images").select("image_url").eq("report_id", id);
        setImages(imgs?.map((i) => i.image_url) ?? []);
        // Fetch reporter
        const { data: prof } = await supabase.from("profiles").select("display_name, avatar_url").eq("user_id", data.user_id).single();
        setReporter(prof);
        // Check upvote
        if (user) {
          const { data: upvote } = await supabase.from("report_upvotes").select("id").eq("report_id", id).eq("user_id", user.id).maybeSingle();
          setHasUpvoted(!!upvote);
        }
      }
    };
    fetchReport();

    // Real-time upvote count
    const channel = supabase
      .channel(`report-${id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "report_upvotes", filter: `report_id=eq.${id}` }, () => {
        supabase.from("reports").select("upvote_count").eq("id", id).single().then(({ data }) => {
          if (data) setReport((prev) => prev ? { ...prev, upvote_count: data.upvote_count } : prev);
        });
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [id, user]);

  const handleUpvote = async () => {
    if (!user || !report) return;
    if (hasUpvoted) {
      await supabase.from("report_upvotes").delete().eq("report_id", report.id).eq("user_id", user.id);
      setHasUpvoted(false);
    } else {
      await supabase.from("report_upvotes").insert({ report_id: report.id, user_id: user.id });
      setHasUpvoted(true);
    }
  };

  if (!report) return <div className="p-4 text-center text-muted-foreground">Loading...</div>;

  const statusColor = (s: string) => {
    if (s === "resolved") return "bg-success/10 text-success";
    if (s === "in_progress") return "bg-warning/10 text-warning";
    return "bg-primary/10 text-primary";
  };

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      <button onClick={() => navigate(-1)} className="p-1 rounded-lg active:bg-muted"><ArrowLeft size={20} /></button>

      {/* Images */}
      {images.length > 0 && (
        <div className="flex gap-2 overflow-x-auto -mx-4 px-4">
          {images.map((src, i) => (
            <img key={i} src={src} alt="" className="w-64 h-40 rounded-lg object-cover shrink-0" />
          ))}
        </div>
      )}

      {/* Title & Status */}
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-xl font-extrabold text-foreground">{report.title}</h2>
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-lg capitalize shrink-0 ${statusColor(report.status)}`}>
          {report.status.replace("_", " ")}
        </span>
      </div>

      {/* Meta */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span className="capitalize">{report.category.replace("_", " ")}</span>
        <span className="capitalize">Severity: {report.severity}</span>
      </div>

      {/* Description */}
      {report.description && (
        <p className="text-sm text-foreground leading-relaxed">{report.description}</p>
      )}

      {/* Location */}
      {(report.address || report.latitude) && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Location size={16} className="text-primary" />
          <span>{report.address || `${report.latitude?.toFixed(4)}, ${report.longitude?.toFixed(4)}`}</span>
        </div>
      )}

      {/* Reporter */}
      {reporter && (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-muted overflow-hidden">
            {reporter.avatar_url ? <img src={reporter.avatar_url} className="w-full h-full object-cover" /> : (
              <div className="w-full h-full flex items-center justify-center text-xs font-bold text-primary">{(reporter.display_name || "U")[0]}</div>
            )}
          </div>
          <span className="text-sm font-medium text-foreground">{reporter.display_name || "Anonymous"}</span>
        </div>
      )}

      {/* Date */}
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        <Clock size={14} /> {new Date(report.created_at).toLocaleDateString()}
      </div>

      {/* Upvote */}
      <Button
        onClick={handleUpvote}
        variant={hasUpvoted ? "default" : "outline"}
        className={`w-full rounded-lg font-bold h-12 ${hasUpvoted ? "gradient-primary text-primary-foreground" : ""}`}
      >
        <Like1 size={20} variant={hasUpvoted ? "Bold" : "Outline"} />
        {hasUpvoted ? "Confirmed" : "Confirm Issue"} · {report.upvote_count}
      </Button>
    </div>
  );
}
