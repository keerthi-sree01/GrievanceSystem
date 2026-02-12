import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Star1 } from "iconsax-react";
import { toast } from "sonner";

export default function RateApp() {
  const navigate = useNavigate();
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    setSubmitted(true);
    toast.success("Thank you for your feedback!");
  };

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      <div className="flex items-center gap-2">
        <button onClick={() => navigate(-1)} className="p-1 rounded-lg active:bg-muted"><ArrowLeft size={20} /></button>
        <h2 className="text-lg font-extrabold text-foreground">Rate the App</h2>
      </div>

      {submitted ? (
        <div className="flex flex-col items-center py-16">
          <Star1 size={48} variant="Bold" className="text-warning mb-3" />
          <h3 className="text-lg font-bold text-foreground">Thank You!</h3>
          <p className="text-sm text-muted-foreground text-center mt-1">Your feedback helps us improve CityReport for everyone.</p>
        </div>
      ) : (
        <>
          <div className="flex flex-col items-center py-6">
            <p className="text-sm text-muted-foreground mb-3">How would you rate CityReport?</p>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button key={star} onClick={() => setRating(star)} className="p-1">
                  <Star1 size={32} variant={star <= rating ? "Bold" : "Outline"} className={star <= rating ? "text-warning" : "text-muted-foreground"} />
                </button>
              ))}
            </div>
          </div>

          <Card className="rounded-lg">
            <CardContent className="p-4">
              <textarea
                placeholder="Tell us more (optional)..."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                className="w-full h-24 rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </CardContent>
          </Card>

          <Button onClick={handleSubmit} disabled={rating === 0} className="w-full gradient-primary text-primary-foreground font-bold rounded-lg h-12">
            Submit Rating
          </Button>
        </>
      )}
    </div>
  );
}
