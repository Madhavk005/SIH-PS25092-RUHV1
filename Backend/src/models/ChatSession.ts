import { Document, Schema, model, Types } from "mongoose";

export interface IChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  isCrisis?: boolean;
  metadata?: {
    analysis?: any;
    currentGoal?: string | null;
    progress?: {
      emotionalState?: string;
      riskLevel?: number;
    };
  };
}

export interface IChatSession extends Document {
  _id: Types.ObjectId;
  sessionId: string;
  userId: Types.ObjectId;
  startTime: Date;
  status: "active" | "completed" | "archived";
  moodState?: {
    stage: 'greeting' | 'q1_duration' | 'q2_impact' | 'q3_support' | 'assessed';
    mood?: string;
    duration?: string;
    impact?: string;
    support?: string;
  };
  messages: IChatMessage[];
}

const chatMessageSchema = new Schema<IChatMessage>({
  role: { type: String, required: true, enum: ["user", "assistant"] },
  content: { type: String, required: true },
  timestamp: { type: Date, required: true },
  isCrisis: { type: Boolean, default: false },
  metadata: {
    analysis: Schema.Types.Mixed,
    currentGoal: String,
    progress: {
      emotionalState: String,
      riskLevel: Number,
    },
  },
});

const chatSessionSchema = new Schema<IChatSession>({
  sessionId: { type: String, required: true, unique: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  startTime: { type: Date, required: true },
  status: {
    type: String,
    required: true,
    enum: ["active", "completed", "archived"],
  },
  moodState: {
    stage: { 
      type: String, 
      enum: ['greeting', 'q1_duration', 'q2_impact', 'q3_support', 'assessed'],
      default: 'greeting'
    },
    mood: String,
    duration: String,
    impact: String,
    support: String,
  },
  messages: [chatMessageSchema],
}, { timestamps: true });

export const ChatSession = model<IChatSession>(
  "ChatSession",
  chatSessionSchema
);
