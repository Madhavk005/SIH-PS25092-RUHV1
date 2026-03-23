import { analyzeSentiment } from "../utils/sentiment";

const mockGenerateContent = jest.fn();
jest.mock("@google/generative-ai", () => {
  return {
    GoogleGenerativeAI: jest.fn().mockImplementation(() => ({
      getGenerativeModel: () => ({
        generateContent: mockGenerateContent,
      }),
    })),
  };
});

describe("Sentiment Analysis", () => {
  beforeEach(() => {
    mockGenerateContent.mockClear();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should return neutral for empty text", async () => {
    const result = await analyzeSentiment("");
    expect(result).toEqual({ sentiment: "neutral", confidence: 0.5 });
  });

  it("should parse valid JSON response from Gemini", async () => {
    mockGenerateContent.mockResolvedValue({
      response: {
        text: () => JSON.stringify({ sentiment: "happy", confidence: 0.95 }),
      },
    });

    const result = await analyzeSentiment("I am feeling great today!");
    expect(result).toEqual({ sentiment: "happy", confidence: 0.95 });
  });

  it("should strip markdown blocks and parse correctly", async () => {
    mockGenerateContent.mockResolvedValue({
      response: {
        text: () => "\`\`\`json\n" + JSON.stringify({ sentiment: "anxious", confidence: 0.88 }) + "\n\`\`\`",
      },
    });

    const result = await analyzeSentiment("I'm so nervous about my exam.");
    expect(result).toEqual({ sentiment: "anxious", confidence: 0.88 });
  });

  it("should handle invalid JSON by defaulting to neutral", async () => {
    mockGenerateContent.mockResolvedValue({
      response: {
        text: () => "This is just plain text, not JSON.",
      },
    });

    const result = await analyzeSentiment("Some weird response");
    expect(result.sentiment).toBe("neutral");
    expect(result.confidence).toBe(0.5);
  });
});
