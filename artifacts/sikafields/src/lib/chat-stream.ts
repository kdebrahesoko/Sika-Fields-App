/** Parse complete SSE frames, including UTF-8/JSON split across network chunks. */
export async function readChatStream(
  body: ReadableStream<Uint8Array>,
  onContent: (content: string) => void,
): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let completed = false;
  let receivedContent = false;

  function processFrame(frame: string) {
    const data = frame.split(/\r?\n/)
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).trimStart())
      .join("\n");
    if (!data) return;
    const event: { content?: string; done?: boolean; error?: string } = JSON.parse(data);
    if (event.error) throw new Error(event.error);
    if (typeof event.content === "string" && event.content) {
      receivedContent = true;
      onContent(event.content);
    }
    if (event.done) completed = true;
  }

  try {
    while (true) {
      const { done, value } = await reader.read();
      buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
      let match: RegExpExecArray | null;
      while ((match = /\r?\n\r?\n/.exec(buffer))) {
        processFrame(buffer.slice(0, match.index));
        buffer = buffer.slice(match.index + match[0].length);
      }
      if (done) break;
    }
    if (buffer.trim()) processFrame(buffer);
    if (!completed || !receivedContent) throw new Error("The assistant response was interrupted. Please try again.");
  } finally {
    reader.releaseLock();
  }
}
