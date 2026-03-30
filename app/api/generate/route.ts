import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  try {
    const { genre, aesthetic, mood, additional } = await req.json();

    if (!genre || !aesthetic) {
      return NextResponse.json(
        { error: "Genre and aesthetic are required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const openai = new OpenAI({
      apiKey,
      baseURL: "https://api.deepseek.com/v1",
    });

    const systemPrompt =
      "You are an expert anime character designer. Generate detailed anime character designs based on the user's inputs. Include: Character Profiles (2-3 main characters with name, role, personality, backstory snippet), Physical Design Notes (hair, eyes, outfit, distinguishing features), Personality Profiles & Myers-Briggs-esque type, Art Direction Notes (color palette, visual motifs, animation style notes), World Lore & Setting context, and Relationship Dynamics between characters. Use markdown formatting.";

    const userPrompt =
      `Anime Genre: ${genre}\n` +
      `Visual Aesthetic: ${aesthetic}\n` +
      `Overall Mood: ${mood || "Not specified"}\n` +
      `Additional Details: ${additional || "None"}\n\n` +
      `Generate detailed anime character designs with personality profiles, art direction notes, and world lore.`;

    const completion = await openai.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      max_tokens: 2500,
      temperature: 0.9,
    });

    const output = completion.choices[0]?.message?.content || "";

    return NextResponse.json({ output });
  } catch (error: unknown) {
    console.error("Generate error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
