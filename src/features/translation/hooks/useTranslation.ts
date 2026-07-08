import { useState } from "react";
import { AsyncState } from "../../../shared/types";
import { TranslationData } from "../types";

export function useTranslation() {
  const [state, setState] = useState<AsyncState<TranslationData>>({ status: "idle" });

  const translateWord = async (word: string) => {
    // TODO: Call translationService
    void word;
    void setState;
    setState({ status: "loading" });
  };

  return {
    state,
    translateWord,
  };
}
