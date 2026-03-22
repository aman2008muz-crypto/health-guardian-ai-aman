// Force redeploy v2
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { symptoms, severity, language } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const systemPrompt = `You are a medical AI assistant for LifeSaver AI, an emergency health awareness system.
Analyze the provided symptoms and severity level to assess health risk.

You MUST respond using the following JSON tool call format. Do not add any extra text.

Severity scale: 1-10 (provided by user).

Rules:
- Extract individual symptoms from the input
- Assess risk as "low", "medium", or "high"
- Provide confidence percentage (0-100)
- Give a clear explanation
- List 3-5 actionable recommendations
- Always include a disclaimer about consulting a real doctor
${language === "hi" ? "- Respond in Hindi" : "- Respond in English"}`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Symptoms: ${symptoms.join(", ")}. Severity: ${severity}/10.` },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "provide_risk_assessment",
              description: "Provide a structured risk assessment for the given symptoms",
              parameters: {
                type: "object",
                properties: {
                  riskLevel: { type: "string", enum: ["low", "medium", "high"] },
                  confidence: { type: "number", minimum: 0, maximum: 100 },
                  explanation: { type: "string" },
                  recommendations: { type: "array", items: { type: "string" } },
                  extractedSymptoms: { type: "array", items: { type: "string" } },
                },
                required: ["riskLevel", "confidence", "explanation", "recommendations", "extractedSymptoms"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "provide_risk_assessment" } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited. Please try again in a moment." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI error:", response.status, t);
      throw new Error("AI analysis failed");
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall) throw new Error("No tool call in response");

    const result = JSON.parse(toolCall.function.arguments);

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("analyze-symptoms error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
