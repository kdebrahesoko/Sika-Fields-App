import { describe, expect, it } from "vitest";
import { readChatStream } from "./chat-stream";

function stream(text: string, chunkSize = 7) {
  const bytes = new TextEncoder().encode(text);
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (let index = 0; index < bytes.length; index += chunkSize) {
        controller.enqueue(bytes.slice(index, index + chunkSize));
      }
      controller.close();
    },
  });
}

describe("Sika chat streaming", () => {
  it("handles split JSON and French UTF-8 characters", async () => {
    let result = "";
    await readChatStream(stream('data: {"content":"Bonjour, agriculteurs ! 🌱"}\n\ndata: {"done":true}\n\n', 1), (text) => { result += text; });
    expect(result).toBe("Bonjour, agriculteurs ! 🌱");
  });

  it("accepts CRLF frames and ignores heartbeat comments", async () => {
    let result = "";
    await readChatStream(stream(': keep-alive\r\n\r\ndata: {"content":"Hello"}\r\n\r\ndata: {"done":true}\r\n\r\n'), (text) => { result += text; });
    expect(result).toBe("Hello");
  });

  it("surfaces provider errors rather than leaving a blank message", async () => {
    await expect(readChatStream(stream('data: {"error":"Temporarily unavailable"}\n\n'), () => {})).rejects.toThrow("Temporarily unavailable");
  });

  it("rejects empty completed responses", async () => {
    await expect(readChatStream(stream('data: {"done":true}\n\n'), () => {})).rejects.toThrow("interrupted");
  });

  it("rejects truncated responses without completion", async () => {
    await expect(readChatStream(stream('data: {"content":"Partial answer"}\n\n'), () => {})).rejects.toThrow("interrupted");
  });

  it("handles a final frame with no trailing newline", async () => {
    let result = "";
    await readChatStream(stream('data: {"content":"Merci"}\n\ndata: {"done":true}'), (text) => { result += text; });
    expect(result).toBe("Merci");
  });
});
