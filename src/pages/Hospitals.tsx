import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { MapPin, Navigation, Star, StarOff, Phone, Loader2, Crosshair } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { t } from "@/lib/i18n";
import { useGeolocation } from "@/hooks/useAppStore";
import HospitalsLeafletMap from "@/components/hospitals/HospitalsLeafletMap";

interface Hospital {
  id: number;
  name: string;
  lat: number;
  lng: number;
  type: string;
  distance?: number;
  phone?: string;
}

function calcDistance(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

interface HospitalsProps {
  lang: string;
}

export default function Hospitals({ lang }: HospitalsProps) {
  const { position, accuracy, error: geoError, requestLocation } = useGeolocation();
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<"all" | "hospital" | "clinic" | "pharmacy">("all");
  const [favorites, setFavorites] = useState<number[]>(() => {
    try { return JSON.parse(localStorage.getItem("ls-fav-hospitals") || "[]"); }
    catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem("ls-fav-hospitals", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    if (!position) return;
    setLoading(true);
    const query = `
      [out:json][timeout:10];
      (
        node["amenity"="hospital"](around:5000,${position.lat},${position.lng});
        node["amenity"="clinic"](around:5000,${position.lat},${position.lng});
        node["amenity"="pharmacy"](around:5000,${position.lat},${position.lng});
      );
      out body 30;
    `;
    fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`)
      .then(r => r.json())
      .then(data => {
        const results: Hospital[] = data.elements.map((el: any) => ({
          id: el.id,
          name: el.tags?.name || el.tags?.amenity || "Unknown",
          lat: el.lat,
          lng: el.lon,
          type: el.tags?.amenity || "hospital",
          phone: el.tags?.phone,
          distance: calcDistance(position.lat, position.lng, el.lat, el.lon),
        }));
        results.sort((a, b) => (a.distance || 0) - (b.distance || 0));
        setHospitals(results);
      })
      .catch(() => setHospitals([]))
      .finally(() => setLoading(false));
  }, [position]);

  const toggleFav = (id: number) => {
    setFavorites(prev => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]);
  };

  const filtered = filter === "all" ? hospitals : hospitals.filter(h => h.type === filter);

  return (
    <div className="min-h-screen pt-20 pb-24">
      <div className="container mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="font-display text-3xl font-bold">{t("hospitals.title", lang)}</h1>
              {accuracy && (
                <p className="text-xs text-muted-foreground mt-1">
                  <Crosshair className="h-3 w-3 inline mr-1" />
                  Location accuracy: ±{Math.round(accuracy)}m
                </p>
              )}
            </div>
            <Button variant="outline" size="sm" onClick={requestLocation} className="gap-1.5">
              <Navigation className="h-3.5 w-3.5" />
              Refresh
            </Button>
          </div>

          {geoError && (
            <div className="mb-6 p-4 rounded-xl border border-warning/30 bg-warning/10 text-warning text-sm">
              📍 {geoError}. Please enable location access.
            </div>
          )}

          <div className="flex gap-2 mb-6 flex-wrap">
            {(["all", "hospital", "clinic", "pharmacy"] as const).map(f => (
              <Button
                key={f}
                variant={filter === f ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter(f)}
                className="capitalize"
              >
                {f === "all" ? "All" : f}
              </Button>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="h-[400px] lg:h-[600px] rounded-xl overflow-hidden border border-border">
              {position ? (
                <HospitalsLeafletMap position={position} hospitals={filtered} />
              ) : (
                <div className="h-full flex items-center justify-center bg-card">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              )}
            </div>

            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              {loading && Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-24 rounded-xl" />
              ))}
              {!loading && filtered.length === 0 && (
                <p className="text-muted-foreground text-center py-8">No hospitals found nearby.</p>
              )}
              {!loading && filtered.map(h => (
                <motion.div
                  key={h.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="glass-card p-4 rounded-xl flex items-start justify-between gap-3"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-primary shrink-0" />
                      <h3 className="font-medium text-sm truncate">{h.name}</h3>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 capitalize">{h.type} • {h.distance?.toFixed(1)} km</p>
                    {h.phone && (
                      <a href={`tel:${h.phone}`} className="text-xs text-primary flex items-center gap-1 mt-1">
                        <Phone className="h-3 w-3" /> {h.phone}
                      </a>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => toggleFav(h.id)}>
                      {favorites.includes(h.id)
                        ? <Star className="h-4 w-4 text-warning" fill="currentColor" />
                        : <StarOff className="h-4 w-4 text-muted-foreground" />}
                    </Button>
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button variant="outline" size="sm" className="gap-1 text-xs">
                        <Navigation className="h-3 w-3" />
                        Directions
                      </Button>
                    </a>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
