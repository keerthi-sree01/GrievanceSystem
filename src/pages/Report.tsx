import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Camera, Location, Danger, Lamp, Trash, Drop, Car, VolumeHigh, Brush2, More } from "iconsax-react";

const categories = [
  { label: "Pothole", icon: Danger, value: "pothole" },
  { label: "Streetlight", icon: Lamp, value: "streetlight" },
  { label: "Garbage", icon: Trash, value: "garbage" },
  { label: "Water Leak", icon: Drop, value: "water_leak" },
  { label: "Road Damage", icon: Car, value: "road_damage" },
  { label: "Noise", icon: VolumeHigh, value: "noise" },
  { label: "Vandalism", icon: Brush2, value: "vandalism" },
  { label: "Other", icon: More, value: "other" },
];

const severities = ["low", "medium", "high", "critical"];

export default function Report() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState(0);
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("medium");
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      (pos) => { setLatitude(pos.coords.latitude); setLongitude(pos.coords.longitude); },
      () => {}
    );
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setImages((prev) => [...prev, ...files]);
    files.forEach((f) => {
      const reader = new FileReader();
      reader.onload = (ev) => setImagePreviews((prev) => [...prev, ev.target?.result as string]);
      reader.readAsDataURL(f);
    });
  };

  const handleSubmit = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data: report, error } = await supabase.from("reports").insert({
        user_id: user.id,
        title,
        description,
        category,
        severity,
        latitude,
        longitude,
        address,
      }).select().single();

      if (error) throw error;

      // Upload images
      for (const file of images) {
        const path = `${user.id}/${report.id}/${Date.now()}-${file.name}`;
        const { error: uploadErr } = await supabase.storage.from("report-media").upload(path, file);
        if (!uploadErr) {
          const { data: urlData } = supabase.storage.from("report-media").getPublicUrl(path);
          await supabase.from("report_images").insert({ report_id: report.id, image_url: urlData.publicUrl });
        }
      }

      toast.success("Report submitted successfully!");
      navigate("/");
    } catch (err: any) {
      toast.error(err.message || "Failed to submit report");
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    // Step 0: Category
    <div key="cat" className="space-y-4 animate-fade-in">
      <h3 className="text-lg font-bold text-foreground">Select Category</h3>
      <div className="grid grid-cols-2 gap-3">
        {categories.map((c) => (
          <button
            key={c.value}
            onClick={() => { setCategory(c.value); setStep(1); }}
            className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${category === c.value ? "border-primary bg-accent" : "border-border bg-card"} active:bg-muted`}
          >
            <c.icon size={22} variant="Bold" className="text-primary" />
            <span className="text-sm font-medium text-foreground">{c.label}</span>
          </button>
        ))}
      </div>
    </div>,

    // Step 1: Details
    <div key="details" className="space-y-4 animate-fade-in">
      <h3 className="text-lg font-bold text-foreground">Report Details</h3>
      <Input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} className="rounded-lg" required />
      <textarea
        placeholder="Describe the issue..."
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="w-full h-24 rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
      />
      <div>
        <p className="text-sm font-medium text-foreground mb-2">Severity</p>
        <div className="flex gap-2">
          {severities.map((s) => (
            <button
              key={s}
              onClick={() => setSeverity(s)}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold capitalize transition-colors ${severity === s ? "gradient-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>,

    // Step 2: Photos
    <div key="photos" className="space-y-4 animate-fade-in">
      <h3 className="text-lg font-bold text-foreground">Add Photos</h3>
      <label className="flex flex-col items-center justify-center h-32 rounded-lg border-2 border-dashed border-border bg-card cursor-pointer active:bg-muted transition-colors">
        <Camera size={32} className="text-muted-foreground mb-1" />
        <span className="text-sm text-muted-foreground">Tap to add photos</span>
        <input type="file" accept="image/*" multiple onChange={handleImageChange} className="hidden" />
      </label>
      {imagePreviews.length > 0 && (
        <div className="flex gap-2 overflow-x-auto">
          {imagePreviews.map((src, i) => (
            <img key={i} src={src} alt="" className="w-20 h-20 rounded-lg object-cover shrink-0" />
          ))}
        </div>
      )}
    </div>,

    // Step 3: Location
    <div key="loc" className="space-y-4 animate-fade-in">
      <h3 className="text-lg font-bold text-foreground">Location</h3>
      <div className="flex items-center gap-2">
        <Location size={20} className="text-primary" />
        <span className="text-sm text-muted-foreground">
          {latitude && longitude ? `${latitude.toFixed(4)}, ${longitude.toFixed(4)}` : "Getting location..."}
        </span>
      </div>
      <Input placeholder="Address (optional)" value={address} onChange={(e) => setAddress(e.target.value)} className="rounded-lg" />
      <Button
        onClick={() => navigator.geolocation?.getCurrentPosition((pos) => { setLatitude(pos.coords.latitude); setLongitude(pos.coords.longitude); })}
        variant="outline"
        className="w-full rounded-lg"
      >
        <Location size={18} /> Refresh Location
      </Button>
    </div>,

    // Step 4: Review
    <div key="review" className="space-y-4 animate-fade-in">
      <h3 className="text-lg font-bold text-foreground">Review & Submit</h3>
      <Card className="rounded-lg">
        <CardContent className="p-4 space-y-2">
          <p className="text-xs text-muted-foreground capitalize">Category: {category.replace("_", " ")}</p>
          <p className="text-sm font-bold text-foreground">{title || "Untitled"}</p>
          <p className="text-xs text-muted-foreground">{description || "No description"}</p>
          <p className="text-xs capitalize">Severity: <span className="font-semibold">{severity}</span></p>
          <p className="text-xs text-muted-foreground">{images.length} photo(s) attached</p>
        </CardContent>
      </Card>
    </div>,
  ];

  return (
    <div className="p-4 space-y-4">
      {/* Progress */}
      <div className="flex items-center gap-2 mb-2">
        {step > 0 && (
          <button onClick={() => setStep(step - 1)} className="p-1 rounded-lg active:bg-muted transition-colors">
            <ArrowLeft size={20} className="text-foreground" />
          </button>
        )}
        <div className="flex-1 flex gap-1">
          {[0, 1, 2, 3, 4].map((s) => (
            <div key={s} className={`h-1 flex-1 rounded-full ${s <= step ? "gradient-primary" : "bg-muted"}`} />
          ))}
        </div>
        <span className="text-xs text-muted-foreground">{step + 1}/5</span>
      </div>

      {steps[step]}

      {/* Navigation */}
      {step > 0 && step < 4 && (
        <Button onClick={() => setStep(step + 1)} disabled={step === 1 && !title} className="w-full gradient-primary text-primary-foreground font-bold rounded-lg h-12">
          Next <ArrowRight size={18} />
        </Button>
      )}

      {step === 4 && (
        <Button onClick={handleSubmit} disabled={loading || !title || !category} className="w-full gradient-primary text-primary-foreground font-bold rounded-lg h-12">
          {loading ? "Submitting..." : "Submit Report"}
        </Button>
      )}
    </div>
  );
}
