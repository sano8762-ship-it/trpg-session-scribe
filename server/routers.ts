import { COOKIE_NAME } from "@shared/const";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { invokeLLM } from "./_core/llm";
import { transcribeAudio } from "./_core/voiceTranscription";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { createSessionNote, getSessionNote, listSessionNotes, updateSessionNote } from "./db";
import { storageGetSignedUrl, storagePut } from "./storage";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  sessions: router({
    list: protectedProcedure.query(({ ctx }) => listSessionNotes(ctx.user.id)),
    get: protectedProcedure.input(z.object({ id: z.number().int().positive() })).query(({ ctx, input }) =>
      getSessionNote(input.id, ctx.user.id),
    ),
    create: protectedProcedure.input(z.object({ title: z.string().trim().min(1).max(200) })).mutation(({ ctx, input }) =>
      createSessionNote({ userId: ctx.user.id, title: input.title, status: "draft" }),
    ),
    transcribeChunk: protectedProcedure.input(z.object({
      sessionId: z.number().int().positive(),
      fileName: z.string().min(1).max(120),
      mimeType: z.string().min(1).max(100),
      audioBase64: z.string().min(1).max(20_000_000),
    })).mutation(async ({ ctx, input }) => {
      const session = await getSessionNote(input.sessionId, ctx.user.id);
      if (!session) throw new Error("找不到這場團務");
      const bytes = Buffer.from(input.audioBase64, "base64");
      if (bytes.byteLength > 15 * 1024 * 1024) throw new Error("音檔片段太大，請縮短錄音片段後再試");
      const safeName = input.fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
      const stored = await storagePut(`${ctx.user.id}/session-${input.sessionId}/${Date.now()}-${safeName}`, bytes, input.mimeType);
      const signedAudioUrl = await storageGetSignedUrl(stored.key);
      const result = await transcribeAudio({
        audioUrl: signedAudioUrl,
        language: "zh",
        prompt: "這是一場繁體中文 D&D TRPG 團務錄音。請保留角色名稱、NPC、地點、任務、法術與遊戲術語。",
      });
      if (!("text" in result)) throw new Error(result.error);
      const block = `\n\n[錄音片段 ${new Date().toLocaleString("zh-TW")}]\n${result.text || "（此片段沒有辨識到文字）"}`;
      const updated = await updateSessionNote(input.sessionId, ctx.user.id, {
        transcript: `${session.transcript || ""}${block}`,
        audioUrl: stored.url,
        status: "draft",
      });
      return { text: result.text || "", session: updated };
    }),
    summarize: protectedProcedure.input(z.object({ sessionId: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
      const session = await getSessionNote(input.sessionId, ctx.user.id);
      if (!session) throw new Error("找不到這場團務");
      if (!session.transcript?.trim()) throw new Error("目前沒有可整理的逐字稿");
      await updateSessionNote(input.sessionId, ctx.user.id, { status: "processing" });
      const response = await invokeLLM({
        messages: [
          { role: "system", content: "你是熟悉 D&D 5e 與 TRPG 團務紀錄的繁體中文編輯。只根據逐字稿整理，不要捏造未出現的劇情；不確定的內容放入待確認事項。" },
          { role: "user", content: `請將以下團務逐字稿整理成結構化 JSON。\n\n${session.transcript}` },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "trpg_session_notes",
            strict: true,
            schema: {
              type: "object",
              properties: {
                summary: { type: "string" },
                timeline: { type: "array", items: { type: "string" } },
                npcs: { type: "array", items: { type: "string" } },
                locations: { type: "array", items: { type: "string" } },
                clues: { type: "array", items: { type: "string" } },
                loot: { type: "array", items: { type: "string" } },
                characterMoments: { type: "array", items: { type: "string" } },
                followUps: { type: "array", items: { type: "string" } },
              },
              required: ["summary", "timeline", "npcs", "locations", "clues", "loot", "characterMoments", "followUps"],
              additionalProperties: false,
            },
          },
        },
      });
      const content = response.choices[0]?.message?.content;
      const raw = typeof content === "string" ? content : "{}";
      const notes = JSON.parse(raw);
      const updated = await updateSessionNote(input.sessionId, ctx.user.id, { notes: JSON.stringify(notes), status: "ready" });
      return { notes, session: updated };
    }),
  }),
});

export type AppRouter = typeof appRouter;
