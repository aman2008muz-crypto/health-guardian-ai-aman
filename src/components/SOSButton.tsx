import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, X, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SOSButton() {
  const [expanded, setExpanded] = useState(false);

  const handleCall = () => {
    // Simulation
    alert("🚑 Ambulance call simulation: Emergency services have been notified!\nIn a real app this would dial your local emergency number.");
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="glass-card p-4 rounded-xl w-64 space-y-3"
          >
            <div className="flex items-center gap-2 text-emergency font-display font-bold">
              <AlertTriangle className="h-5 w-5" />
              Emergency Actions
            </div>
            <Button
              onClick={handleCall}
              className="w-full bg-emergency hover:bg-emergency/90 text-emergency-foreground gap-2"
            >
              <Phone className="h-4 w-4" />
              Call Ambulance (Simulation)
            </Button>
            <a href="tel:112">
              <Button variant="outline" className="w-full gap-2 border-emergency/30 text-emergency">
                <Phone className="h-4 w-4" />
                Dial 112 (Real)
              </Button>
            </a>
            <p className="text-xs text-muted-foreground">
              This is a simulation. In a real emergency, please call your local emergency number.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        onClick={() => setExpanded(!expanded)}
        className="h-14 w-14 rounded-full bg-emergency text-emergency-foreground flex items-center justify-center shadow-lg pulse-emergency"
        whileTap={{ scale: 0.9 }}
        title="SOS Emergency"
      >
        {expanded ? <X className="h-6 w-6" /> : (
          <span className="font-display font-bold text-sm">SOS</span>
        )}
      </motion.button>
    </div>
  );
}
