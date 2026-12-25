import type { LessonBlock } from "@/domains/certifications/content-schema";
import {
  CalloutBlock,
  HeadingBlock,
  KeyPointsBlock,
  ListBlock,
  ParagraphBlock,
} from "@/components/shared/lesson/basic-blocks";
import { DiagramBlock } from "@/components/shared/lesson/diagram-block";
import { ExamTipBlock } from "@/components/shared/lesson/exam-tip-block";
import { FormulaBlock } from "@/components/shared/lesson/formula-block";
import { MindMapBlock } from "@/components/shared/lesson/mind-map-block";
import { WorkedExampleBlock } from "@/components/shared/lesson/worked-example-block";

/**
 * Pure lesson-body dispatcher — maps the canonical LessonBlock JSON (legacy
 * text blocks + UX-1 teacher-grade pedagogical blocks) to semantic,
 * RTL-friendly markup. No hooks, no state: safe in server or client trees.
 */
export function LessonBlocks({ blocks }: { blocks: LessonBlock[] }) {
  return (
    <div className="space-y-4">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "heading":
            return <HeadingBlock key={index} text={block.text} level={block.level} />;
          case "paragraph":
            return <ParagraphBlock key={index} text={block.text} />;
          case "list":
            return <ListBlock key={index} items={block.items} ordered={block.ordered} />;
          case "callout":
            return <CalloutBlock key={index} variant={block.variant} title={block.title} text={block.text} />;
          case "key-points":
            return <KeyPointsBlock key={index} items={block.items} />;
          case "formula":
            return <FormulaBlock key={index} {...block} />;
          case "worked-example":
            return <WorkedExampleBlock key={index} {...block} />;
          case "mind-map":
            return <MindMapBlock key={index} {...block} />;
          case "diagram":
            return <DiagramBlock key={index} {...block} />;
          case "exam-tip":
            return <ExamTipBlock key={index} {...block} />;
          default:
            return null;
        }
      })}
    </div>
  );
}
