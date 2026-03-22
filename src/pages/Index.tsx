import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Activity, MapPin, Heart, Shield, Brain, Zap, Clock, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n";
import { HEALTH_TIPS } from "@/lib/symptoms";
import { useWearableSimulation } from "@/hooks/useAppStore";

interface IndexProps {
  lang: string;
}

const FEATURES = [
  { icon: Brain, title: "AI Symptom Analysis", desc: "Advanced NLP-powered analysis of your symptoms with risk prediction." },
  { icon: MapPin, title: "Hospital Finder", desc: "Real-time nearby hospital detection with maps and directions." },
  { icon: Shield, title: "Risk Prediction", desc: "ML-based risk level assessment: Low, Medium, or High." },
  { icon: Zap, title: "Instant Response", desc: "Get emergency guidance in seconds, not minutes." },
  { icon: Clock, title: "24/7 Available", desc: "Always-on health awareness system, works offline too." },
  { icon: Users, title: "Multi-Language", desc: "Available in English and Hindi for wider accessibility." },
];

export default function Index({ lang }: IndexProps) {
  const { heartRate, spO2 } = useWearableSimulation();
  const randomTip = HEALTH_TIPS[Math.floor(Math.random() * HEALTH_TIPS.length)];

  return (
    <div className="min-h-screen pt-16">
      {/* Hero */}
      <section className="relative overflow-hidden py-20 md:py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-emergency/5" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-emergency/5 rounded-full blur-3xl" />

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="inline-flex items-center gap-2 glass-card px-4 py-2 rounded-full mb-6"
            >
              <Heart className="h-4 w-4 text-emergency" fill="currentColor" />
              <span className="text-sm font-medium text-muted-foreground">AI-Powered Emergency Health System</span>
            </motion.div>

            <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
              <span className="gradient-text">{t("hero.tagline", lang)}</span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              {t("hero.subtitle", lang)}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/symptoms">
                <Button size="lg" className="gap-2 glow-blue text-base px-8">
                  <Activity className="h-5 w-5" />
                  {t("nav.symptoms", lang)}
                </Button>
              </Link>
              <Link to="/hospitals">
                <Button size="lg" variant="outline" className="gap-2 text-base px-8">
                  <MapPin className="h-5 w-5" />
                  {t("nav.hospitals", lang)}
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Wearable simulation card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mt-16 max-w-sm mx-auto glass-card p-6 rounded-2xl"
          >
            <p className="text-xs text-muted-foreground mb-3 font-medium uppercase tracking-wider">Live Wearable Simulation</p>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <Heart className="h-6 w-6 text-emergency mx-auto mb-1 animate-pulse-glow" />
                <p className="text-2xl font-display font-bold">{heartRate}</p>
                <p className="text-xs text-muted-foreground">BPM</p>
              </div>
              <div className="text-center">
                <Activity className="h-6 w-6 text-primary mx-auto mb-1" />
                <p className="text-2xl font-display font-bold">{spO2}%</p>
                <p className="text-xs text-muted-foreground">SpO2</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 container mx-auto px-4">
        <motion.h2
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="font-display text-3xl md:text-4xl font-bold text-center mb-12"
        >
          Powerful <span className="gradient-text">Features</span>
        </motion.h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-6 rounded-xl hover:border-primary/30 transition-colors group"
            >
              <f.icon className="h-10 w-10 text-primary mb-4 group-hover:scale-110 transition-transform" />
              <h3 className="font-display font-semibold text-lg mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Health Tip */}
      <section className="py-12 container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="glass-card p-8 rounded-2xl text-center max-w-2xl mx-auto"
        >
          <p className="text-xs text-primary font-medium uppercase tracking-wider mb-2">💡 Daily Health Tip</p>
          <p className="text-lg font-medium">{randomTip}</p>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border/50">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>LifeSaver AI — Emergency Health Awareness System</p>
          <p className="mt-1">⚠️ This is a demo application. Always consult a medical professional for health emergencies.</p>
        </div>
      </footer>
    </div>
  );
}
