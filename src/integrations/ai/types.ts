// TODO: Define AI summarization API payload and response types

export interface SummarizeRequest {
  text: string;
  apiKey: string;
  model?: string;
}

export interface SummarizeResponse {
  summary: string;
}
