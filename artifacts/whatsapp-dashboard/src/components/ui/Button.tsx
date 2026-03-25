import * as React from "react"
import { cn } from "@/lib/utils"
import { Loader2 } from "lucide-react"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost' | 'destructive' | 'secondary';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  isLoading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', isLoading, children, disabled, ...props }, ref) => {
    const variants = {
      default: [
        "bg-primary text-primary-foreground font-semibold",
        "shadow-md shadow-primary/25",
        "hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/35 hover:-translate-y-0.5",
        "active:translate-y-0 active:shadow-md",
      ].join(' '),
      destructive: [
        "bg-destructive text-destructive-foreground font-semibold",
        "shadow-md shadow-destructive/20",
        "hover:bg-destructive/90 hover:shadow-lg hover:shadow-destructive/30 hover:-translate-y-0.5",
        "active:translate-y-0",
      ].join(' '),
      outline: [
        "border-[1.5px] border-border bg-transparent text-foreground font-medium",
        "hover:bg-muted/60 hover:border-muted-foreground/40",
        "active:bg-muted",
      ].join(' '),
      secondary: [
        "bg-secondary text-secondary-foreground font-medium",
        "hover:bg-secondary/70",
        "active:bg-secondary/90",
      ].join(' '),
      ghost: [
        "bg-transparent text-foreground font-medium",
        "hover:bg-muted/60",
        "active:bg-muted",
      ].join(' '),
    };

    const sizes = {
      default: "h-11 px-5 py-2 text-sm",
      sm: "h-9 px-3.5 text-xs rounded-lg",
      lg: "h-13 px-8 text-base rounded-xl",
      icon: "h-11 w-11 p-0",
    };

    return (
      <button
        ref={ref}
        disabled={isLoading || disabled}
        className={cn(
          "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl",
          "transition-all duration-200 ease-out",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
          "disabled:pointer-events-none disabled:opacity-50",
          "select-none",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin shrink-0" />
            {children}
          </>
        ) : children}
      </button>
    )
  }
)
Button.displayName = "Button"

export { Button }
