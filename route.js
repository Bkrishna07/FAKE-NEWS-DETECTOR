import { NextResponse } from "next/server";
import * as use from "@tensorflow-models/universal-sentence-encoder";
import * as tf from "@tensorflow/tfjs";

let encoder;

// Load model only once
async function loadEncoder() {
  if (!encoder) {
    encoder = await use.load();
  }
  return encoder;
}

// Fake classifier (toy logic for now)
function classify(embedding) {
  // Simple threshold-based demo:
  const avg = embedding.reduce((a, b) => a + b, 0) / embedding.length;
  return avg > 0 ? "Likely Real" : "Likely Fake";
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { text } = body;

    if (!text) {
      return NextResponse.json({ error: "No text provided" }, { status: 400 });
    }

    const model = await loadEncoder();
    const embeddings = await model.embed([text]);
    const values = await embeddings.array();

    const prediction = classify(values[0]);

    return NextResponse.json({
      text,
      prediction,
      confidence: Math.abs(values[0][0]).toFixed(3),
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
