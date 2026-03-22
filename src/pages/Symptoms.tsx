import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, Send, Volume2, X, AlertTriangle, Shield, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Skeleton } from "@/components/ui/skeleton";
import { t } from "@/lib/i18n";
import { COMMON_SYMPTOMS, QUICK_SYMPTOMS, type AnalysisResult, type RiskLevel } from "@/lib/symptoms";
import { supabase } from "@/integrations/supabase/client";

interface SymptomsProps {
  lang: string;
  onResult?: (symptoms: string[], result: AnalysisResult) => void;
}

export default function Symptoms({ lang, onResult }: SymptomsProps) {
  const [input, setInput] = useState("");
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [severity, setSeverity] = useState(5);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [panicMode, setPanicMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  // Autocomplete
  useEffect(() => {
    if (input.length < 2) { setSuggestions([]); return; }
    const filtered = COMMON_SYMPTOMS.filter(s =>
      s.toLowerCase().includes(input.toLowerCase()) && !selectedSymptoms.includes(s)
    ).slice(0, 5);
    setSuggestions(filtered);
  }, [input, selectedSymptoms]);

  // Voice input
  const toggleVoice = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { setError("Speech recognition not supported in this browser"); return; }
    const recognition = new SR();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = lang === "hi" ? "hi-IN" : "en-US";
    recognition.onresult = (e: any) => {
      const text = e.results[0][0].transcript;
      setInput(prev => prev ? `${prev}, ${text}` : text);
    };
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  const addSymptom = (s: string) => {
    if (!selectedSymptoms.includes(s)) setSelectedSymptoms(prev => [...prev, s]);
    setInput("");
    setSuggestions([]);
  };

  const removeSymptom = (s: string) => {
    setSelectedSymptoms(prev => prev.filter(x => x !== s));
  };

  // Voice playback
  const speakResult = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === "hi" ? "hi-IN" : "en-US";
    speechSynthesis.speak(utterance);
  };

  const analyze = async () => {
    const allSymptoms = [...selectedSymptoms];
    if (input.trim()) allSymptoms.push(input.trim());
    if (allSymptoms.length === 0) return;

    setIsAnalyzing(true);
    setError(null);
    setResult(null);
    setPanicMode(false);

    try {
      const { data, error: fnError } = await supabase.functions.invoke("analyze-symptoms", {
        body: { symptoms: allSymptoms, severity, language: lang },
      });

      if (fnError) throw fnError;
      if (data?.error) throw new Error(data.error);

      const analysisResult: AnalysisResult = data;
      setResult(analysisResult);
      onResult?.(allSymptoms, analysisResult);

      if (analysisResult.riskLevel === "high") {
        setPanicMode(true);
        setTimeout(() => setPanicMode(false), 5000);
      }
    } catch (err: any) {
      setError(err.message || "Analysis failed. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const riskColors: Record<RiskLevel, string> = {
    low: "text-success border-success/30 bg-success/10",
    medium: "text-warning border-warning/30 bg-warning/10",
    high: "text-emergency border-emergency/30 bg-emergency/10",
  };

  const riskIcons: Record<RiskLevel, any> = {
    low: Shield,
    medium: AlertTriangle,
    high: AlertTriangle,
  };

  return (
    <div className="min-h-screen pt-20 pb-24">
      {/* Panic mode overlay */}
      <AnimatePresence>
        {panicMode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-emergency/20 backdrop-blur-sm flex items-center justify-center"
            onClick={() => setPanicMode(false)}
          >
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ repeat: Infinity, duration: 1 }}
              className="glass-card p-8 rounded-2xl border-2 border-emergency text-center max-w-md glow-red"
            >
              <AlertTriangle className="h-16 w-16 text-emergency mx-auto mb-4" />
              <h2 className="font-display text-2xl font-bold text-emergency mb-2">⚠️ HIGH RISK DETECTED</h2>
              <p className="text-foreground">Please seek immediate medical attention or call emergency services.</p>
              <Button onClick={() => setPanicMode(false)} className="mt-4 bg-emergency hover:bg-emergency/90">
                Dismiss
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="container mx-auto px-4 max-w-3xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-3xl font-bold mb-2">{t("symptoms.title", lang)}</h1>
          <p className="text-muted-foreground mb-8">Describe your symptoms and get an AI-powered risk assessment.</p>

          {/* Quick symptom chips */}
          <div className="mb-6">
            <p className="text-sm font-medium mb-3 text-muted-foreground">{t("symptoms.quick", lang)}</p>
            <div className="flex flex-wrap gap-2">
              {QUICK_SYMPTOMS.map(s => (
                <button
                  key={s.value}
                  onClick={() => addSymptom(s.value)}
                  className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                    selectedSymptoms.includes(s.value)
                      ? "bg-primary text-primary-foreground border-primary"
                      : "glass-card hover:border-primary/50"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Selected symptoms */}
          {selectedSymptoms.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-2">
              {selectedSymptoms.map(s => (
                <span key={s} className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/20 text-primary text-sm">
                  {s}
                  <button onClick={() => removeSymptom(s)}><X className="h-3 w-3" /></button>
                </span>
              ))}
            </div>
          )}

          {/* Text input with autocomplete */}
          <div className="relative mb-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter" && input.trim()) addSymptom(input.trim()); }}
                  placeholder={t("symptoms.placeholder", lang)}
                  className="w-full h-12 rounded-xl border border-input bg-card px-4 pr-10 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
                {suggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 glass-card rounded-xl border border-border overflow-hidden z-10">
                    {suggestions.map(s => (
                      <button
                        key={s}
                        onClick={() => addSymptom(s)}
                        className="w-full text-left px-4 py-2 hover:bg-accent text-sm transition-colors"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={toggleVoice}
                className={`h-12 w-12 rounded-xl ${isListening ? "border-emergency text-emergency" : ""}`}
              >
                {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
              </Button>
            </div>
          </div>

          {/* Severity slider */}
          <div className="mb-8 glass-card p-4 rounded-xl">
            <div className="flex justify-between items-center mb-3">
              <p className="text-sm font-medium">Symptom Severity</p>
              <span className={`text-sm font-bold ${severity <= 3 ? "text-success" : severity <= 6 ? "text-warning" : "text-emergency"}`}>
                {severity}/10
              </span>
            </div>
            <Slider value={[severity]} onValueChange={v => setSeverity(v[0])} min={1} max={10} step={1} />
          </div>

          {/* Analyze button */}
          <Button
            onClick={analyze}
            disabled={isAnalyzing || (selectedSymptoms.length === 0 && !input.trim())}
            className="w-full h-12 text-base gap-2 glow-blue"
            size="lg"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5" />
                {t("symptoms.analyze", lang)}
              </>
            )}
          </Button>

          {/* Error */}
          {error && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 p-4 rounded-xl border border-emergency/30 bg-emergency/10 text-emergency">
              <p className="text-sm">{error}</p>
              <Button variant="outline" size="sm" onClick={analyze} className="mt-2 border-emergency/30">
                {t("common.retry", lang)}
              </Button>
            </motion.div>
          )}

          {/* Loading skeleton */}
          {isAnalyzing && (
            <div className="mt-8 space-y-4">
              <Skeleton className="h-32 w-full rounded-xl" />
              <Skeleton className="h-20 w-full rounded-xl" />
            </div>
          )}

          {/* Result */}
          {result && !isAnalyzing && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 space-y-4"
            >
              {/* Risk level card */}
              <div className={`p-6 rounded-xl border-2 ${riskColors[result.riskLevel]}`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {(() => { const Icon = riskIcons[result.riskLevel]; return <Icon className="h-8 w-8" />; })()}
                    <div>
                      <h3 className="font-display text-xl font-bold">{t(`risk.${result.riskLevel}`, lang)}</h3>
                      <p className="text-sm opacity-80">AI Confidence: {result.confidence}%</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => speakResult(`Risk level: ${result.riskLevel}. ${result.explanation}`)}>
                    <Volume2 className="h-5 w-5" />
                  </Button>
                </div>
              </div>

              {/* Explanation */}
              <div className="glass-card p-6 rounded-xl">
                <h4 className="font-display font-semibold mb-2 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  AI Explanation
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{result.explanation}</p>
              </div>

              {/* Extracted symptoms */}
              {result.extractedSymptoms.length > 0 && (
                <div className="glass-card p-6 rounded-xl">
                  <h4 className="font-display font-semibold mb-3">Detected Symptoms</h4>
                  <div className="flex flex-wrap gap-2">
                    {result.extractedSymptoms.map(s => (
                      <span key={s} className="px-3 py-1 rounded-full bg-primary/20 text-primary text-sm">{s}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommendations */}
              {result.recommendations.length > 0 && (
                <div className="glass-card p-6 rounded-xl">
                  <h4 className="font-display font-semibold mb-3">Recommendations</h4>
                  <ul className="space-y-2">
                    {result.recommendations.map((r, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <span className="text-primary mt-0.5">•</span>
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
