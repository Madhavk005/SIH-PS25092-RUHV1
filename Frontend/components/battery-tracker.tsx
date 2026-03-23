"use client";

import { useEffect, useRef, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Battery, BatteryCharging, BatteryWarning } from "lucide-react";

export function BatteryTracker() {
  const { toast } = useToast();
  const [level, setLevel] = useState<number | null>(null);
  const [charging, setCharging] = useState(false);
  const hasWarned20 = useRef(false);
  const hasWarned10 = useRef(false);

  useEffect(() => {
    // @ts-ignore - Battery API is not fully typed
    if ('getBattery' in navigator) {
      // @ts-ignore
      navigator.getBattery().then((battery: any) => {
        const updateBatteryInfo = () => {
          const currentLevel = Math.round(battery.level * 100);
          const isCharging = battery.charging;
          
          setLevel(currentLevel);
          setCharging(isCharging);
          
          if (!isCharging) {
            if (currentLevel <= 20 && currentLevel > 10 && !hasWarned20.current) {
              toast({
                title: "Low Battery Warning",
                description: `Your battery is at ${currentLevel}%. Consider plugging in your device to ensure uninterrupted access to SafeNet features.`,
                variant: "destructive",
                // @ts-ignore
                icon: <BatteryWarning className="h-5 w-5" />,
              });
              hasWarned20.current = true;
            } else if (currentLevel <= 10 && !hasWarned10.current) {
              toast({
                title: "Critical Battery Alert",
                description: `Your battery is critically low (${currentLevel}%). SafeNet emergency features may become unavailable soon!`,
                variant: "destructive",
                // @ts-ignore
                icon: <BatteryWarning className="h-5 w-5" />,
              });
              hasWarned10.current = true;
            }
          } else {
            // Reset warnings when plugged in
            hasWarned20.current = false;
            hasWarned10.current = false;
          }
        };

        // Initial check
        updateBatteryInfo();

        // Listen for changes
        battery.addEventListener('levelchange', updateBatteryInfo);
        battery.addEventListener('chargingchange', updateBatteryInfo);

        return () => {
          battery.removeEventListener('levelchange', updateBatteryInfo);
          battery.removeEventListener('chargingchange', updateBatteryInfo);
        };
      });
    }
  }, [toast]);

  if (level === null) return null;

  // Determine Icon and Color
  let Icon = Battery;
  let colorClass = "text-primary";
  let batteryHealthText = "Good";

  if (charging) {
    Icon = BatteryCharging;
    colorClass = "text-green-500 animate-pulse";
    batteryHealthText = "Charging...";
  } else if (level <= 20) {
    Icon = BatteryWarning;
    colorClass = "text-destructive animate-pulse";
    batteryHealthText = "Low Health";
  } else if (level <= 50) {
    colorClass = "text-yellow-500";
    batteryHealthText = "Fair";
  } else {
    colorClass = "text-primary";
    batteryHealthText = "Optimal";
  }

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-3 bg-card/80 backdrop-blur-md border border-primary/20 shadow-lg rounded-full px-4 py-2 hover:scale-105 transition-all duration-300">
      <div className={`p-1.5 rounded-full bg-background/50 ${colorClass}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="flex flex-col">
        <span className="text-sm font-bold tracking-tight">{level}% Battery</span>
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
          {batteryHealthText}
        </span>
      </div>
    </div>
  );
}
