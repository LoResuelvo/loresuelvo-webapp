import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const detailFieldVariants = cva(
  "flex items-center gap-3 rounded-lg border transition-colors",
  {
    variants: {
      variant: {
        default:
          "bg-transparent border-brand-line p-3.5",
        highlight:
          "bg-brand-neutral/40 border-brand-line p-3.5",
        compact:
          "bg-transparent border-brand-line p-2.5",
        subtle:
          "bg-transparent border-transparent p-0",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

const iconWrapperVariants = cva(
  "flex items-center justify-center shrink-0 text-muted-foreground [&_svg]:stroke-[1.75]",
  {
    variants: {
      variant: {
        default: "w-6 h-6",
        highlight: "w-6 h-6",
        compact: "w-5 h-5",
        subtle: "w-6 h-6 text-brand-primary",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

const labelVariants = cva(
  "font-medium text-muted-foreground",
  {
    variants: {
      variant: {
        default: "text-small",
        highlight: "text-small",
        compact: "text-caption",
        subtle: "text-small",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

const valueVariants = cva("truncate leading-tight", {
  variants: {
    variant: {
      default: "text-body-lg font-semibold text-brand-primary",
      highlight: "text-title font-bold text-brand-primary font-amount",
      compact: "text-body font-medium text-brand-primary",
      subtle: "text-body font-medium text-brand-primary",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export interface DetailFieldProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof detailFieldVariants> {
  icon?: React.ReactNode;
  label: string;
  value: React.ReactNode;
  labelClassName?: string;
  valueClassName?: string;
  iconClassName?: string;
  dataTestId?: string;
}

export function DetailField({
  icon,
  label,
  value,
  variant = "default",
  className,
  labelClassName,
  valueClassName,
  iconClassName,
  dataTestId,
  ...props
}: DetailFieldProps) {
  return (
    <div
      className={cn(detailFieldVariants({ variant }), className)}
      data-testid={dataTestId}
      {...props}
    >
      {icon && (
        <div className={cn(iconWrapperVariants({ variant }), iconClassName)}>
          {icon}
        </div>
      )}
      <div className="flex flex-col min-w-0 flex-1">
        <span className={cn(labelVariants({ variant }), labelClassName)}>
          {label}
        </span>
        <span className={cn(valueVariants({ variant }), valueClassName)}>
          {value}
        </span>
      </div>
    </div>
  );
}

export { detailFieldVariants };
