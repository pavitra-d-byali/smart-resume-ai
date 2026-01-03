import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { jobDescription } = await req.json();

    if (!jobDescription || jobDescription.length < 50) {
      throw new Error("Job description is missing or too short");
    }

    console.log("Analyzing job description, length:", jobDescription.length);

    const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY");
    if (!OPENAI_API_KEY) {
      throw new Error("OPENAI_API_KEY is not configured");
    }

    const prompt = `
Analyze the job description below and extract structured data.

Return ONLY valid JSON with this exact schema:

{
  "keywords": [],
  "requiredSkills": [],
  "preferredSkills": [],
  "experienceLevel": "entry | mid | senior | lead | executive",
  "industryTerms": []
}

Rules:
- Extract 10–20 meaningful keywords
- Use lowercase strings
- No markdown, no explanations

Job description:
${jobDescription}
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
      throw new Error("Failed to analyze job description");
    }

    const data = await response.json();
    let content = data.choices?.[0]?.message?.content;

    if (!content) throw new Error("Empty AI response");

    content = content.replace(/```json|```/g, "").trim();
    const analysis = JSON.parse(content);

    return new Response(
      JSON.stringify({
        keywords: analysis.keywords ?? [],
        requiredSkills: analysis.requiredSkills ?? [],
        preferredSkills: analysis.preferredSkills ?? [],
        experienceLevel: analysis.experienceLevel ?? "mid",
        industryTerms: analysis.industryTerms ?? [],
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("analyze-job error:", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Analysis failed",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
