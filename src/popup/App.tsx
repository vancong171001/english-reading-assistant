import { useState } from "react";
import { Tab } from "../shared/types/tab";
import { Header } from "../shared/components/Header";
import { TabNav } from "../shared/components/TabNav";
import { Footer } from "../shared/components/Footer";
import { LookupPlaceholder } from "../features/translation";
import { VocabularyPlaceholder } from "../features/vocabulary";
import { FlashcardsPlaceholder } from "../features/flashcards";
import { StatsPlaceholder } from "../features/stats";
import { SettingsPlaceholder } from "../features/settings";

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("lookup");

  return (
    <div className="flex flex-col min-h-[500px] w-[380px] bg-[var(--bg)] text-[var(--text)] transition-colors duration-200">
      <Header />
      <TabNav activeTab={activeTab} onChange={setActiveTab} />
      <main className="flex-1 overflow-y-auto bg-[var(--bg)]">
        {activeTab === "lookup" && <LookupPlaceholder />}
        {activeTab === "vocabulary" && <VocabularyPlaceholder />}
        {activeTab === "flashcards" && <FlashcardsPlaceholder />}
        {activeTab === "stats" && <StatsPlaceholder />}
        {activeTab === "settings" && <SettingsPlaceholder />}
      </main>
      <Footer />
    </div>
  );
}
