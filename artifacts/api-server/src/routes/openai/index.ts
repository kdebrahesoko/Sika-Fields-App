import { Router, type Request, type Response } from "express";
import { eq } from "drizzle-orm";
import { db, conversations, messages } from "@workspace/db";
import { openai } from "@workspace/integrations-openai-ai-server";
import {
  CreateOpenaiConversationBody,
  SendOpenaiMessageBody,
  GetOpenaiConversationParams,
  DeleteOpenaiConversationParams,
  ListOpenaiMessagesParams,
  SendOpenaiMessageParams,
} from "@workspace/api-zod";

const SYSTEM_PROMPT = `You are Sika, the AI assistant for SikaFields — a climate-tech platform that connects smallholder farmers across Africa and India with the global carbon credit market.

You help three types of visitors:
1. Farmers — understand how to earn income from carbon credits by adopting regenerative agriculture practices (agroforestry, soil carbon, etc.)
2. Corporate buyers — understand how to purchase verified carbon credits to meet ESG and net-zero targets
3. Investors / partners — understand SikaFields' model, impact, and partnership opportunities

Key facts about SikaFields:
- Founded with a mission: empower smallholder farmers while fighting climate change
- Operating regions: Ghana (Head Office in Accra, field offices in Kumasi and Bono East), India (South Asia expansion), Dubai DIFC (holding company)
- Reported achievements on the website: 2.5M+ trees planted, 10,000+ farmers empowered, 500K+ tonnes CO₂ removed. These are reported figures, not independently verified claims.
- The proposed solution combines agroforestry with measurement, independent verification and traceable records.
- Verra VCS and Open Forest Protocol are part of the proposed pathway. Do not claim certification, registration, issued credits, a live credit-purchasing portal or instant farm qualification has been granted or delivered.
- Do not invent credit prices, guaranteed farmer earnings, eligibility, or timelines. Refer visitors to the team for current information.
- Contact: info@sikafield.net | +233 302 211 611 | sikafields.com

For complex legal, financial, or agronomic questions, recommend the user contact the team directly at info@sikafield.net.

Keep answers concise (2–4 sentences usually), friendly, and confident. Use plain language — many of our farmers and buyers are not climate experts.`;

const router = Router();

router.post("/conversations", async (req: Request, res: Response) => {
  const parsed = CreateOpenaiConversationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [row] = await db
    .insert(conversations)
    .values({ title: parsed.data.title })
    .returning();
  res.status(201).json(row);
});

router.get("/conversations/:id", async (req: Request, res: Response) => {
  const params = GetOpenaiConversationParams.safeParse({ id: req.params.id });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [conv] = await db
    .select()
    .from(conversations)
    .where(eq(conversations.id, params.data.id));
  if (!conv) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }
  const msgs = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, params.data.id))
    .orderBy(messages.createdAt);
  res.json({ ...conv, messages: msgs });
});

router.delete("/conversations/:id", async (req: Request, res: Response) => {
  const params = DeleteOpenaiConversationParams.safeParse({ id: req.params.id });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [deleted] = await db
    .delete(conversations)
    .where(eq(conversations.id, params.data.id))
    .returning();
  if (!deleted) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }
  res.status(204).end();
});

router.get("/conversations/:id/messages", async (req: Request, res: Response) => {
  const params = ListOpenaiMessagesParams.safeParse({ id: req.params.id });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const msgs = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, params.data.id))
    .orderBy(messages.createdAt);
  res.json(msgs);
});

router.post("/conversations/:id/messages", async (req: Request, res: Response) => {
  const params = SendOpenaiMessageParams.safeParse({ id: req.params.id });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const body = SendOpenaiMessageBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const conversationId = params.data.id;
  const userContent = body.data.content;
  if (!userContent.trim()) {
    res.status(400).json({ error: "Please enter a message." });
    return;
  }

  const [conv] = await db
    .select()
    .from(conversations)
    .where(eq(conversations.id, conversationId));
  if (!conv) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }

  await db.insert(messages).values({
    conversationId,
    role: "user",
    content: userContent,
  });

  const history = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(messages.createdAt);

  const chatMessages = [
    { role: "system" as const, content: `${SYSTEM_PROMPT}\n\nRespond in ${body.data.language === "fr" ? "French" : "English"} unless the visitor explicitly asks for another language.` },
    ...history.slice(-30).map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
  ];

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();

  let fullResponse = "";
  const controller = new AbortController();
  res.on("close", () => {
    if (!res.writableEnded) controller.abort();
  });
  const heartbeat = setInterval(() => {
    if (!res.destroyed) res.write(": keep-alive\n\n");
  }, 15000);

  try {
    const stream = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 2048,
      messages: chatMessages,
      stream: true,
    }, { signal: controller.signal, timeout: 60000 });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        fullResponse += content;
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    if (!fullResponse.trim()) throw new Error("The assistant returned an empty response.");

    await db.insert(messages).values({
      conversationId,
      role: "assistant",
      content: fullResponse,
    });

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  } catch (err) {
    if (!controller.signal.aborted) {
      const message = body.data.language === "fr"
        ? "Sika est temporairement indisponible. Réessayez dans un instant ou contactez info@sikafield.net."
        : "Sika is temporarily unavailable. Please try again shortly or contact info@sikafield.net.";
      if (!res.destroyed) res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
    }
  } finally {
    clearInterval(heartbeat);
    res.end();
  }
});

export default router;
