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
    const { textContent, fileName, fileType } = await req.json();

    if (!textContent || textContent.length < 50) {
      throw new Error("Resume text extraction failed or text too short.");
    }

    console.log("Parsing resume:", fileName, fileType);

    const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY");
    if (!OPENAI_API_KEY) {
      throw new Error("OPENAI_API_KEY is not configured");
    }

    const prompt = `
You are a resume parser.

Return ONLY valid JSON with this exact structure:

{
  "personalInfo": {
    "name": "",
    "email": "",
    "phone": "",
    "location": "",
    "linkedin": "",
    "website": ""
  },
  "summary": "",
  "experience": [],
  "education": [],
  "skills": [],
  "projects": [],
  "certifications": []
}

Rules:
- Do NOT invent experience
- Preserve numbers and metrics exactly
- No markdown
- Empty array/string if missing

Resume text:
${textContent}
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
      throw new Error("Failed to parse resume");
    }

    const data = await response.json();
    let content = data.choices?.[0]?.message?.content;

    if (!content) throw new Error("Empty AI response");

    content = content.replace(/```json|```/g, "").trim();
    const resumeData = JSON.parse(content);

    resumeData.experience?.forEach((e: any, i: number) => {
      e.id ||= `exp-${i}-${crypto.randomUUID()}`;
    });

    resumeData.projects?.forEach((p: any, i: number) => {
      p.id ||= `proj-${i}-${crypto.randomUUID()}`;
    });

    return new Response(JSON.stringify({ resumeData }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("parse-resume error:", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Parse failed",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
