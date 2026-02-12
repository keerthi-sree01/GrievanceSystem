import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { Camera, Edit2 } from "iconsax-react";

interface Profile {
  id: string;
  full_name: string | null;
  display_name: string | null;
  avatar_url: string | null;
  phone: string | null;
  bio: string | null;
  address: string | null;
  area: string | null;
}

export default function ProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ full_name: "", display_name: "", phone: "", bio: "", address: "", area: "" });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("*").eq("user_id", user.id).single().then(({ data }) => {
      if (data) {
        setProfile(data as Profile);
        setForm({ full_name: data.full_name || "", display_name: data.display_name || "", phone: data.phone || "", bio: data.bio || "", address: data.address || "", area: data.area || "" });
      }
    });
  }, [user]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploading(true);
    const path = `${user.id}/avatar-${Date.now()}`;
    const { error } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
    if (!error) {
      const { data: urlData } = supabase.storage.from("avatars").getPublicUrl(path);
      await supabase.from("profiles").update({ avatar_url: urlData.publicUrl }).eq("user_id", user.id);
      setProfile((p) => p ? { ...p, avatar_url: urlData.publicUrl } : p);
      toast.success("Avatar updated!");
    } else {
      toast.error("Failed to upload avatar");
    }
    setUploading(false);
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from("profiles").update(form).eq("user_id", user.id);
    if (error) {
      toast.error("Failed to save");
    } else {
      setProfile((p) => p ? { ...p, ...form } : p);
      setEditing(false);
      toast.success("Profile updated!");
    }
    setSaving(false);
  };

  if (!profile) return <div className="p-4 text-center text-muted-foreground">Loading...</div>;

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      {/* Avatar */}
      <div className="flex flex-col items-center gap-2">
        <div className="relative">
          <div className="w-20 h-20 rounded-full bg-muted overflow-hidden border-2 border-primary">
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-primary">
                {(profile.display_name || profile.full_name || "U")[0].toUpperCase()}
              </div>
            )}
          </div>
          <label className="absolute bottom-0 right-0 w-7 h-7 rounded-full gradient-primary flex items-center justify-center cursor-pointer">
            <Camera size={14} className="text-primary-foreground" />
            <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
          </label>
        </div>
        <h2 className="text-lg font-extrabold text-foreground">{profile.display_name || profile.full_name || "User"}</h2>
        <p className="text-xs text-muted-foreground">{user?.email}</p>
      </div>

      {/* Info */}
      <Card className="rounded-lg">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground">Profile Info</h3>
            <button onClick={() => setEditing(!editing)} className="text-primary">
              <Edit2 size={18} />
            </button>
          </div>

          {editing ? (
            <div className="space-y-3">
              <Input placeholder="Full Name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="rounded-lg" />
              <Input placeholder="Display Name" value={form.display_name} onChange={(e) => setForm({ ...form, display_name: e.target.value })} className="rounded-lg" />
              <Input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="rounded-lg" />
              <textarea
                placeholder="Bio"
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                className="w-full h-16 rounded-lg border border-input bg-background px-3 py-2 text-sm resize-none"
              />
              <Input placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="rounded-lg" />
              <Input placeholder="Area" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className="rounded-lg" />
              <Button onClick={handleSave} disabled={saving} className="w-full gradient-primary text-primary-foreground font-bold rounded-lg">
                {saving ? "Saving..." : "Save"}
              </Button>
            </div>
          ) : (
            <div className="space-y-2 text-sm">
              {[
                { label: "Name", value: profile.full_name },
                { label: "Display", value: profile.display_name },
                { label: "Phone", value: profile.phone },
                { label: "Bio", value: profile.bio },
                { label: "Address", value: profile.address },
                { label: "Area", value: profile.area },
              ].map((item) => (
                <div key={item.label} className="flex justify-between">
                  <span className="text-muted-foreground">{item.label}</span>
                  <span className="text-foreground font-medium">{item.value || "—"}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
