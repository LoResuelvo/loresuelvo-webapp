import { Card } from "@/components/ui/card";

interface FeatureCardProps {
  title: string;
  description: string;
}

export function FeatureCard({ title, description }: FeatureCardProps) {
  return (
    <Card variant="custom" size="none" className="flex flex-col items-start border-t-2 border-brand-accent pt-5 text-left">
      <h4 className="font-heading text-lg font-bold text-brand-primary mb-2">
        {title}
      </h4>
      <p className="text-body text-muted-foreground leading-relaxed">
        {description}
      </p>
    </Card>
  );
}
