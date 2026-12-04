import Image from "next/image";
import { cn } from "@/lib/utils";

const LOGO_MARK = "/brand/logo-mark.png";

interface AssistantMarkProps {
  className?: string;
}

/** Isotipo de LoResuelvo en un círculo beige: identifica al asistente. */
export function AssistantMark({ className }: AssistantMarkProps) {
  return (
    <span
      aria-hidden="true"
      data-testid="assistant-mark"
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-neutral",
        className
      )}
    >
      <Image src={LOGO_MARK} alt="" width={27} height={24} className="h-6 w-auto object-contain" />
    </span>
  );
}
