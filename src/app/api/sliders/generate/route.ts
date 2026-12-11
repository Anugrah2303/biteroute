import { sendSuccess } from "@/helper/apiResponse";
import { AppError } from "@/helper/AppError";
import { adminOnly, withApi } from "@/helper/withApi";
import { sliderPromptSchema } from "@/validators";

interface AnthropicReply {
  content?: { type: string; text?: string }[];
}

export const POST = withApi(async (req) => {
  const { prompt } = sliderPromptSchema.parse(await req.json());
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new AppError("AI generation is not configured", 503);

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL ?? "claude-sonnet-5-5",
      max_tokens: 300,
      system:
        'You write short homepage banner copy for a food delivery app. Reply with only a JSON object: {"title": string up to 8 words, "subtitle": string up to 18 words}. No markdown.',
      messages: [{ role: "user", content: prompt }]
    })
  });

  if (!response.ok) throw new AppError("AI request failed", 502);
  const reply = (await response.json()) as AnthropicReply;
  const text = reply.content?.find((part) => part.type === "text")?.text ?? "";
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new AppError("AI returned an unexpected reply", 502);

  try {
    const parsed = JSON.parse(match[0]) as { title?: string; subtitle?: string };
    return sendSuccess({ title: parsed.title ?? "", subtitle: parsed.subtitle ?? "" });
  } catch {
    throw new AppError("AI returned an unexpected reply", 502);
  }
}, adminOnly);
