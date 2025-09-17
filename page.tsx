"use client";

import { useState } from "react";

interface Result {
  text: string;
  prediction: string;
  confidence: string;
  error?: string;
}

export default function Home() {
  const [input, setInput] = useState<string>("");
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const analyzeText = async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: input }),
      });
      const data: Result = await res.json();
      setResult(data);
    } catch (err) {
      setResult({ text: input, prediction: "", confidence: "0", error: "Failed to analyze" });
    }
    setLoading(false);
  };

  const clearAll = () => {
    setInput("");
    setResult(null);
  };

  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-6 bg-white text-black">
      <h1 className="text-3xl font-bold mb-6">📰 Fake News Detector</h1>

      <textarea
        className="w-full max-w-lg p-4 border rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 text-black bg-white"
        rows={6}
        placeholder="Paste a news article or headline here..."
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />

      <div className="mt-4 flex gap-3">
        <button
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          onClick={analyzeText}
          disabled={loading || !input}
        >
          {loading ? "🔎 Analyzing..." : "Analyze"}
        </button>

        <button
          className="px-6 py-2 bg-gray-400 text-white rounded-lg hover:bg-gray-500"
          onClick={clearAll}
          disabled={loading && !result}
        >
          Clear
        </button>
      </div>

      {result && (
        <div className="mt-6 p-4 border rounded-lg bg-gray-100 max-w-lg w-full shadow-sm">
          <h2 className="text-xl font-semibold mb-2 text-black">Result:</h2>
          {result.error ? (
            <p className="text-red-600">❌ Error: {result.error}</p>
          ) : (
            <>
              <p
                className={`mt-2 font-bold ${
                  result.prediction.includes("Real") ? "text-green-700" : "text-red-700"
                }`}
              >
                {result.prediction}
              </p>
              <p className="text-black">
                Confidence: <strong>{result.confidence}</strong>
              </p>
            </>
          )}
        </div>
      )}
    </main>
  );
}
