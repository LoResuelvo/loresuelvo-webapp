"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { t } from "@/infrastructure/i18n/translations";

interface ExpandableTextProps {
  text: string;
  className?: string;
}

export function ExpandableText({ text, className }: ExpandableTextProps) {
  const textRef = useRef<HTMLParagraphElement>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isTruncated, setIsTruncated] = useState(false);

  useLayoutEffect(() => {
    const element = textRef.current;
    if (!element || isExpanded) return;
    setIsTruncated(element.scrollHeight > element.clientHeight + 1);
  }, [text, isExpanded]);

  return (
    <div>
      <p ref={textRef} className={cn("whitespace-pre-wrap", !isExpanded && "line-clamp-3", className)}>
        {text}
      </p>
      {(isTruncated || isExpanded) && (
        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded((expanded) => !expanded)}
          className="mt-1 text-small font-medium text-brand-secondary underline-offset-2 hover:underline"
        >
          {isExpanded ? t.workOrderDetail.showLess : t.workOrderDetail.showMore}
        </button>
      )}
    </div>
  );
}
