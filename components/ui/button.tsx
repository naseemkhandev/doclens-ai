import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const buttonVariants = cva(
  "group/button select-none transition-colors disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        plain: "disabled:cursor-default",
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        action: "bg-action text-action-foreground hover:bg-action-hover",
        account:
          "mt-2 w-full border border-input bg-white text-[#21172e] shadow-sm hover:border-primary hover:text-[#603db5] dark:border-white/80 dark:hover:border-primary",
        header:
          "bg-[#19181c] text-white hover:bg-[#413548] dark:bg-[#efeafc] dark:text-[#21172e] dark:hover:bg-white",
        contrast: "bg-contrast text-white hover:bg-contrast-hover",
        secondary: "bg-secondary text-secondary-foreground hover:bg-primary/20",
        outline:
          "border border-input bg-card text-card-foreground hover:border-primary/40 hover:bg-accent hover:text-accent-foreground",
        ghost:
          "text-foreground hover:bg-accent hover:text-accent-foreground aria-expanded:bg-accent",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        auto: "",
        default: "h-11 gap-2 px-5 text-sm",
        xs: "h-7 gap-1 px-2.5 text-xs",
        sm: "h-9 gap-1.5 px-4 text-sm",
        lg: "h-12 gap-2.5 px-5 text-[15px]",
        icon: "size-10",
        "icon-xs": "size-7",
        "icon-sm": "size-9",
        "icon-lg": "size-12",
      },
    },
    compoundVariants: [
      {
        size: [
          "default",
          "xs",
          "sm",
          "lg",
          "icon",
          "icon-xs",
          "icon-sm",
          "icon-lg",
        ],
        className:
          "inline-flex shrink-0 items-center justify-center rounded-full font-semibold whitespace-nowrap disabled:opacity-50",
      },
    ],
    defaultVariants: { variant: "default", size: "default" },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      data-variant={variant}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Button, buttonVariants };
