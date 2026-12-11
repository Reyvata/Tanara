import { GrownupDashboard } from "@/components/GrownupDashboard";

// NOTE (Phase 1): this route is reached through the ParentGate from the UI, but
// the URL itself is not yet protected. Add real parent auth (Supabase) + a
// server check before shipping anything sensitive here.
export default function GrownupPage() {
  return <GrownupDashboard />;
}
