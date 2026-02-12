import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Share, Copy } from "iconsax-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function ShareApp() {
  const navigate = useNavigate();

  const shareUrl = window.location.origin;

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({ title: "CityReport", text: "Report local issues in your community!", url: shareUrl });
    } else {
      handleCopy();
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    toast.success("Link copied to clipboard!");
  };

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      <div className="flex items-center gap-2">
        <button onClick={() => navigate(-1)} className="p-1 rounded-lg active:bg-muted"><ArrowLeft size={20} /></button>
        <h2 className="text-lg font-extrabold text-foreground">Share the App</h2>
      </div>

      <div className="flex flex-col items-center py-8">
        <div className="w-16 h-16 rounded-lg gradient-primary flex items-center justify-center mb-4">
          <Share size={32} variant="Bold" className="text-primary-foreground" />
        </div>
        <h3 className="text-lg font-bold text-foreground mb-1">Invite Your Community</h3>
        <p className="text-sm text-muted-foreground text-center">Share CityReport with your neighbors and friends to build a better community together.</p>
      </div>

      <Card className="rounded-lg">
        <CardContent className="p-3 flex items-center gap-2">
          <span className="text-xs text-muted-foreground flex-1 truncate">{shareUrl}</span>
          <button onClick={handleCopy} className="p-2 rounded-lg active:bg-muted">
            <Copy size={18} className="text-primary" />
          </button>
        </CardContent>
      </Card>

      <Button onClick={handleShare} className="w-full gradient-primary text-primary-foreground font-bold rounded-lg h-12">
        <Share size={18} /> Share Now
      </Button>
    </div>
  );
}
