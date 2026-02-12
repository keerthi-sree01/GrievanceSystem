import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Sms, ArrowLeft } from "iconsax-react";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const { resetPassword } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await resetPassword(email);
      setSent(true);
      toast.success("Password reset link sent to your email");
    } catch (err: any) {
      toast.error(err.message || "Failed to send reset link");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center px-6 bg-background max-w-[430px] mx-auto">
      <Link to="/login" className="flex items-center gap-1 text-sm text-muted-foreground mb-8">
        <ArrowLeft size={18} /> Back to login
      </Link>

      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-foreground mb-1">Reset Password</h1>
        <p className="text-muted-foreground text-sm">Enter your email to receive a reset link</p>
      </div>

      {sent ? (
        <div className="rounded-lg bg-accent p-4 text-center">
          <p className="text-sm text-accent-foreground font-medium">Check your email for the reset link!</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Sms size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-10 rounded-lg" required />
          </div>
          <Button type="submit" disabled={loading} className="w-full gradient-primary text-primary-foreground font-bold rounded-lg h-12">
            {loading ? "Sending..." : "Send Reset Link"}
          </Button>
        </form>
      )}
    </div>
  );
}
