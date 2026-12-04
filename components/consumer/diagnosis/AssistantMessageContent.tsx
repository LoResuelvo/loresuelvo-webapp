import { Fragment } from "react";
import { TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  groupAssistantSections,
  parseAssistantBlocks,
  parseInlineSegments,
  type AssistantBlock,
  type AssistantSection,
} from "./assistant-message-format";

function InlineText({ text }: { text: string }) {
  return (
    <>
      {parseInlineSegments(text).map((segment, index) =>
        segment.bold ? (
          <strong key={index} className="font-semibold">
            {segment.text}
          </strong>
        ) : (
          <Fragment key={index}>{segment.text}</Fragment>
        )
      )}
    </>
  );
}

function Block({ block }: { block: AssistantBlock }) {
  switch (block.kind) {
    case "paragraph":
      return (
        <p className="whitespace-pre-line">
          <InlineText text={block.text} />
        </p>
      );
    case "ordered-list":
    case "bullet-list": {
      const List = block.kind === "ordered-list" ? "ol" : "ul";
      return (
        <List
          className={cn(
            "flex flex-col gap-1.5 pl-5 marker:text-muted-foreground",
            block.kind === "ordered-list" ? "list-decimal" : "list-disc"
          )}
        >
          {block.items.map((item, index) => (
            <li key={index} className="pl-1">
              <InlineText text={item} />
            </li>
          ))}
        </List>
      );
    }
    case "heading":
      return null;
  }
}

function SectionHeading({ text }: { text: string }) {
  return (
    <h3 className="text-body font-semibold text-brand-primary">
      <InlineText text={text} />
    </h3>
  );
}

function WarningSection({ section }: { section: AssistantSection }) {
  return (
    <div
      role="note"
      className="flex gap-3 rounded-md border border-brand-tertiary/60 bg-brand-tertiary/15 px-3 py-3"
    >
      <TriangleAlert className="mt-0.5 size-4 shrink-0 text-brand-accent-fg" aria-hidden="true" />
      <div className="flex min-w-0 flex-col gap-2">
        {section.heading && <SectionHeading text={section.heading} />}
        {section.blocks.map((block, index) => (
          <Block key={index} block={block} />
        ))}
      </div>
    </div>
  );
}

interface AssistantMessageContentProps {
  content: string;
  className?: string;
}

export function AssistantMessageContent({ content, className }: AssistantMessageContentProps) {
  const sections = groupAssistantSections(parseAssistantBlocks(content));

  return (
    <div className={cn("flex flex-col gap-3 text-body leading-relaxed break-words", className)}>
      {sections.map((section, index) =>
        section.isWarning ? (
          <WarningSection key={index} section={section} />
        ) : (
          <div key={index} className="flex flex-col gap-2">
            {section.heading && <SectionHeading text={section.heading} />}
            {section.blocks.map((block, blockIndex) => (
              <Block key={blockIndex} block={block} />
            ))}
          </div>
        )
      )}
    </div>
  );
}
