import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import AppShell from "@/components/layout/AppShell";
import Home from "@/pages/Home";
import MapView from "@/pages/MapView";
import Report from "@/pages/Report";
import ProfilePage from "@/pages/ProfilePage";
import ReportDetail from "@/pages/ReportDetail";
import Notifications from "@/pages/Notifications";
import Login from "@/pages/auth/Login";
import Signup from "@/pages/auth/Signup";
import ForgotPassword from "@/pages/auth/ForgotPassword";
import MyReports from "@/pages/menu/MyReports";
import CommunityFeed from "@/pages/menu/CommunityFeed";
import SavedReports from "@/pages/menu/SavedReports";
import Statistics from "@/pages/menu/Statistics";
import Leaderboard from "@/pages/menu/Leaderboard";
import Categories from "@/pages/menu/Categories";
import CategoryReports from "@/pages/menu/CategoryReports";
import NearbyReports from "@/pages/menu/NearbyReports";
import ReportHistory from "@/pages/menu/ReportHistory";
import NotificationSettings from "@/pages/menu/NotificationSettings";
import HelpSupport from "@/pages/menu/HelpSupport";
import HowItWorks from "@/pages/menu/HowItWorks";
import AppSettings from "@/pages/menu/AppSettings";
import ShareApp from "@/pages/menu/ShareApp";
import RateApp from "@/pages/menu/RateApp";
import About from "@/pages/menu/About";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AuthRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading...</div>;
  if (user) return <Navigate to="/" replace />;
  return <>{children}</>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Auth routes */}
            <Route path="/login" element={<AuthRoute><Login /></AuthRoute>} />
            <Route path="/signup" element={<AuthRoute><Signup /></AuthRoute>} />
            <Route path="/forgot-password" element={<AuthRoute><ForgotPassword /></AuthRoute>} />

            {/* Protected routes with app shell */}
            <Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
              <Route path="/" element={<Home />} />
              <Route path="/map" element={<MapView />} />
              <Route path="/report" element={<Report />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/my-reports" element={<MyReports />} />
              <Route path="/community" element={<CommunityFeed />} />
              <Route path="/saved" element={<SavedReports />} />
              <Route path="/statistics" element={<Statistics />} />
              <Route path="/leaderboard" element={<Leaderboard />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/category/:category" element={<CategoryReports />} />
              <Route path="/nearby" element={<NearbyReports />} />
              <Route path="/history" element={<ReportHistory />} />
              <Route path="/notification-settings" element={<NotificationSettings />} />
              <Route path="/help" element={<HelpSupport />} />
              <Route path="/how-it-works" element={<HowItWorks />} />
              <Route path="/settings" element={<AppSettings />} />
              <Route path="/share" element={<ShareApp />} />
              <Route path="/rate" element={<RateApp />} />
              <Route path="/about" element={<About />} />
            </Route>

            {/* Other protected routes */}
            <Route path="/report/:id" element={<ProtectedRoute><ReportDetail /></ProtectedRoute>} />
            <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
