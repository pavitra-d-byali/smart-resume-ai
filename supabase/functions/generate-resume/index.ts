import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function computeMatchScore(
  resumeText: string,
  keywords: string[],
  requiredSkills: string[]
): number {
  const text = resumeText.toLowerCase();
  let score = 20; // baseline

  score += Math.min(
    keywords.filter(k => text.includes(k.toLowerCase())).length * 3,
    40
  );

  score += Math.min(
    requiredSkills.filter(s => text.includes(s.toLowerCase())).length * 5,
    40
  );

  return Math.min(score, 100);
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { baseResume, jobDescription, keywords = [], requiredSkills = [] } =
      await req.json();

    if (!baseResume || !jobDescription) {
      throw new Error("Missing base resume or job description");
    }

    const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY");
    if (!OPENAI_API_KEY) {
      throw new Error("OPENAI_API_KEY is not configured");
    }

    const resumeText = JSON.stringify(baseResume);

    const prompt = `
You are a resume optimizer.

RULES (ABSOLUTE):
- SELECT and REORDER existing content only
- DO NOT invent bullets, skills, roles, or metrics
- Preserve numbers exactly
- ATS-safe wording only
- JSON only, no markdown

BASE RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}

KEYWORDS: ${keywords.join(", ")}
REQUIRED SKILLS: ${requiredSkills.join(", ")}

Return JSON in this format:

{
  "customizedResume": {
    "personalInfo": {},
    "summary": "",
    "experience": [],
    "education": [],
    "skills": [],
    "projects": [],
    "certifications": []
  },
  "matchedKeywords": [],
  "suggestions": []
}
`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0,
        messages: [
          { role: "system", content: "You output strict JSON only." },
          { role: "user", content: prompt },
        ],
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error("OpenAI error:", err);
      throw new Error("Resume generation failed");
    }

    const data = await response.json();
    let content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error("Empty AI response");

    content = content.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(content);

    const matchScore = computeMatchScore(
      resumeText,
      keywords,
      requiredSkills
    );

    return new Response(
      JSON.stringify({
        customizedResume: parsed.customizedResume,
        matchScore,
        matchedKeywords: parsed.matchedKeywords ?? [],
        suggestions: parsed.suggestions ?? [],
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("generate-resume error:", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Generation failed",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
