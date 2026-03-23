"use client";

import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Container } from "@/components/ui/container";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Star, Clock, MapPin, Languages, Phone, Video, Search, RefreshCw, SlidersHorizontal, UserX } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Image from "next/image";

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  experience: string;
  languages: string[];
  rating: number;
  reviews: number;
  availability: string;
  imageUrl: string;
  fee: string;
  location: string;
}

export default function DoctorsDirectory() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("relevance");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchDoctors = useCallback(async (showRefreshIndicator = false) => {
    if (showRefreshIndicator) setIsRefreshing(true);
    try {
      const res = await fetch("/api/doctors", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch doctors");
      const data = await res.json();
      setDoctors(data);
    } catch (error) {
      console.error("Error fetching professionals:", error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDoctors();
    
    // Simulate real-time updates every 30 seconds
    const interval = setInterval(() => {
      fetchDoctors();
    }, 30000);
    
    return () => clearInterval(interval);
  }, [fetchDoctors]);

  const filteredDoctors = doctors.filter((doc) =>
    doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.specialty.toLowerCase().includes(searchQuery.toLowerCase())
  ).sort((a, b) => {
    switch (sortBy) {
      case "stories-desc":
        return b.reviews - a.reviews;
      case "experience-desc":
        return parseInt(b.experience) - parseInt(a.experience);
      case "fee-desc":
        return parseInt(b.fee.replace(/\D/g, '')) - parseInt(a.fee.replace(/\D/g, ''));
      case "fee-asc":
        return parseInt(a.fee.replace(/\D/g, '')) - parseInt(b.fee.replace(/\D/g, ''));
      case "rating":
        return b.rating - a.rating;
      case "relevance":
      default:
        // Prioritize online doctors, then alphabetical
        if (a.availability === "Online Now" && b.availability !== "Online Now") return -1;
        if (b.availability === "Online Now" && a.availability !== "Online Now") return 1;
        return a.name.localeCompare(b.name);
    }
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Online Now":
        return "bg-green-500/10 text-green-600 border-green-500/30";
      case "In a Session":
        return "bg-orange-500/10 text-orange-600 border-orange-500/30";
      case "Available in 30m":
        return "bg-blue-500/10 text-blue-600 border-blue-500/30";
      default:
        return "bg-muted/50 text-muted-foreground border-border/50";
    }
  };

  const StatusIndicator = ({ status }: { status: string }) => {
    if (status === "Online Now") {
      return (
        <span className="relative flex h-2.5 w-2.5 mr-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
        </span>
      );
    }
    
    let colorClass = "bg-muted-foreground";
    if (status === "In a Session") colorClass = "bg-orange-500";
    if (status === "Available in 30m") colorClass = "bg-blue-500";
    
    return <span className={`relative inline-flex rounded-full h-2 w-2 mr-2 ${colorClass}`}></span>;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background pt-20">
        <Loader2 className="w-10 h-10 animate-spin text-primary opacity-80" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pt-24 pb-12 overflow-hidden">
      <Container>
        <div className="max-w-5xl mx-auto space-y-10">
          
          {/* Header Section */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="space-y-3"
            >
              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground">
                Find a Professional
              </h1>
              <p className="text-muted-foreground text-lg md:text-xl max-w-2xl leading-relaxed">
                Connect with verified mental health experts. Real-time availability helps you find immediate support.
              </p>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Button 
                variant="outline" 
                size="default" 
                onClick={() => fetchDoctors(true)}
                className="w-full md:w-auto shadow-sm hover:bg-primary/5 transition-colors"
                disabled={isRefreshing}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`} />
                Refresh Status
              </Button>
            </motion.div>
          </div>

          {/* Search Bar */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="flex flex-col sm:flex-row gap-4 relative z-10 p-2 border border-border/50 bg-card/30 backdrop-blur-md rounded-2xl shadow-sm"
          >
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input 
                placeholder="Search by name or specialty (e.g. Clinical Psychologist)..." 
                className="pl-12 h-14 text-base bg-transparent border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            <div className="w-px bg-border/50 hidden sm:block mx-2 shrink-0"></div>
            
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full sm:w-[260px] h-14 bg-transparent border-none shadow-none focus:ring-0 focus:ring-offset-0">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-muted-foreground" />
                  <SelectValue placeholder="Sort By" />
                </div>
              </SelectTrigger>
              <SelectContent className="rounded-xl border-border/50 shadow-lg">
                <SelectItem value="relevance">Relevance & Availability</SelectItem>
                <SelectItem value="stories-desc">Patient Stories - High to Low</SelectItem>
                <SelectItem value="experience-desc">Experience - High to Low</SelectItem>
                <SelectItem value="rating">Highest Rated</SelectItem>
                <SelectItem value="fee-desc">Consultation Fee - High to Low</SelectItem>
                <SelectItem value="fee-asc">Consultation Fee - Low to High</SelectItem>
              </SelectContent>
            </Select>
          </motion.div>

          {/* Doctors Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-10">
            {filteredDoctors.map((doc, idx) => (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ 
                  type: "spring", 
                  stiffness: 100, 
                  damping: 15,
                  delay: Math.min(idx * 0.05, 0.5) 
                }}
              >
                <Card className="h-full flex flex-col border border-border/40 hover:border-primary/30 transition-all duration-500 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] dark:hover:shadow-[0_8px_30px_rgba(var(--primary),0.07)] bg-card/60 backdrop-blur-md rounded-2xl overflow-hidden group">
                  <div className="flex flex-row gap-5 items-start p-6 pb-4 relative z-10">
                    <div className="relative w-20 h-20 rounded-full overflow-hidden border-[3px] border-background shadow-md group-hover:scale-105 transition-transform duration-500 shrink-0">
                      <Image 
                        src={doc.imageUrl} 
                        alt={doc.name} 
                        fill 
                        className="object-cover"
                        sizes="80px"
                      />
                    </div>
                    <div className="flex-1 space-y-1.5 overflow-hidden pt-1">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-xl md:text-2xl font-bold truncate tracking-tight text-foreground/90 group-hover:text-primary transition-colors" title={doc.name}>{doc.name}</CardTitle>
                      </div>
                      <CardDescription className="text-primary/90 font-medium text-sm md:text-base">{doc.specialty}</CardDescription>
                      
                      <div className="flex items-center gap-1.5 mt-3">
                        <Badge variant="outline" className={`font-medium px-2.5 py-0.5 border ${getStatusColor(doc.availability)} bg-background/50 backdrop-blur-sm shadow-sm`}>
                          <StatusIndicator status={doc.availability} />
                          {doc.availability}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <CardContent className="pt-4 px-6 pb-6 flex-1 flex flex-col justify-between space-y-6 relative z-10 bg-gradient-to-b from-transparent to-muted/20">
                    <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2.5">
                        <div className="p-1.5 rounded-md bg-yellow-500/10 shrink-0">
                          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        </div>
                        <div>
                          <span className="font-semibold text-foreground">{doc.rating}</span>
                          <span className="text-xs ml-1">({doc.reviews})</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <div className="p-1.5 rounded-md bg-primary/10 shrink-0">
                          <Clock className="w-4 h-4 text-primary" />
                        </div>
                        <span className="font-medium text-foreground/80">{doc.experience} exp.</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <div className="p-1.5 rounded-md bg-primary/10 shrink-0">
                          <Languages className="w-4 h-4 text-primary" />
                        </div>
                        <span className="truncate font-medium text-foreground/80" title={doc.languages.join(", ")}>{doc.languages.join(", ")}</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <div className="p-1.5 rounded-md bg-primary/10 shrink-0">
                          <MapPin className="w-4 h-4 text-primary" />
                        </div>
                        <span className="truncate font-medium text-foreground/80" title={doc.location}>{doc.location}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-border/40">
                      <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Consultation</span>
                        <span className="font-bold text-lg text-foreground">{doc.fee}</span>
                      </div>
                      <div className="flex gap-2.5">
                        <Button size="icon" variant="outline" className="h-10 w-10 rounded-xl hover:bg-primary/5 hover:text-primary transition-colors border-border/50 shadow-sm shrink-0">
                          <Phone className="w-4 h-4" />
                        </Button>
                        <Button className="h-10 px-5 rounded-xl gap-2 font-semibold shadow-sm hover:shadow-md transition-all active:scale-95" variant={doc.availability === "Online Now" ? "default" : "secondary"}>
                          <Video className="w-4 h-4" />
                          Consult
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
            
            {filteredDoctors.length === 0 && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="col-span-full py-20 flex flex-col items-center justify-center text-center space-y-5 border-2 border-dashed border-primary/20 rounded-3xl bg-card/30 backdrop-blur-sm"
              >
                <div className="p-5 rounded-full bg-primary/10 shadow-[0_0_20px_rgba(var(--primary),0.1)]">
                  <UserX className="w-12 h-12 text-primary/60" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-foreground">No professionals found</h3>
                  <p className="text-muted-foreground mt-2 max-w-sm mx-auto text-lg">We couldn&apos;t find any matches for &quot;<span className="font-medium text-foreground">{searchQuery}</span>&quot;</p>
                </div>
                <Button variant="outline" className="mt-2 rounded-xl" onClick={() => setSearchQuery("")}>
                  Clear Search Filters
                </Button>
              </motion.div>
            )}
          </div>

        </div>
      </Container>
    </div>
  );
}
