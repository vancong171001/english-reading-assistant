import { Result } from "../../shared/types";
import { TranslationRequest, TranslationResponse } from "./types";

// TODO: Implement actual HTTP client for translations (LibreTranslate / Google Translate)

export interface TranslationClient {
  translate(request: TranslationRequest): Promise<Result<TranslationResponse>>;
}

export class DefaultTranslationClient implements TranslationClient {
  async translate(request: TranslationRequest): Promise<Result<TranslationResponse>> {
    // TODO: implement translation fetch
    void request;
    return {
      success: false,
      error: "NOT_IMPLEMENTED",
    };
  }
}
