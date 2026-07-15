const RESPONSES = [
  "That's an interesting question! Let's explore it.",
  "Here's a breakdown of what you asked about:\n\n1. Point one\n2. Point two",
  "I can certainly help with that. Could you provide a bit more detail?",
  "Here is an example in Javascript:\n\n```javascript\nfunction helloWorld() {\n  console.log('Hello, world!');\n}\n```",
  "Based on my knowledge base, yes, that is generally correct.",
];

export async function* streamAIResponse(input: string): AsyncGenerator<string, void, unknown> {
  const fullResponse =
    input.toLowerCase().includes("code") || input.toLowerCase().includes("javascript")
      ? RESPONSES[3]
      : RESPONSES[Math.floor(Math.random() * RESPONSES.length)];

  const chunks = fullResponse.split(" ");
  let currentWordIndex = 0;

  while (currentWordIndex < chunks.length) {
    // Simulate network latency / typing speed
    await new Promise((resolve) => setTimeout(resolve, 50 + Math.random() * 100));
    yield chunks[currentWordIndex] + (currentWordIndex === chunks.length - 1 ? "" : " ");
    currentWordIndex++;
  }
}