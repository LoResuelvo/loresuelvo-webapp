import { parseJobRequestDescription } from "@/lib/messaging/job-request-description";

export interface JobRequestDescriptionProps {
  label: string;
  description: string;
  testId?: string;
}

/** Job request description; assistant-written sections get their own small heading. */
export function JobRequestDescription({ label, description, testId }: JobRequestDescriptionProps) {
  const sections = parseJobRequestDescription(description);
  if (sections.length === 0) return null;

  return (
    <section className="space-y-2">
      <h4 className="text-caption font-medium text-muted-foreground">{label}</h4>
      <div
        data-testid={testId}
        className="max-h-72 space-y-3 overflow-y-auto pr-2 text-body leading-relaxed text-foreground"
      >
        {sections.map((section, index) => (
          <div key={`${section.label ?? "text"}-${index}`}>
            {section.label && (
              <h5 className="text-sm font-semibold text-brand-primary">{section.label}</h5>
            )}
            <p className="whitespace-pre-wrap">{section.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default JobRequestDescription;
