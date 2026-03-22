export const COMMON_SYMPTOMS = [
  "Headache", "Fever", "Cough", "Chest Pain", "Shortness of Breath",
  "Dizziness", "Nausea", "Vomiting", "Abdominal Pain", "Back Pain",
  "Fatigue", "Sore Throat", "Runny Nose", "Body Aches", "Joint Pain",
  "Rash", "Blurred Vision", "Numbness", "Swelling", "Palpitations",
  "Difficulty Swallowing", "Loss of Appetite", "Diarrhea", "Constipation",
  "Muscle Cramps", "Insomnia", "Anxiety", "Confusion", "Fainting",
  "Bleeding", "Weakness", "Chills", "Night Sweats", "Weight Loss",
  "Tingling", "Ear Pain", "Eye Redness", "Wheezing", "Sneezing",
];

export const QUICK_SYMPTOMS = [
  { label: "🤕 Headache", value: "Headache" },
  { label: "🤒 Fever", value: "Fever" },
  { label: "😮‍💨 Cough", value: "Cough" },
  { label: "💔 Chest Pain", value: "Chest Pain" },
  { label: "😵 Dizziness", value: "Dizziness" },
  { label: "🤢 Nausea", value: "Nausea" },
  { label: "😫 Fatigue", value: "Fatigue" },
  { label: "🫁 Breathing Difficulty", value: "Shortness of Breath" },
];

export type RiskLevel = "low" | "medium" | "high";

export interface AnalysisResult {
  riskLevel: RiskLevel;
  confidence: number;
  explanation: string;
  recommendations: string[];
  extractedSymptoms: string[];
}

export const HEALTH_TIPS = [
  "Stay hydrated — drink at least 8 glasses of water daily.",
  "Regular exercise reduces the risk of chronic diseases by 30%.",
  "Get 7-9 hours of sleep for optimal immune function.",
  "Wash hands frequently to prevent infections.",
  "Include fruits and vegetables in every meal.",
  "Take breaks from screens every 20 minutes.",
  "Practice deep breathing to reduce stress.",
  "Keep emergency contacts saved and accessible.",
  "Know the nearest hospital to your home and workplace.",
  "Regular health checkups can detect issues early.",
];

export const EMERGENCY_FAQ = [
  {
    q: "When should I call emergency services?",
    a: "Call immediately for chest pain, difficulty breathing, severe bleeding, stroke symptoms (face drooping, arm weakness, speech difficulty), severe allergic reactions, or loss of consciousness."
  },
  {
    q: "What is the recovery position?",
    a: "Place the person on their side, tilt their head back, and lift the chin to keep the airway open. This prevents choking if they vomit."
  },
  {
    q: "How do I perform CPR?",
    a: "Place the heel of your hand on the center of the chest. Push hard and fast at 100-120 compressions per minute. Give 2 rescue breaths after every 30 compressions."
  },
  {
    q: "What should I do for a burn?",
    a: "Cool the burn under cool running water for at least 10 minutes. Don't use ice. Cover with a clean, non-fluffy dressing. Seek medical help for severe burns."
  },
  {
    q: "How to help someone having a seizure?",
    a: "Clear the area of hard objects. Don't restrain them or put anything in their mouth. Place them on their side after the seizure stops. Call emergency if it lasts more than 5 minutes."
  },
];
