import { WifiOff } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { t } from "@/lib/i18n";

export default function OfflineBanner({ online, lang }: { online: boolean; lang: string }) {
  return (
    <AnimatePresence>
      {!online && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="fixed top-16 left-0 right-0 z-40 bg-warning text-warning-foreground px-4 py-2 flex items-center justify-center gap-2 text-sm font-medium"
        >
          <WifiOff className="h-4 w-4" />
          {t("offline.warning", lang)}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
