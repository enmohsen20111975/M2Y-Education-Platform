import { FlashcardsView } from "./flashcards-view";
import { loadFlashcards } from "./flashcards-content";

/**
 * CMRP Active Learning page (/certifications/cmrp/flashcards). Content files
 * are the documented single source of truth: this server component loads and
 * validates flashcards.json, then hands the validated cards to the client
 * studio (flip animation + localStorage mastery tracking).
 */
export default async function CmrpFlashcardsPage() {
  const { cards } = loadFlashcards();
  return <FlashcardsView cards={cards} />;
}
