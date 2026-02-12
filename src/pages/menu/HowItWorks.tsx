import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Camera, Location, DocumentText1, Like1 } from "iconsax-react";

const steps = [
  { icon: DocumentText1, title: "1. Create a Report", desc: "Tap the Report tab, choose a category, and describe the issue you've found in your community." },
  { icon: Camera, title: "2. Add Photos", desc: "Take or upload photos of the issue to help authorities identify and locate it quickly." },
  { icon: Location, title: "3. Pin the Location", desc: "Your GPS location is auto-detected, or you can manually set it for accuracy." },
  { icon: Like1, title: "4. Community Confirms", desc: "Other citizens can upvote your report to confirm the issue, helping prioritize fixes." },
];

export default function HowItWorks() {
  const navigate = useNavigate();

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      <div className="flex items-center gap-2">
        <button onClick={() => navigate(-1)} className="p-1 rounded-lg active:bg-muted"><ArrowLeft size={20} /></button>
        <h2 className="text-lg font-extrabold text-foreground">How It Works</h2>
      </div>

      <p className="text-sm text-muted-foreground">CityReport makes it easy to report and track local issues in your community.</p>

      <div className="space-y-3">
        {steps.map((step, i) => (
          <Card key={i} className="rounded-lg">
            <CardContent className="p-4 flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center shrink-0">
                <step.icon size={20} variant="Bold" className="text-primary-foreground" />
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">{step.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{step.desc}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
