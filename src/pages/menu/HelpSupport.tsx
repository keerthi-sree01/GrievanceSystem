import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, MessageQuestion, Sms, Call } from "iconsax-react";

const faqs = [
  { q: "How do I submit a report?", a: "Tap the Report tab in the bottom navigation, select a category, fill in the details, add photos, and submit." },
  { q: "How do I track my report?", a: "Go to My Reports from the menu to see all your submitted reports and their current status." },
  { q: "Can I edit my report after submitting?", a: "Currently, reports cannot be edited after submission. You can delete and create a new one." },
  { q: "What does upvoting do?", a: "Upvoting confirms that others see the same issue, helping prioritize it for resolution." },
  { q: "How is my location used?", a: "Your location is used to tag reports and show nearby issues. It's never shared without your consent." },
];

export default function HelpSupport() {
  const navigate = useNavigate();

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      <div className="flex items-center gap-2">
        <button onClick={() => navigate(-1)} className="p-1 rounded-lg active:bg-muted"><ArrowLeft size={20} /></button>
        <h2 className="text-lg font-extrabold text-foreground">Help & Support</h2>
      </div>

      <div className="space-y-2">
        {faqs.map((faq, i) => (
          <Card key={i} className="rounded-lg">
            <CardContent className="p-4">
              <p className="text-sm font-semibold text-foreground mb-1">{faq.q}</p>
              <p className="text-xs text-muted-foreground">{faq.a}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="rounded-lg">
        <CardContent className="p-4 space-y-3">
          <h3 className="text-sm font-bold text-foreground">Contact Us</h3>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Sms size={16} className="text-primary" /> support@cityreport.app
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Call size={16} className="text-primary" /> +1 (800) 123-4567
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
