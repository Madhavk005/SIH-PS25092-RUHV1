"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  Cloud,
  CloudRain,
  Zap,
  Wind,
  MapPin,
  Clock,
  ExternalLink,
  Bell,
  CheckCircle,
  X,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface DisasterAlert {
  id: string;
  type: "weather" | "fire" | "flood" | "earthquake" | "storm" | "emergency";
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

interface DisasterAlertsProps {
  alerts: DisasterAlert[];
  onAlertsChange: (alerts: DisasterAlert[]) => void;
}

const alertTypes = [
  { value: "weather", label: "Weather", icon: Cloud, color: "text-blue-500", bg: "bg-blue-500/10", border: "border-blue-500/20" },
  { value: "fire", label: "Fire", icon: Zap, color: "text-red-500", bg: "bg-red-500/10", border: "border-red-500/20" },
  { value: "flood", label: "Flood", icon: CloudRain, color: "text-cyan-500", bg: "bg-cyan-500/10", border: "border-cyan-500/20" },
  { value: "earthquake", label: "Earthquake", icon: AlertTriangle, color: "text-orange-500", bg: "bg-orange-500/10", border: "border-orange-500/20" },
  { value: "storm", label: "Storm", icon: Wind, color: "text-indigo-500", bg: "bg-indigo-500/10", border: "border-indigo-500/20" },
  { value: "emergency", label: "Emergency", icon: Bell, color: "text-purple-500", bg: "bg-purple-500/10", border: "border-purple-500/20" },
];

const mockAlerts: DisasterAlert[] = [
  {
    id: "1",
    type: "weather",
    title: "Severe Thunderstorm Warning",
    description: "Damaging winds, large hail, and heavy rain expected. Take shelter immediately.",
    severity: "high",
    location: "Downtown Area",
    timestamp: new Date(),
    instructions: [
      "Move to interior room on lowest floor",
      "Stay away from windows",
      "Avoid using electrical appliances",
      "Have emergency kit ready",
    ],
    resources: [
      { name: "Weather Service", url: "https://weather.gov" },
      { name: "Emergency Management", url: "https://fema.gov" },
    ],
    isActive: true,
  },
  {
    id: "2",
    type: "fire",
    title: "Wildfire Evacuation Order",
    description: "Immediate evacuation ordered for zones A-1 through A-3 due to approaching wildfire.",
    severity: "critical",
    location: "Northern District",
    timestamp: new Date(Date.now() - 30 * 60 * 1000),
    instructions: [
      "Evacuate immediately",
      "Follow designated evacuation routes",
      "Take emergency kit and important documents",
      "Check on neighbors",
      "Do not return until authorized",
    ],
    resources: [
      { name: "Evacuation Map", url: "https://evacuation-map.local" },
      { name: "Fire Department", url: "https://firedept.gov" },
    ],
    isActive: true,
  },
  {
    id: "3",
    type: "flood",
    title: "Flood Watch",
    description: "Minor flooding possible in low-lying areas. Monitor conditions closely.",
    severity: "medium",
    location: "Riverside Area",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    instructions: [
      "Monitor local weather updates",
      "Prepare emergency kit",
      "Know evacuation routes",
      "Move valuables to higher ground",
    ],
    resources: [
      { name: "Flood Information", url: "https://floodsmart.gov" },
    ],
    isActive: true,
  },
];

export function DisasterAlerts({ alerts, onAlertsChange }: DisasterAlertsProps) {
  const [localAlerts, setLocalAlerts] = useState<DisasterAlert[]>(mockAlerts);
  const [notificationEnabled, setNotificationEnabled] = useState(true);
  const [selectedAlert, setSelectedAlert] = useState<DisasterAlert | null>(null);

  const getSeverityStyles = (severity: string) => {
    switch (severity) {
      case "critical":
        return { wrapper: "border-red-500/40 bg-red-500/5 shadow-[0_0_15px_rgba(239,68,68,0.1)]", badge: "bg-red-500 text-white border-transparent", icon: "text-red-500", bg: "bg-red-500/10 border-red-500/20" };
      case "high":
        return { wrapper: "border-orange-500/30 bg-orange-500/5 shadow-[0_0_10px_rgba(249,115,22,0.05)]", badge: "bg-orange-500 text-white border-transparent", icon: "text-orange-500", bg: "bg-orange-500/10 border-orange-500/20" };
      case "medium":
        return { wrapper: "border-yellow-500/20 bg-yellow-500/5", badge: "bg-yellow-500/20 text-yellow-600 border-yellow-500/30", icon: "text-yellow-500", bg: "bg-yellow-500/10 border-yellow-500/20" };
      case "low":
        return { wrapper: "border-green-500/20 bg-green-500/5", badge: "bg-green-500/20 text-green-600 border-green-500/30", icon: "text-green-500", bg: "bg-green-500/10 border-green-500/20" };
      default:
        return { wrapper: "border-muted bg-muted/10", badge: "bg-muted text-muted-foreground border-transparent", icon: "text-muted-foreground", bg: "bg-muted/20 border-border" };
    }
  };

  const getSeverityIcon = (severity: string, className?: string) => {
    switch (severity) {
      case "critical":
        return <AlertTriangle className={cn("h-5 w-5", className)} />;
      case "high":
        return <AlertTriangle className={cn("h-5 w-5", className)} />;
      case "medium":
        return <Clock className={cn("h-5 w-5", className)} />;
      case "low":
        return <CheckCircle className={cn("h-5 w-5", className)} />;
      default:
        return <CheckCircle className={cn("h-5 w-5", className)} />;
    }
  };

  const handleDismissAlert = (e: React.MouseEvent, alertId: string) => {
    e.stopPropagation();
    const updatedAlerts = localAlerts.map(alert =>
      alert.id === alertId ? { ...alert, isActive: false } : alert
    );
    setLocalAlerts(updatedAlerts);
    onAlertsChange(updatedAlerts);
  };

  const activeAlerts = localAlerts.filter(alert => alert.isActive);
  const criticalAlerts = activeAlerts.filter(alert => alert.severity === "critical");
  const highAlerts = activeAlerts.filter(alert => alert.severity === "high");

  return (
    <div className="space-y-6">
      {/* Alert Settings */}
      <Card className="border-primary/20 bg-card/60 backdrop-blur-md shadow-sm">
        <CardContent className="p-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20">
                <Bell className="h-5 w-5 text-primary" />
              </div>
              <div>
                <Label htmlFor="notifications" className="text-base font-bold cursor-pointer">
                  Push Notifications
                </Label>
                <p className="text-sm text-muted-foreground font-medium mt-0.5">
                  Receive instant alerts for critical safety updates
                </p>
              </div>
            </div>
            <Switch
              id="notifications"
              checked={notificationEnabled}
              onCheckedChange={setNotificationEnabled}
              className="data-[state=checked]:bg-primary"
            />
          </div>
        </CardContent>
      </Card>

      {/* Critical Alerts Summary */}
      {(criticalAlerts.length > 0 || highAlerts.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {criticalAlerts.length > 0 && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring" }}>
              <Card className="border-red-500/30 bg-gradient-to-br from-red-500/10 to-transparent shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-3xl -mr-10 -mt-10" />
                <CardContent className="p-5 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2.5 mb-1.5">
                      <div className="relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-60"></span>
                        <AlertTriangle className="relative h-5 w-5 text-red-500" />
                      </div>
                      <span className="font-bold text-red-600 dark:text-red-400">
                        Critical Alerts
                      </span>
                    </div>
                    <p className="text-sm text-red-600/80 font-medium">
                      {criticalAlerts.length} critical alert{criticalAlerts.length > 1 ? 's' : ''} active
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {highAlerts.length > 0 && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", delay: 0.1 }}>
              <Card className="border-orange-500/30 bg-gradient-to-br from-orange-500/10 to-transparent shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl -mr-10 -mt-10" />
                <CardContent className="p-5 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2.5 mb-1.5">
                      <AlertTriangle className="h-5 w-5 text-orange-500" />
                      <span className="font-bold text-orange-600 dark:text-orange-400">
                        High Priority
                      </span>
                    </div>
                    <p className="text-sm text-orange-600/80 font-medium">
                      {highAlerts.length} high priority alert{highAlerts.length > 1 ? 's' : ''} active
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>
      )}

      {/* Active Alerts */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xl font-bold tracking-tight">Active Disasters Array</h3>
          <Badge variant="secondary" className="font-semibold px-3 text-sm rounded-full">
            {activeAlerts.length} Active
          </Badge>
        </div>

        {activeAlerts.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="border-dashed border-2 border-primary/20 bg-card/30 backdrop-blur-sm">
              <CardContent className="py-16 text-center flex flex-col items-center">
                <div className="p-4 rounded-full bg-green-500/10 mb-4 ring-8 ring-green-500/5">
                  <ShieldCheck className="h-10 w-10 text-green-500" />
                </div>
                <h3 className="text-xl font-bold mb-2">All Clear</h3>
                <p className="text-muted-foreground font-medium max-w-sm">
                  There are no active safety alerts in your monitored area right now.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <div className="grid gap-4">
            <AnimatePresence>
              {activeAlerts.map((alert, index) => {
                const styles = getSeverityStyles(alert.severity);
                const typeInfo = alertTypes.find(t => t.value === alert.type);
                
                return (
                  <motion.div
                    layout
                    key={alert.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 100, damping: 20, delay: index * 0.05 }}
                  >
                    <Card 
                      className={cn("border cursor-pointer transition-all hover:shadow-md group", styles.wrapper)}
                      onClick={() => setSelectedAlert(alert)}
                    >
                      <CardContent className="p-0">
                        <div className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                          
                          {/* Alert Header & Content */}
                          <div className="flex gap-4">
                            <div className={cn("shrink-0 p-3 rounded-xl border mt-0.5", typeInfo?.bg, typeInfo?.border)}>
                              {typeInfo && <typeInfo.icon className={cn("h-6 w-6", typeInfo.color)} />}
                            </div>
                            
                            <div className="space-y-2.5">
                              <div>
                                <h4 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors">{alert.title}</h4>
                                <div className="flex items-center gap-3 text-sm text-foreground/60 mt-1 font-medium">
                                  <span className="flex items-center gap-1.5 line-clamp-1"><MapPin className="h-3.5 w-3.5" />{alert.location}</span>
                                  <span>&bull;</span>
                                  <span className="flex items-center gap-1.5 shrink-0"><Clock className="h-3.5 w-3.5" />{alert.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                </div>
                              </div>
                              <p className="text-sm text-muted-foreground line-clamp-2 pr-4">{alert.description}</p>
                              
                              <div className="flex flex-wrap items-center gap-2 pt-1">
                                <Badge variant="outline" className={cn("px-2.5 rounded-md uppercase tracking-wider text-[10px]", styles.badge)}>
                                  {alert.severity}
                                </Badge>
                                <Badge variant="secondary" className="px-2.5 rounded-md text-[11px] font-medium bg-secondary/50">
                                  {typeInfo?.label}
                                </Badge>
                              </div>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex sm:flex-col items-center gap-2 ml-14 sm:ml-0 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0">
                            <Button
                              variant="ghost"
                              className="w-full sm:w-auto text-muted-foreground hover:text-foreground hover:bg-muted"
                              size="sm"
                              onClick={() => setSelectedAlert(alert)}
                            >
                              Details <ChevronRight className="h-4 w-4 ml-1" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => handleDismissAlert(e, alert.id)}
                              className="w-full sm:w-auto text-muted-foreground hover:text-red-500 hover:bg-red-500/10"
                            >
                              <X className="h-4 w-4 mr-2" /> Dismiss
                            </Button>
                          </div>

                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Alert Details Dialog */}
      <AnimatePresence>
        {selectedAlert && (
          <Dialog open={!!selectedAlert} onOpenChange={(open) => !open && setSelectedAlert(null)}>
            <DialogContent className="sm:max-w-[600px] border-border/50 bg-background/95 backdrop-blur-xl shadow-2xl p-0 overflow-hidden">
              {(() => {
                const styles = getSeverityStyles(selectedAlert.severity);
                const typeInfo = alertTypes.find(t => t.value === selectedAlert.type);
                
                return (
                  <>
                    <div className={cn("p-6 pb-0", styles.wrapper.split(' ')[1])}>
                      <DialogHeader>
                        <div className="flex justify-between items-start gap-4">
                          <div className="flex gap-4 items-start pb-4 border-b border-border/40 w-full">
                            <div className={cn("shrink-0 p-3 rounded-xl border mt-0.5 bg-background shadow-sm", styles.bg)}>
                              {getSeverityIcon(selectedAlert.severity, styles.icon)}
                            </div>
                            <div className="pt-0.5">
                              <Badge variant="outline" className={cn("px-2 mb-2 uppercase tracking-wider text-[10px]", styles.badge)}>
                                {selectedAlert.severity} SEVERITY
                              </Badge>
                              <DialogTitle className="text-2xl font-bold leading-tight">
                                {selectedAlert.title}
                              </DialogTitle>
                              <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-foreground/70 mt-3 border-t border-border/40 pt-3">
                                <div className="flex items-center gap-1.5 text-primary">
                                  <MapPin className="h-4 w-4" />
                                  {selectedAlert.location}
                                </div>
                                <div className="flex items-center gap-1.5 text-primary">
                                  <Clock className="h-4 w-4" />
                                  {selectedAlert.timestamp.toLocaleString()}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </DialogHeader>
                    </div>

                    <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
                      <div className="prose prose-sm dark:prose-invert">
                        <p className="text-[15px] leading-relaxed text-foreground/90">{selectedAlert.description}</p>
                      </div>

                      {selectedAlert.instructions && selectedAlert.instructions.length > 0 && (
                        <div className="bg-muted/30 border border-muted p-5 rounded-2xl">
                          <h4 className="font-bold text-base mb-3 flex items-center gap-2">
                            <ShieldCheck className="h-5 w-5 text-primary" /> Safety Instructions
                          </h4>
                          <ul className="space-y-3 pl-1">
                            {selectedAlert.instructions.map((instruction, index) => (
                              <li key={index} className="flex items-start gap-3">
                                <div className="shrink-0 rounded-full p-1 bg-green-500/20 mt-0.5">
                                  <CheckCircle className="h-3 w-3 text-green-500" />
                                </div>
                                <span className="text-sm font-medium">{instruction}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {selectedAlert.resources && selectedAlert.resources.length > 0 && (
                        <div>
                          <h4 className="font-bold text-sm text-muted-foreground uppercase tracking-wider mb-3 px-1">Authority Resources</h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {selectedAlert.resources.map((resource, index) => (
                              <Button
                                key={index}
                                variant="outline"
                                className="w-full justify-between hover:bg-primary/5 hover:text-primary transition-colors border-primary/20 h-auto py-3 px-4 rounded-xl"
                                onClick={() => window.open(resource.url, '_blank')}
                              >
                                <span className="font-semibold truncate">{resource.name}</span>
                                <ExternalLink className="h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                );
              })()}
            </DialogContent>
          </Dialog>
        )}
      </AnimatePresence>
    </div>
  );
}
