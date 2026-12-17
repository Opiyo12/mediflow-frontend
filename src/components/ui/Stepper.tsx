import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

interface StepperProps {
  /** The name of each step, in order. */
  steps: string[];
  /** Index of the step the user is on (0 = first). */
  currentStep: number;
}

/** Shows progress through a multi-step form: done ✓, current, and upcoming steps. */
export function Stepper({ steps, currentStep }: StepperProps) {
  return (
    <ol className="flex items-center">
      {steps.map((step, index) => {
        const isDone = index < currentStep;
        const isCurrent = index === currentStep;
        const isLast = index === steps.length - 1;

        return (
          <li
            key={step}
            aria-current={isCurrent ? "step" : undefined}
            className={cn("flex items-center", !isLast && "flex-1")}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-colors duration-300",
                  isDone && "bg-primary text-on-primary",
                  isCurrent &&
                    "bg-primary-soft text-primary ring-2 ring-primary",
                  !isDone && !isCurrent && "bg-muted text-fg-muted",
                )}
              >
                {isDone ? (
                  <Check className="size-4" aria-hidden="true" />
                ) : (
                  index + 1
                )}
              </span>
              <span
                className={cn(
                  "hidden text-sm font-medium md:inline",
                  isCurrent ? "text-fg" : "text-fg-muted",
                )}
              >
                {step}
              </span>
            </div>

            {/* Line to the next step; fills in once this step is done. */}
            {!isLast && (
              <div className="mx-3 h-0.5 flex-1 rounded-full bg-line">
                <div
                  className={cn(
                    "h-full rounded-full bg-primary transition-all duration-500",
                    isDone ? "w-full" : "w-0",
                  )}
                />
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
