import React from "react";
import { OrderStatus } from "@/types/database";
import { CheckCircle2, Clock, Factory, Truck, PackageCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatusStepperProps {
  currentStatus: OrderStatus;
  trackingNumber?: string | null;
}

export function StatusStepper({ currentStatus, trackingNumber }: StatusStepperProps) {
  const steps: { key: OrderStatus; label: string; desc: string; icon: React.ElementType }[] = [
    {
      key: "pending",
      label: "Order Review",
      desc: "Artwork & specifications confirmed by QA team",
      icon: Clock,
    },
    {
      key: "manufacturing",
      label: "Eco-Production",
      desc: "Direct factory precision pressing & silkscreen printing",
      icon: Factory,
    },
    {
      key: "shipped",
      label: "Freight Transit",
      desc: trackingNumber ? `In transit via ${trackingNumber}` : "Dispatched via Australian Port & Freight carrier",
      icon: Truck,
    },
    {
      key: "delivered",
      label: "Delivered",
      desc: "Delivered to recipient warehouse loading dock",
      icon: PackageCheck,
    },
  ];

  const statusOrder: OrderStatus[] = ["pending", "manufacturing", "shipped", "delivered"];
  const currentIndex = statusOrder.indexOf(currentStatus);

  return (
    <div className="w-full py-4">
      <div className="relative flex flex-col md:flex-row justify-between gap-6 md:gap-0">
        {/* Horizontal Connector Line for Desktop */}
        <div className="hidden md:block absolute top-6 left-10 right-10 h-0.5 bg-stone-200 -z-0">
          <div
            className="h-full bg-[#114C4A] transition-all duration-500"
            style={{
              width: `${(Math.max(currentIndex, 0) / (steps.length - 1)) * 100}%`,
            }}
          />
        </div>

        {steps.map((step, idx) => {
          const isComplete = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          const isUpcoming = idx > currentIndex;
          const StepIcon = step.icon;

          return (
            <div
              key={step.key}
              className="flex md:flex-col items-start md:items-center gap-4 md:gap-2 flex-1 relative z-10"
            >
              <div
                className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 shrink-0 shadow-sm",
                  isComplete && "bg-[#114C4A] text-white shadow-[#114C4A]/20",
                  isCurrent && "bg-[#114C4A] text-[#86EFAC] ring-4 ring-teal-100 ring-offset-2",
                  isUpcoming && "bg-white text-stone-400 border border-stone-200"
                )}
              >
                {isComplete ? (
                  <CheckCircle2 className="w-6 h-6 text-[#86EFAC]" />
                ) : (
                  <StepIcon className="w-6 h-6" />
                )}
              </div>

              <div className="md:text-center">
                <span
                  className={cn(
                    "block font-display text-sm font-bold tracking-tight",
                    isCurrent && "text-[#114C4A]",
                    isComplete && "text-stone-900",
                    isUpcoming && "text-stone-400"
                  )}
                >
                  {step.label}
                </span>
                <p className="text-xs text-stone-500 max-w-[200px] mt-0.5 leading-snug">
                  {step.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
