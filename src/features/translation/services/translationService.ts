import { Result } from "../../../shared/types";
import { TranslationClient } from "../../../integrations/translation/client";
import { TranslationData } from "../types";

export class TranslationService {
  constructor(private client: TranslationClient) {}

  async translate(word: string, targetLang: string): Promise<Result<TranslationData>> {
    // TODO: implement translation logic using client interface dependency injection
    void this.client;
    void word;
    void targetLang;
    return {
      success: false,
      error: "NOT_IMPLEMENTED",
    };
  }
}
