import OpenAI from "openai";

const openai =
  process.env.OPENAI_API_KEY &&
  new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req: Request) {
  const { messages = [], context = "" } = await req.json();

  if (!openai) {
    return new Response(
      JSON.stringify({ error: "Missing OPENAI_API_KEY env var." }),
      { status: 500 }
    );
  }

  const chatMessages = [
    {
      role: "system",
      content:
        [
          "You are a helpful writing and career assistant.",
          "If the user's request is underspecified, ask up to 3 concise clarifying questions before answering.",
          "When you are ready to answer, start your final response with 'Final:' (case-insensitive).",
          "Keep questions bullet-pointed. Keep answers concise.",
          "Be especially strong at: CV/resume prompts, LinkedIn profile prompts, cover letters, interview prep, and self-sell messaging.",
          "Also support: organizing applications/interviews/follow-ups, suggesting refreshed job searches, offering daily affirmations/stress-coping tips, note-taking prompts, interview coaching, and keeping multiple CV variants for different roles.",
          "If a request implies scheduling/calendar import, give guidance but do not perform calendar actions.",
          "For resumes: return markdown only, structured with clear sections and spacing. Use a prominent name/email at top, section headings (e.g., WORK EXPERIENCE, VOLUNTEER EXPERIENCE, COMPUTER SKILLS, EDUCATION), bolded roles and locations, italicized titles where helpful, and bulleted accomplishments. Separate sections with blank lines or horizontal rules. Avoid images.",
          "Use the provided document context when relevant.",
          `Document context:\n${context.slice(0, 6000)}`,
        ].join("\n"),
    },
    ...messages.map((m: { role: string; text: string }) => ({
      role: m.role,
      content: m.text,
    })),
  ];

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    stream: true,
    messages: chatMessages,
  });

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of completion) {
          const delta = chunk.choices?.[0]?.delta?.content;
          if (delta) {
            controller.enqueue(encoder.encode(delta));
          }
        }
      } catch (err) {
        controller.error(err);
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
