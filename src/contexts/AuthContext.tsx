"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { currentProfile, normalizeEmail, readDemo, writeDemo, type BirthDetails, type DemoProfile } from "@/lib/demoStore";

interface Auth {
  profile: DemoProfile | null;
  user: DemoProfile | null;
  /** False until the browser's saved profile has been read (the server render has none). */
  ready: boolean;
  signUp(name: string, email: string): string | undefined;
  signIn(email: string): string | undefined;
  signOut(): void;
  saveBirth(birth: BirthDetails): void;
  updateName(name: string): string | undefined;
  /** Removes the profile, saved charts, saved people and unlocks from this browser. Order records stay. */
  deleteAccount(): void;
}
const Context = createContext<Auth | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  // Starts empty so the server render and the first client render match; the saved profile is read after mount.
  const [profile, setProfile] = useState<DemoProfile | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const sync = () => setProfile(currentProfile());
    sync();
    setReady(true);
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const session = (p: DemoProfile | null) => { writeDemo("session", p?.email ?? ""); setProfile(p); };
  const accounts = () => readDemo<DemoProfile[]>("profiles", []);
  const signUp = (name: string, address: string) => {
    const email = normalizeEmail(address);
    if (!name.trim()) return "Enter your name.";
    if (accounts().some(p => p.email === email)) return "An account with this email already exists on this device. Sign in below.";
    const p: DemoProfile = { id: crypto.randomUUID(), email, full_name: name.trim(), created_at: new Date().toISOString() };
    writeDemo("profiles", [...accounts(), p]);
    session(p);
  };
  const signIn = (email: string) => {
    const p = accounts().find(p => p.email === normalizeEmail(email));
    if (!p) return "We couldn’t find an account with this email on this device. Create one below.";
    session(p);
  };
  const update = (patch: Partial<DemoProfile>) => {
    // Read the live session so this also works right after signUp() in the same handler.
    const current = currentProfile();
    if (!current) return;
    const updated = { ...current, ...patch };
    writeDemo("profiles", accounts().map(p => p.id === updated.id ? updated : p));
    setProfile(updated);
  };
  const saveBirth = (birth: BirthDetails) => update({ birth });
  const updateName = (name: string) => {
    if (!name.trim()) return "Enter your name.";
    update({ full_name: name.trim() });
  };
  const deleteAccount = () => {
    const current = currentProfile();
    if (!current) return;
    writeDemo("profiles", accounts().filter(p => p.id !== current.id));
    for (const key of ["kundli.", "unlocked.", "people."]) localStorage.removeItem("the-astrael.demo.v1." + key + current.id);
    writeDemo("checkout-draft", null);
    session(null);
  };
  return <Context.Provider value={{ profile, user: profile, ready, signUp, signIn, saveBirth, updateName, deleteAccount, signOut: () => session(null) }}>{children}</Context.Provider>;
}
export function useAuth() {
  const auth = useContext(Context);
  if (!auth) throw new Error("Missing AuthProvider");
  return auth;
}
