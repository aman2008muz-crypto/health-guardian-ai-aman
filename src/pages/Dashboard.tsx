import { useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, Heart, Trash2, Download, Share2, Clock, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n";
import { useWearableSimulation, type HistoryEntry } from "@/hooks/useAppStore";
import { EMERGENCY_FAQ } from "@/lib/symptoms";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import jsPDF from "jspdf";

interface DashboardProps {
  lang: string;
  history: HistoryEntry[];
  clearHistory: () => void;
}

export default function Dashboard({ lang, history, clearHistory }: DashboardProps) {
  const { heartRate, spO2 } = useWearableSimulation();
  const [faqOpen, setFaqOpen] = useState<number | null>(null);

  const chartData = history.slice(0, 10).reverse().map((h, i) => ({
    name: new Date(h.date).toLocaleDateString(),
    risk: h.result.riskLevel === "low" ? 1 : h.result.riskLevel === "medium" ? 2 : 3,
    confidence: h.result.confidence,
  }));

  const riskCounts = {
    low: history.filter(h => h.result.riskLevel === "low").length,
    medium: history.filter(h => h.result.riskLevel === "medium").length,
    high: history.filter(h => h.result.riskLevel === "high").length,
  };

  const barData = [
    { name: "Low", count: riskCounts.low, fill: "hsl(142 71% 45%)" },
    { name: "Medium", count: riskCounts.medium, fill: "hsl(38 92% 50%)" },
    { name: "High", count: riskCounts.high, fill: "hsl(0 84% 60%)" },
  ];

  const downloadReport = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text("LifeSaver AI - Health Report", 20, 20);
    doc.setFontSize(12);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 35);
    doc.text(`Total Analyses: ${history.length}`, 20, 45);
    doc.text(`Current Heart Rate: ${heartRate} BPM`, 20, 55);
    doc.text(`Current SpO2: ${spO2}%`, 20, 65);
    doc.text("", 20, 75);
    doc.text("Recent History:", 20, 85);
    history.slice(0, 10).forEach((h, i) => {
      const y = 95 + i * 15;
      if (y > 270) return;
      doc.text(`${new Date(h.date).toLocaleDateString()} - Risk: ${h.result.riskLevel.toUpperCase()} (${h.result.confidence}%) - ${h.symptoms.join(", ")}`, 20, y);
    });
    doc.text("Disclaimer: This is an AI-powered demo. Consult a doctor for real medical advice.", 20, 280);
    doc.save("lifesaver-health-report.pdf");
  };

  const shareResults = () => {
    const text = `LifeSaver AI Health Report\nTotal Analyses: ${history.length}\nLast Risk: ${history[0]?.result.riskLevel || "N/A"}\n\nCheck it out: ${window.location.origin}`;
    if (navigator.share) {
      navigator.share({ title: "LifeSaver AI Report", text });
    } else {
      navigator.clipboard.writeText(text);
      alert("Report link copied to clipboard!");
    }
  };

  return (
    <div className="min-h-screen pt-20 pb-24">
      <div className="container mx-auto px-4 max-w-5xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center justify-between mb-8">
            <h1 className="font-display text-3xl font-bold">{t("dashboard.title", lang)}</h1>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={downloadReport} className="gap-1.5">
                <Download className="h-3.5 w-3.5" /> PDF
              </Button>
              <Button variant="outline" size="sm" onClick={shareResults} className="gap-1.5">
                <Share2 className="h-3.5 w-3.5" /> Share
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="glass-card p-4 rounded-xl text-center">
              <Heart className="h-6 w-6 text-emergency mx-auto mb-2 animate-pulse-glow" />
              <p className="text-2xl font-display font-bold">{heartRate}</p>
              <p className="text-xs text-muted-foreground">Heart Rate (BPM)</p>
            </div>
            <div className="glass-card p-4 rounded-xl text-center">
              <Activity className="h-6 w-6 text-primary mx-auto mb-2" />
              <p className="text-2xl font-display font-bold">{spO2}%</p>
              <p className="text-xs text-muted-foreground">SpO2 Level</p>
            </div>
            <div className="glass-card p-4 rounded-xl text-center">
              <BarChart3 className="h-6 w-6 text-primary mx-auto mb-2" />
              <p className="text-2xl font-display font-bold">{history.length}</p>
              <p className="text-xs text-muted-foreground">Total Analyses</p>
            </div>
            <div className="glass-card p-4 rounded-xl text-center">
              <Clock className="h-6 w-6 text-warning mx-auto mb-2" />
              <p className="text-2xl font-display font-bold">
                {history[0] ? new Date(history[0].date).toLocaleDateString() : "N/A"}
              </p>
              <p className="text-xs text-muted-foreground">Last Check</p>
            </div>
          </div>

          {/* Charts */}
          {history.length > 0 && (
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <div className="glass-card p-6 rounded-xl">
                <h3 className="font-display font-semibold mb-4">Risk Trend</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 14% 18%)" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: "hsl(215 16% 55%)" }} />
                    <YAxis tick={{ fontSize: 10, fill: "hsl(215 16% 55%)" }} domain={[0, 3]} ticks={[1, 2, 3]} />
                    <Tooltip />
                    <Line type="monotone" dataKey="risk" stroke="hsl(210 100% 52%)" strokeWidth={2} dot={{ fill: "hsl(210 100% 52%)" }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="glass-card p-6 rounded-xl">
                <h3 className="font-display font-semibold mb-4">Risk Distribution</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={barData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 14% 18%)" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: "hsl(215 16% 55%)" }} />
                    <YAxis tick={{ fontSize: 10, fill: "hsl(215 16% 55%)" }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="hsl(210 100% 52%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* History */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-lg">Symptom History</h3>
              {history.length > 0 && (
                <Button variant="ghost" size="sm" onClick={clearHistory} className="text-emergency gap-1.5">
                  <Trash2 className="h-3.5 w-3.5" /> Clear
                </Button>
              )}
            </div>
            {history.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No analysis history yet. Analyze symptoms to see results here.</p>
            ) : (
              <div className="space-y-3">
                {history.slice(0, 10).map(h => (
                  <div key={h.id} className="glass-card p-4 rounded-xl flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{h.symptoms.join(", ")}</p>
                      <p className="text-xs text-muted-foreground">{new Date(h.date).toLocaleString()}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      h.result.riskLevel === "low" ? "bg-success/20 text-success" :
                      h.result.riskLevel === "medium" ? "bg-warning/20 text-warning" :
                      "bg-emergency/20 text-emergency"
                    }`}>
                      {h.result.riskLevel.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Emergency FAQ */}
          <div>
            <h3 className="font-display font-semibold text-lg mb-4">🚨 Emergency FAQ</h3>
            <div className="space-y-2">
              {EMERGENCY_FAQ.map((faq, i) => (
                <div key={i} className="glass-card rounded-xl overflow-hidden">
                  <button
                    onClick={() => setFaqOpen(faqOpen === i ? null : i)}
                    className="w-full text-left p-4 flex justify-between items-center hover:bg-accent/50 transition-colors"
                  >
                    <span className="font-medium text-sm">{faq.q}</span>
                    <span className="text-muted-foreground">{faqOpen === i ? "−" : "+"}</span>
                  </button>
                  {faqOpen === i && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: "auto" }}
                      className="px-4 pb-4 text-sm text-muted-foreground"
                    >
                      {faq.a}
                    </motion.div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
