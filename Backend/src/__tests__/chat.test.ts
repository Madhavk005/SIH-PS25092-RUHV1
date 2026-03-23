import { Request, Response } from "express";
import { getSessionHistory } from "../controllers/chat";
import { ChatSession } from "../models/ChatSession";

jest.mock("../models/ChatSession");

describe("Chat Controller", () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockJson: jest.Mock;
  let mockStatus: jest.Mock;

  beforeEach(() => {
    mockJson = jest.fn();
    mockStatus = jest.fn().mockReturnValue({ json: mockJson });
    mockRequest = {
      params: { sessionId: "test-session-123" },
      user: { id: "507f1f77bcf86cd799439011" } as any,
    };
    mockResponse = {
      json: mockJson,
      status: mockStatus,
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("getSessionHistory", () => {
    it("should return 404 if session not found", async () => {
      // Controller now uses findOne({sessionId}) — updated mock accordingly
      (ChatSession.findOne as jest.Mock).mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await getSessionHistory(mockRequest as Request, mockResponse as Response);

      expect(mockStatus).toHaveBeenCalledWith(404);
      expect(mockJson).toHaveBeenCalledWith({ message: "Session not found" });
    });

    it("should return 403 if user is unauthorized", async () => {
      (ChatSession.findOne as jest.Mock).mockReturnValue({
        exec: jest.fn().mockResolvedValue({
          userId: { toString: () => "other-user" },
        }),
      });

      await getSessionHistory(mockRequest as Request, mockResponse as Response);

      expect(mockStatus).toHaveBeenCalledWith(403);
      expect(mockJson).toHaveBeenCalledWith({ message: "Unauthorized" });
    });

    it("should return session messages successfully", async () => {
      (ChatSession.findOne as jest.Mock).mockReturnValue({
        exec: jest.fn().mockResolvedValue({
          userId: { toString: () => "507f1f77bcf86cd799439011" },
          messages: [{ content: "hi" }],
          startTime: new Date(),
          status: "active",
        }),
      });

      await getSessionHistory(mockRequest as Request, mockResponse as Response);

      expect(mockJson).toHaveBeenCalledWith(expect.objectContaining({
        messages: [{ content: "hi" }],
        status: "active",
      }));
    });
  });
});
