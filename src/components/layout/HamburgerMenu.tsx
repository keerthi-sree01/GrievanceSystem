import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  DocumentText1,
  People,
  Save2,
  Chart,
  Cup,
  Category2,
  Location,
  ArchiveBook,
  NotificationBing,
  MessageQuestion,
  InfoCircle,
  Setting2,
  Share,
  Star1,
  Logout,
} from "iconsax-react";

interface HamburgerMenuProps {
  open: boolean;
  onClose: () => void;
}

const menuItems = [
  { label: "My Reports", icon: DocumentText1, path: "/my-reports" },
  { label: "Community Feed", icon: People, path: "/community" },
  { label: "Saved Reports", icon: Save2, path: "/saved" },
  { label: "Statistics", icon: Chart, path: "/statistics" },
  { label: "Leaderboard", icon: Cup, path: "/leaderboard" },
  { label: "Categories", icon: Category2, path: "/categories" },
  { label: "Nearby Reports", icon: Location, path: "/nearby" },
  { label: "Report History", icon: ArchiveBook, path: "/history" },
  { divider: true },
  { label: "Notifications Settings", icon: NotificationBing, path: "/notification-settings" },
  { label: "Help & Support", icon: MessageQuestion, path: "/help" },
  { label: "How It Works", icon: InfoCircle, path: "/how-it-works" },
  { label: "App Settings", icon: Setting2, path: "/settings" },
  { label: "Share the App", icon: Share, path: "/share" },
  { label: "Rate the App", icon: Star1, path: "/rate" },
  { label: "About", icon: InfoCircle, path: "/about" },
];

export default function HamburgerMenu({ open, onClose }: HamburgerMenuProps) {
  const navigate = useNavigate();
  const { signOut } = useAuth();

  const handleNav = (path: string) => {
    onClose();
    navigate(path);
  };

  const handleLogout = async () => {
    onClose();
    await signOut();
  };

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent side="left" className="w-[280px] p-0 overflow-y-auto">
        <SheetHeader className="p-4 pb-2 border-b border-border">
          <SheetTitle className="text-left text-lg font-extrabold text-gradient-primary">CityReport</SheetTitle>
        </SheetHeader>
        <div className="flex flex-col py-2">
          {menuItems.map((item, i) => {
            if ("divider" in item) {
              return <div key={i} className="h-px bg-border my-2 mx-4" />;
            }
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => handleNav(item.path!)}
                className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-foreground active:bg-muted transition-colors text-left"
              >
                <Icon size={20} variant="Outline" className="text-muted-foreground shrink-0" />
                {item.label}
              </button>
            );
          })}
          <div className="h-px bg-border my-2 mx-4" />
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-destructive active:bg-muted transition-colors text-left"
          >
            <Logout size={20} variant="Outline" className="text-destructive shrink-0" />
            Log Out
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
