import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, InfoCircle } from "iconsax-react";

export default function About() {
  const navigate = useNavigate();

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      <div className="flex items-center gap-2">
        <button onClick={() => navigate(-1)} className="p-1 rounded-lg active:bg-muted"><ArrowLeft size={20} /></button>
        <h2 className="text-lg font-extrabold text-foreground">About</h2>
      </div>

      <div className="flex flex-col items-center py-6">
        <div className="w-16 h-16 rounded-lg gradient-primary flex items-center justify-center mb-3">
          <span className="text-2xl font-extrabold text-primary-foreground">CR</span>
        </div>
        <h3 className="text-xl font-extrabold text-gradient-primary">CityReport</h3>
        <p className="text-xs text-muted-foreground">Version 1.0.0</p>
      </div>

      <Card className="rounded-lg">
        <CardContent className="p-4 space-y-3">
          <p className="text-sm text-foreground leading-relaxed">
            CityReport is a community-driven platform that empowers citizens to report local issues,
            track their resolution, and build a better community together.
          </p>
          <p className="text-sm text-foreground leading-relaxed">
            Our mission is to bridge the gap between citizens and local authorities,
            making it easier than ever to maintain and improve our shared spaces.
          </p>
        </CardContent>
      </Card>

      <Card className="rounded-lg">
        <CardContent className="p-4 space-y-2">
          <h4 className="text-sm font-bold text-foreground">Legal</h4>
          <button className="text-sm text-primary block">Terms of Service</button>
          <button className="text-sm text-primary block">Privacy Policy</button>
          <button className="text-sm text-primary block">Open Source Licenses</button>
        </CardContent>
      </Card>

      <p className="text-center text-[10px] text-muted-foreground">
        © 2026 CityReport. All rights reserved.
      </p>
    </div>
  );
}
