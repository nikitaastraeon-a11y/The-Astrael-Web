import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Copy, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";

interface UserRow {
  id: string;
  email: string;
  full_name: string;
  role: string;
  created_at: string;
  kundli_count?: number;
}

export default function AdminDashboard() {
  const { signOut } = useAuth();
  const [users, setUsers]         = useState<UserRow[]>([]);
  const [loading, setLoading]     = useState(true);
  const [copied, setCopied]       = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, email, full_name, role, created_at")
        .order("created_at", { ascending: false });

      if (!profiles) { setLoading(false); return; }

      // get kundli counts per user
      const { data: counts } = await supabase
        .from("kundlis")
        .select("user_id");

      const countMap: Record<string, number> = {};
      (counts ?? []).forEach((r: any) => {
        countMap[r.user_id] = (countMap[r.user_id] ?? 0) + 1;
      });

      setUsers(profiles.map((p: any) => ({ ...p, kundli_count: countMap[p.id] ?? 0 })));
      setLoading(false);
    };
    load();
  }, []);

  const copyEmails = () => {
    const emails = users.filter((u) => u.role === "user").map((u) => u.email).join(", ");
    navigator.clipboard.writeText(emails);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const totalUsers  = users.filter((u) => u.role === "user").length;
  const totalCharts = users.reduce((acc, u) => acc + (u.kundli_count ?? 0), 0);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-20 px-6 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header */}
          <div className="flex items-start justify-between mb-10 flex-wrap gap-4">
            <div>
              <p className="font-mono text-[10px] tracking-[0.28em] uppercase text-muted-foreground mb-1">
                Admin
              </p>
              <h1 className="font-tech text-4xl font-light text-foreground tracking-tight">
                Dashboard
              </h1>
            </div>
            <button
              onClick={signOut}
              className="font-mono text-[11px] tracking-[0.2em] uppercase text-muted-foreground hover:text-foreground transition-colors border border-border px-4 py-2"
            >
              Sign Out
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
            {[
              { label: "Total Users", value: totalUsers },
              { label: "Total Charts", value: totalCharts },
              { label: "Accounts", value: users.length },
            ].map((s) => (
              <div key={s.label} className="border border-border p-5">
                <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-muted-foreground mb-2">
                  {s.label}
                </p>
                <p className="font-tech text-4xl text-foreground">{s.value}</p>
              </div>
            ))}
          </div>

          {/* Copy emails CTA */}
          <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
            <h2 className="font-mono text-[11px] tracking-[0.25em] uppercase text-muted-foreground">
              All Users
            </h2>
            <button
              onClick={copyEmails}
              className="flex items-center gap-2 font-mono text-[11px] tracking-[0.15em] uppercase border border-border px-4 py-2 hover:bg-foreground hover:text-background transition-colors"
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? "Copied!" : "Copy All Emails"}
            </button>
          </div>

          {loading ? (
            <div className="flex items-center gap-2 py-10 text-muted-foreground">
              <Loader2 size={16} className="animate-spin" />
              <span className="font-mono text-sm">Loading…</span>
            </div>
          ) : (
            <div className="border border-border overflow-hidden">
              {/* Table header */}
              <div className="grid grid-cols-12 gap-4 px-4 py-2.5 bg-secondary/30 border-b border-border">
                {["Name", "Email", "Role", "Charts", "Joined"].map((h, i) => (
                  <p key={h} className={`font-mono text-[10px] tracking-[0.18em] uppercase text-muted-foreground ${
                    i === 0 ? "col-span-3" : i === 1 ? "col-span-4" : i === 4 ? "col-span-2" : "col-span-1"
                  }`}>
                    {h}
                  </p>
                ))}
              </div>

              {users.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <p className="font-mono text-sm text-muted-foreground">No users yet.</p>
                </div>
              ) : (
                users.map((u, i) => (
                  <motion.div
                    key={u.id}
                    className="grid grid-cols-12 gap-4 px-4 py-3.5 border-b border-border/50 last:border-0 hover:bg-secondary/20 transition-colors items-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                  >
                    <p className="font-mono text-sm text-foreground col-span-3 truncate">
                      {u.full_name || "—"}
                    </p>
                    <p className="font-mono text-[12px] text-muted-foreground col-span-4 truncate">
                      {u.email}
                    </p>
                    <p className="col-span-2">
                      <span className={`font-mono text-[10px] tracking-[0.15em] uppercase px-2 py-0.5 border ${
                        u.role === "admin"
                          ? "border-foreground/40 text-foreground"
                          : "border-border text-muted-foreground"
                      }`}>
                        {u.role}
                      </span>
                    </p>
                    <p className="font-mono text-sm text-muted-foreground col-span-1 text-center">
                      {u.kundli_count ?? 0}
                    </p>
                    <p className="font-mono text-[11px] text-muted-foreground/70 col-span-2">
                      {new Date(u.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                    </p>
                  </motion.div>
                ))
              )}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
