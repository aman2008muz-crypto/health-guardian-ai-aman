import { useState, useEffect, useCallback } from "react";
import type { AnalysisResult } from "@/lib/symptoms";

export interface EmergencyContact {
  name: string;
  phone: string;
}

export interface HistoryEntry {
  id: string;
  date: string;
  symptoms: string[];
  result: AnalysisResult;
}

export function useLanguage() {
  const [lang, setLang] = useState(() => localStorage.getItem("ls-lang") || "en");
  useEffect(() => { localStorage.setItem("ls-lang", lang); }, [lang]);
  return [lang, setLang] as const;
}

export function useTheme() {
  const [theme, setThemeState] = useState<"dark" | "light">(() => {
    return (localStorage.getItem("ls-theme") as "dark" | "light") || "dark";
  });
  useEffect(() => {
    localStorage.setItem("ls-theme", theme);
    document.documentElement.classList.toggle("light", theme === "light");
  }, [theme]);
  const toggleTheme = () => setThemeState(prev => prev === "dark" ? "light" : "dark");
  return { theme, toggleTheme };
}

export function useOnlineStatus() {
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);
  return online;
}

export function useGeolocation() {
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setAccuracy(pos.coords.accuracy);
        setError(null);
      },
      (err) => setError(err.message),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  useEffect(() => { requestLocation(); }, [requestLocation]);

  return { position, accuracy, error, requestLocation };
}

export function useEmergencyContacts() {
  const [contacts, setContacts] = useState<EmergencyContact[]>(() => {
    try { return JSON.parse(localStorage.getItem("ls-emergency-contacts") || "[]"); }
    catch { return []; }
  });
  useEffect(() => { localStorage.setItem("ls-emergency-contacts", JSON.stringify(contacts)); }, [contacts]);
  const addContact = (c: EmergencyContact) => setContacts(prev => [...prev, c]);
  const removeContact = (i: number) => setContacts(prev => prev.filter((_, idx) => idx !== i));
  return { contacts, addContact, removeContact };
}

export function useHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>(() => {
    try { return JSON.parse(localStorage.getItem("ls-history") || "[]"); }
    catch { return []; }
  });
  useEffect(() => { localStorage.setItem("ls-history", JSON.stringify(history)); }, [history]);
  const addEntry = (symptoms: string[], result: AnalysisResult) => {
    const entry: HistoryEntry = { id: crypto.randomUUID(), date: new Date().toISOString(), symptoms, result };
    setHistory(prev => [entry, ...prev].slice(0, 50));
  };
  const clearHistory = () => setHistory([]);
  return { history, addEntry, clearHistory };
}

export function useAccessibility() {
  const [largeText, setLargeText] = useState(() => localStorage.getItem("ls-large-text") === "true");
  useEffect(() => {
    localStorage.setItem("ls-large-text", String(largeText));
    document.documentElement.style.fontSize = largeText ? "120%" : "100%";
  }, [largeText]);
  return { largeText, toggleLargeText: () => setLargeText(p => !p) };
}

export function useWearableSimulation() {
  const [heartRate, setHeartRate] = useState(72);
  const [spO2, setSpO2] = useState(98);
  useEffect(() => {
    const interval = setInterval(() => {
      setHeartRate(prev => Math.max(55, Math.min(120, prev + (Math.random() - 0.5) * 6)));
      setSpO2(prev => Math.max(93, Math.min(100, prev + (Math.random() - 0.5) * 1.5)));
    }, 2000);
    return () => clearInterval(interval);
  }, []);
  return { heartRate: Math.round(heartRate), spO2: Math.round(spO2) };
}
