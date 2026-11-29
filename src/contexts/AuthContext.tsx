import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { currentProfile, normalizeEmail, readDemo, writeDemo, type BirthDetails, type DemoProfile } from "@/lib/demoStore";

interface Auth {
  profile: DemoProfile | null;
  user: DemoProfile | null;
  signUp(name: string, email: string): string | undefined;
  signIn(email: string): string | undefined;
  signOut(): void;
  saveBirth(birth: BirthDetails): void;
}
const Context = createContext<Auth | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState(currentProfile);
  useEffect(() => {
    const sync = () => setProfile(currentProfile());
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const session = (p: DemoProfile | null) => { writeDemo("session", p?.email ?? ""); setProfile(p); };
  const accounts = () => readDemo<DemoProfile[]>("profiles", []);
  const signUp = (name: string, address: string) => {
    const email = normalizeEmail(address);
    if (!name.trim()) return "Enter your name.";
    if (accounts().some(p => p.email === email)) return "This email already has a demo profile. Sign in below.";
    const p = { id: crypto.randomUUID(), email, full_name: name.trim() };
    writeDemo("profiles", [...accounts(), p]);
    session(p);
  };
  const signIn = (email: string) => {
    const p = accounts().find(p => p.email === normalizeEmail(email));
    if (!p) return "No profile with this email exists in this browser. Create an account below.";
    session(p);
  };
  const saveBirth = (birth: BirthDetails) => {
    // Read the live session so this also works right after signUp() in the same handler.
    const current = currentProfile();
    if (!current) return;
    const updated = { ...current, birth };
    writeDemo("profiles", accounts().map(p => p.id === updated.id ? updated : p));
    setProfile(updated);
  };
  return <Context.Provider value={{ profile, user: profile, signUp, signIn, saveBirth, signOut: () => session(null) }}>{children}</Context.Provider>;
}
export function useAuth() {
  const auth = useContext(Context);
  if (!auth) throw new Error("Missing AuthProvider");
  return auth;
}
