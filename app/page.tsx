"use client";

import { useState } from "react";

export default function CivicsToolPage() {
  const [question, setQuestion] = useState("");
  const [mode, setMode] = useState("qna");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    if (!question.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, mode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setResult(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">🗳️</span>
            <h1 className="text-3xl font-bold text-white">AI Civics Education & Voter Engagement Tool</h1>
          </div>
          <p className="text-gray-400 text-lg">Ask civics questions, understand how laws work, compare candidates, and get voter registration guides — in plain language.</p>
        </div>

        <div className="bg-gray-900/60 border border-yellow-900/40 rounded-2xl p-8 mb-8 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Mode</label>
            <div className="flex gap-3 flex-wrap">
              {[
                { key: "qna", label: "❓ Q&A" },
                { key: "timeline", label: "📅 How a Bill Becomes Law" },
                { key: "voter", label: "🗳️ Voter Registration" },
                { key: "compare", label: "⚖️ Candidate Comparison" },
              ].map(({ key, label }) => (
                <button key={key} onClick={() => setMode(key)} className={`px-4 py-2 rounded-xl font-semibold transition-all ${mode === key ? "bg-yellow-600 text-white" : "bg-gray-800 text-gray-400 border border-gray-700 hover:bg-gray-700"}`}>
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-yellow-400 mb-2">Your Question *</label>
            <textarea value={question} onChange={(e) => setQuestion(e.target.value)} placeholder={
              mode === "qna" ? "How does the electoral college work?\nWhy do we have the filibuster?\nWhat does the FDA actually do?" :
              mode === "timeline" ? "How does a bill become a law in the US?" :
              mode === "voter" ? "How do I register to vote in California?" :
              "Compare candidates for my local school board based on: education funding, school safety, teacher pay"
            } className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500 resize-y min-h-[120px]" />
          </div>
          <button onClick={handleGenerate} disabled={loading || !question.trim()} className="w-full py-4 rounded-xl font-semibold text-white bg-gradient-to-r from-yellow-600 to-amber-600 hover:from-yellow-500 hover:to-amber-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-lg">
            {loading ? "Finding Answer..." : "Get Civics Answer"}
          </button>
          {error && <p className="text-red-400 text-sm bg-red-900/20 border border-red-800/40 rounded-lg px-4 py-3">{error}</p>}
        </div>

        {result && (
          <div className="space-y-6">
            {/* Plain Q&A Answer */}
            {result.answer && (
              <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-4">📖 Answer</h2>
                <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{result.answer as string}</p>
              </div>
            )}

            {/* Key Terms */}
            {result.keyTerms && Array.isArray(result.keyTerms) && (
              <div className="bg-gray-900/60 border border-yellow-900/40 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-yellow-400 mb-4">Key Terms</h2>
                <div className="space-y-3">
                  {(result.keyTerms as Array<Record<string, string>>).map((kt, i) => (
                    <div key={i} className="bg-gray-800/40 rounded-xl px-4 py-3">
                      <span className="text-yellow-300 font-semibold">{kt.term}</span>
                      <span className="text-gray-400 text-sm ml-3">→ {kt.definition}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Timeline */}
            {result.timelineTitle && (
              <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-4">📅 {result.timelineTitle as string}</h2>
                <div className="relative">
                  <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-yellow-600" />
                  <div className="space-y-4">
                    {(result.steps as Array<Record<string, unknown>>)?.map((step, i) => (
                      <div key={i} className="flex gap-4 relative">
                        <div className="w-12 h-12 rounded-full bg-yellow-600 flex items-center justify-center text-white font-bold text-lg z-10 shrink-0">{i + 1}</div>
                        <div className="bg-gray-800/60 rounded-xl px-4 py-3 flex-1 mt-1">
                          <div className="text-yellow-400 font-semibold text-sm mb-1">{step.stage as string}</div>
                          <div className="text-gray-200 text-sm mb-1">{step.description as string}</div>
                          <div className="text-gray-500 text-xs">👤 {step.whoIsInvolved as string} · ⏱ {step.typicalDuration as string}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Voter Registration Guide */}
            {result.registrationGuide && typeof result.registrationGuide === "object" && (
              <div className="bg-gray-900/60 border border-blue-900/40 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-blue-400 mb-4">🗳️ Voter Registration Guide</h2>
                <div className="space-y-4">
                  {Object.entries(result.registrationGuide as Record<string, unknown>).map(([key, val]) => (
                    <div key={key} className="bg-gray-800/40 rounded-xl px-4 py-3">
                      <div className="text-blue-400 text-sm font-semibold capitalize mb-1">{key.replace(/([A-Z])/g, " $1").trim()}</div>
                      <div className="text-gray-300 text-sm">{typeof val === "string" ? val : Array.isArray(val) ? val.join(", ") : JSON.stringify(val)}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Candidate Comparison */}
            {result.candidateMatches && Array.isArray(result.candidateMatches) && (
              <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-4">⚖️ Candidate Comparison</h2>
                <div className="space-y-4">
                  {(result.candidateMatches as Array<Record<string, unknown>>).map((c, i) => (
                    <div key={i} className="bg-gray-800/60 rounded-xl px-5 py-4">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`text-sm px-2 py-0.5 rounded font-bold ${c.matchLevel === "strong match" ? "bg-emerald-900/50 text-emerald-300" : c.matchLevel === "moderate match" ? "bg-yellow-900/50 text-yellow-300" : "bg-red-900/50 text-red-300"}`}>
                          {c.matchLevel as string}
                        </span>
                        <span className="text-gray-400 text-xs ml-auto">{c.alignmentScore as string}</span>
                      </div>
                      {Array.isArray(c.keyAgreements) && c.keyAgreements.length > 0 && (
                        <div className="mb-2">
                          <div className="text-xs text-emerald-400 font-semibold mb-1">Agreements</div>
                          {(c.keyAgreements as string[]).map((a, ai) => (
                            <div key={ai} className="text-gray-300 text-sm flex gap-2"><span className="text-emerald-400">✓</span>{a}</div>
                          ))}
                        </div>
                      )}
                      {Array.isArray(c.keyDisagreements) && c.keyDisagreements.length > 0 && (
                        <div>
                          <div className="text-xs text-red-400 font-semibold mb-1">Disagreements</div>
                          {(c.keyDisagreements as string[]).map((d, di) => (
                            <div key={di} className="text-gray-300 text-sm flex gap-2"><span className="text-red-400">✗</span>{d}</div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Learn More */}
            {result.learnMore && typeof result.learnMore === "object" && (
              <div className="bg-gray-900/60 border border-gray-700 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-4">🔗 Learn More</h2>
                <div className="mb-3">
                  <div className="text-sm font-semibold text-gray-400 mb-2">Official Resources</div>
                  {((result.learnMore as Record<string, string[]>).officialResources || []).map((r, i) => (
                    <div key={i} className="text-gray-300 text-sm flex gap-2 mb-1"><span className="text-blue-400">→</span>{r}</div>
                  ))}
                </div>
                {(result.learnMore as Record<string, string>).nextSteps && (
                  <div className="text-gray-400 text-sm">{((result.learnMore as Record<string, string>).nextSteps)}</div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
