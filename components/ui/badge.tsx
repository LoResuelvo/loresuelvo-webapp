import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const statusText =
  "gap-1.5 rounded-none border-0 bg-transparent px-0 py-0 text-small before:size-1.5 before:shrink-0 before:rounded-full before:bg-current before:content-[''] has-[svg]:before:hidden"

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2 py-0.5 text-caption font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        outline: "border border-border text-foreground",
        // Estados: texto de color con un punto, sin fondo, para que no parezcan chips genéricos.
        neutral: `${statusText} text-badge-neutral-fg`,
        info: `${statusText} text-badge-info-fg`,
        pending: `${statusText} text-badge-pending-fg`,
        success: `${statusText} text-badge-success-fg`,
        danger: `${statusText} text-badge-danger-fg`,
        // Alias históricos
        warning: `${statusText} text-badge-pending-fg`,
        destructive: `${statusText} text-badge-danger-fg`,
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
