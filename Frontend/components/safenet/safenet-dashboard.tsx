"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Shield,
  AlertTriangle,
  Phone,
  MapPin,
  Heart,
  Wifi,
  WifiOff,
  Battery,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SOSButton } from "./sos-button";
import { EmergencyContacts } from "./emergency-contacts";
import { DisasterAlerts } from "./disaster-alerts";
import { SafetyChecklist } from "./safety-checklist";
import { cn } from "@/lib/utils";

interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  email?: string;
  relationship: string;
  address?: string;
  isAvailable?: boolean;
  priority: "high" | "medium" | "low";
}

interface SafetyAlert {
  id: string;
  type: "weather" | "emergency" | "fire" | "flood" | "earthquake" | "storm";
  title: string;
  description: string;
  severity: "low" | "medium" | "high" | "critical";
  location: string;
  timestamp: Date;
  instructions?: string[];
  resources?: {
    name: string;
    url: string;
  }[];
  isActive: boolean;
}

export function SafeNetDashboard() {
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>([
    {
      id: "1",
      name: "Emergency Services",
      phone: "911",
      relationship: "Emergency",
      isAvailable: true,
      priority: "high",
    },
    {
      id: "2",
      name: "Dr. Sarah Johnson",
      phone: "+1-555-0123",
      relationship: "Primary Care",
      isAvailable: true,
      priority: "high",
    },
    {
      id: "3",
      name: "Mike Chen",
      phone: "+1-555-0456",
      relationship: "Family",
      isAvailable: false,
      priority: "medium",
    },
  ]);

  const [safetyAlerts, setSafetyAlerts] = useState<SafetyAlert[]>([]);

  const [connectionStatus, setConnectionStatus] = useState({
    online: true,
    battery: 85,
    signal: "strong",
  });

  // Monitor connection and battery status
  useEffect(() => {
    const handleOnline = () => setConnectionStatus(prev => ({ ...prev, online: true }));
    const handleOffline = () => setConnectionStatus(prev => ({ ...prev, online: false }));

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    if ('getBattery' in navigator) {
      // @ts-ignore
      navigator.getBattery().then((battery: any) => {
        const updateBatteryInfo = () => {
          setConnectionStatus(prev => ({
            ...prev,
            battery: Math.round(battery.level * 100)
          }));
        };

        updateBatteryInfo();
        battery.addEventListener('levelchange', updateBatteryInfo);

        return () => {
          battery.removeEventListener('levelchange', updateBatteryInfo);
        };
      });
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const quickActions = [
    {
      title: "Emergency SOS",
      description: "Send immediate help",
      icon: AlertTriangle,
      color: "text-red-500",
      bgColor: "bg-red-500/5 hover:bg-red-500/10 border-red-500/20 hover:border-red-500/30",
      action: () => {
        // SOS button handles this
      },
    },
    {
      title: "Call Emergency",
      description: "Dial 911 directly",
      icon: Phone,
      color: "text-blue-500",
      bgColor: "bg-blue-500/5 hover:bg-blue-500/10 border-blue-500/20 hover:border-blue-500/30",
      action: () => window.location.href = "tel:911",
    },
    {
      title: "Share Location",
      description: "Send current position",
      icon: MapPin,
      color: "text-emerald-500",
      bgColor: "bg-emerald-500/5 hover:bg-emerald-500/10 border-emerald-500/20 hover:border-emerald-500/30",
      action: () => {
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              const locationUrl = `https://maps.google.com/?q=${position.coords.latitude},${position.coords.longitude}`;
              window.open(locationUrl, '_blank');
            }
          );
        }
      },
    },
    {
      title: "Safety Check",
      description: "Mark yourself safe",
      icon: Heart,
      color: "text-purple-500",
      bgColor: "bg-purple-500/5 hover:bg-purple-500/10 border-purple-500/20 hover:border-purple-500/30",
      action: () => {
        console.log("Safety check-in completed");
      },
    },
  ];

  return (
    <div className="space-y-8 pb-10">
      {/* Connection Status */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Card className="border-primary/20 bg-card/60 backdrop-blur-md shadow-sm overflow-hidden relative">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-transparent pointer-events-none" />
          <CardContent className="p-5">
            <div className="flex items-center justify-between relative z-10">
              <div className="flex items-center gap-4">
                {connectionStatus.online ? (
                  <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-green-500/20 border border-green-500/30">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-40"></span>
                    <Wifi className="h-4 w-4 text-green-500" />
                  </div>
                ) : (
                  <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-red-500/20 border border-red-500/30">
                    <WifiOff className="h-4 w-4 text-red-500" />
                  </div>
                )}
                <div>
                  <p className="font-semibold text-foreground">
                    {connectionStatus.online ? "System Online" : "System Offline"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5 font-medium">
                    {connectionStatus.online
                      ? "All safety protocols active"
                      : "Limited offline functionality"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm font-medium">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Battery className={cn("h-4 w-4", connectionStatus.battery <= 20 ? "text-red-500" : "")} />
                  <span className={connectionStatus.battery <= 20 ? "text-red-500" : ""}>{connectionStatus.battery}%</span>
                </div>
                <Badge variant={connectionStatus.online ? "outline" : "destructive"} className="shadow-sm">
                  {connectionStatus.signal}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Quick Actions Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {quickActions.map((action, index) => (
          <motion.div
            key={action.title}
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 100, delay: index * 0.1 }}
          >
            <Card
              className={cn(
                "cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-md",
                "backdrop-blur-sm",
                action.bgColor
              )}
              onClick={action.action}
            >
              <CardContent className="p-5 flex flex-col items-center justify-center text-center h-full">
                <div className={cn("p-3 rounded-2xl mb-3 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]", action.bgColor.split(' ')[0], "border", action.bgColor.split(' ')[2])}>
                  <action.icon className={cn("h-6 w-6", action.color)} />
                </div>
                <h3 className="font-bold text-sm mb-1 text-foreground/90">{action.title}</h3>
                <p className="text-xs text-muted-foreground font-medium">{action.description}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Emergency Contacts */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <EmergencyContacts
          contacts={emergencyContacts}
          onContactsChange={setEmergencyContacts}
        />
      </motion.div>

      {/* Disaster Alerts */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <DisasterAlerts
          alerts={safetyAlerts}
          onAlertsChange={setSafetyAlerts}
        />
      </motion.div>

      {/* Safety Checklist */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <SafetyChecklist />
      </motion.div>

      {/* Floating SOS Button for Mobile */}
      <div className="lg:hidden fixed bottom-6 right-6 z-50">
        <SOSButton variant="floating" />
      </div>
    </div>
  );
}
