import { Result } from "../../shared/types";
import { SummarizeRequest, SummarizeResponse } from "./types";

// TODO: Implement actual Claude client adapter here

export interface AIClient {
  summarize(request: SummarizeRequest): Promise<Result<SummarizeResponse>>;
}

export class ClaudeAIClient implements AIClient {
  async summarize(request: SummarizeRequest): Promise<Result<SummarizeResponse>> {
    // TODO: implement AI summarization API call
    void request;
    return {
      success: false,
      error: "NOT_IMPLEMENTED",
    };
  }
}
