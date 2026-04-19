import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { question, mode } = await req.json();

  if (!question) {
    return NextResponse.json({ error: "Question is required" }, { status: 400 });
  }

  const prompt = `You are an expert civics educator. Answer the following civic question in plain, accessible language suitable for general citizens, students, and educators.

QUESTION: ${question}
MODE: ${mode || "qna"}

Respond with a structured JSON object:
{
  "answer": "<2-3 paragraph plain-language answer>",
  "keyTerms": [
    {
      "term": "<legal or civic term>",
      "definition": "<plain-language definition>"
    }
  ],
  "relatedTopics": [<array of 4-5 related civic topics>],
  "learnMore": {
    "officialResources": [<array of 3-4 official government or civic education resources>],
    "nextSteps": "<recommended next steps for further engagement>"
  }
}

${mode === "timeline" ? `
For timeline mode, generate an interactive-style timeline:
{
  "timelineTitle": "<how this bill/policy becomes law timeline>",
  "steps": [
    {
      "stepNumber": <number>,
      "stage": "<stage name>",
      "description": "<what happens at this stage>",
      "whoIsInvolved": "<key actors at this stage>",
      "typicalDuration": "<how long this stage typically takes>",
      "keyDocuments": "<key documents produced>"
    }
  ],
  "funFacts": [<array of 3 interesting civics facts related to this process>]
}
` : ""}

${mode === "voter" ? `
For voter mode:
{
  "registrationGuide": {
    "state": "<state-specific registration requirements>",
    "methods": [<array of ways to register>],
    "deadlines": "<state-specific deadlines>",
    "requirements": [<array of voter requirements>],
    "idRequirements": "<state-specific ID requirements>"
  },
  "votingTips": [<array of 5-6 practical voting tips>],
  "ballotInfo": "<how to research candidates and measures before voting>"
}
` : ""}

${mode === "compare" ? `
For candidate comparison mode:
{
  "comparisonCriteria": [<array of comparison criteria based on user priorities>],
  "candidateMatches": [
    {
      "matchLevel": "<strong match/moderate match/weak match>",
      "alignmentScore": "<percentage alignment>",
      "keyAgreements": [<array of key policy agreements>],
      "keyDisagreements": [<array of key policy disagreements>],
      "candidateNotes": "<notes on candidate background relevant to user priorities>"
    }
  ],
  "engagementTips": "<tips for engaging with elected officials and candidates>"
}
` : ""}

Return ONLY valid JSON.`;

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "API key not configured" }, { status: 500 });
  }

  try {
    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.6,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      return NextResponse.json({ error: `DeepSeek API error: ${err}` }, { status: 502 });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      return NextResponse.json({ error: "No response from AI" }, { status: 502 });
    }

    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch {
      return NextResponse.json({ raw: content });
    }

    return NextResponse.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
