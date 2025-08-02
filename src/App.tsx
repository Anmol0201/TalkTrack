import { useState, useEffect } from "react";
import { ThemeProvider } from "@/components/theme-provider";
import { ModeToggle } from "@/components/mode-toggle";
import { FileUpload } from "@/components/file-upload";
import { StatsCards } from "@/components/stats-cards";
import { TimelineChart } from "@/components/timeline-chart";
import { ActivityChart } from "@/components/activity-chart";
import { TalkTrackLogo } from "@/components/talktrack-logo";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { WhatsAppProcessor, type ChatMessage } from "@/lib/whatsapp-processor";
import {
  PDFReportGenerator,
  WhatsAppIntegration,
  type ReportData,
} from "@/lib/pdf-generator";
import {
  MessageSquare,
  TrendingUp,
  Users,
  Calendar,
  Sparkles,
  BarChart3,
  Clock,
  Zap,
  Download,
  Search,
  Filter,
  Heart,
  Laugh,
  Angry,
  Smile,
  Star,
  Share2,
  FileText,
  MessageCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

function App() {
  const [chatData, setChatData] = useState<ChatMessage[]>([]);
  const [selectedUser, setSelectedUser] = useState<string>("Overall");
  const [processor] = useState(() => new WhatsAppProcessor());
  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [currentView, setCurrentView] = useState<
    "overview" | "timeline" | "insights" | "sentiment"
  >("overview");

  const handleFileUpload = async (content: string) => {
    setIsLoading(true);
    try {
      // Simulate processing delay for better UX
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const processedData = processor.preprocess(content);
      setChatData(processedData);
      setSelectedUser("Overall");
    } finally {
      setIsLoading(false);
    }
  };

  const users =
    chatData.length > 0
      ? [
          "Overall",
          ...Array.from(
            new Set(
              chatData
                .map((msg) => msg.user)
                .filter((user) => user !== "group_notification" && user)
            )
          ).sort(),
        ]
      : [];

  const stats =
    chatData.length > 0 ? processor.fetchStats(selectedUser, chatData) : null;
  const monthlyTimeline =
    chatData.length > 0
      ? processor.monthlyTimeline(selectedUser, chatData)
      : [];
  const dailyTimeline =
    chatData.length > 0 ? processor.dailyTimeline(selectedUser, chatData) : [];
  const weekActivity =
    chatData.length > 0
      ? processor.weekActivityMap(selectedUser, chatData)
      : {};
  const monthActivity =
    chatData.length > 0
      ? processor.monthActivityMap(selectedUser, chatData)
      : {};
  const busyUsers =
    chatData.length > 0 && selectedUser === "Overall"
      ? processor.mostBusyUsers(chatData)
      : null;
  const commonWords =
    chatData.length > 0
      ? processor.mostCommonWords(selectedUser, chatData)
      : [];
  const emojiData =
    chatData.length > 0 ? processor.emojiAnalysis(selectedUser, chatData) : [];

  // New features
  const filteredData = chatData.filter((msg) => {
    if (
      searchTerm &&
      !msg.message.toLowerCase().includes(searchTerm.toLowerCase())
    )
      return false;
    if (dateRange.start && new Date(msg.date) < new Date(dateRange.start))
      return false;
    if (dateRange.end && new Date(msg.date) > new Date(dateRange.end))
      return false;
    return true;
  });

  const responseTimes =
    chatData.length > 0 ? calculateResponseTimes(chatData) : [];
  const sentimentData =
    chatData.length > 0 ? analyzeSentiment(chatData, selectedUser) : null;

  function calculateResponseTimes(messages: ChatMessage[]) {
    const times: { user: string; avgResponse: number }[] = [];
    // Simple response time calculation
    for (let i = 1; i < messages.length; i++) {
      const curr = messages[i];
      const prev = messages[i - 1];
      if (curr.user !== prev.user) {
        const timeDiff =
          new Date(curr.date).getTime() - new Date(prev.date).getTime();
        times.push({ user: curr.user, avgResponse: timeDiff / (1000 * 60) }); // minutes
      }
    }
    return times.slice(0, 10);
  }

  function analyzeSentiment(messages: ChatMessage[], user: string) {
    const filtered =
      user === "Overall"
        ? messages
        : messages.filter((msg) => msg.user === user);

    const positive = [
      "good",
      "great",
      "awesome",
      "love",
      "happy",
      "yes",
      "perfect",
      "amazing",
      "😄",
      "😊",
      "❤️",
      "👍",
    ];
    const negative = [
      "bad",
      "hate",
      "no",
      "terrible",
      "angry",
      "sad",
      "awful",
      "😢",
      "😠",
      "👎",
    ];

    let positiveCount = 0;
    let negativeCount = 0;
    let neutralCount = 0;

    filtered.forEach((msg) => {
      const text = msg.message.toLowerCase();
      if (positive.some((word) => text.includes(word))) positiveCount++;
      else if (negative.some((word) => text.includes(word))) negativeCount++;
      else neutralCount++;
    });

    return {
      positive: positiveCount,
      negative: negativeCount,
      neutral: neutralCount,
    };
  }

  function exportReport() {
    if (!stats) return;

    const reportData: ReportData = {
      user: selectedUser,
      stats,
      sentiment: sentimentData,
      topWords: commonWords.slice(0, 10),
      topEmojis: emojiData.slice(0, 10),
      busyUsers: busyUsers && selectedUser === "Overall" ? busyUsers : null,
      generatedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `talktrack-report-${selectedUser}-${
      new Date().toISOString().split("T")[0]
    }.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  async function exportPDFReport() {
    if (!stats) return;

    const reportData: ReportData = {
      user: selectedUser,
      stats,
      sentiment: sentimentData,
      topWords: commonWords.slice(0, 10),
      topEmojis: emojiData.slice(0, 10),
      busyUsers: busyUsers && selectedUser === "Overall" ? busyUsers : null,
      generatedAt: new Date().toISOString(),
    };

    const generator = new PDFReportGenerator();
    await generator.generateReport(reportData);
    generator.save(
      `TalkTrack-${selectedUser}-${new Date().toISOString().split("T")[0]}.pdf`
    );
  }

  function shareToWhatsApp() {
    if (!stats) return;

    const reportData: ReportData = {
      user: selectedUser,
      stats,
      sentiment: sentimentData,
      topWords: commonWords.slice(0, 10),
      topEmojis: emojiData.slice(0, 10),
      busyUsers: busyUsers && selectedUser === "Overall" ? busyUsers : null,
      generatedAt: new Date().toISOString(),
    };

    const message = WhatsAppIntegration.generateShareableMessage(reportData);
    WhatsAppIntegration.shareToWhatsApp(message);
  }

  return (
    <ThemeProvider defaultTheme="dark" storageKey="talktrack-theme">
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-950 dark:via-blue-950 dark:to-indigo-950 transition-all duration-1000">
        {/* Enhanced Animated Background Elements */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          {/* Primary Floating Orb */}
          <motion.div
            className="absolute -top-20 -right-20 w-96 h-96 bg-gradient-to-br from-blue-400/30 via-purple-500/20 to-cyan-400/30 rounded-full blur-3xl"
            animate={{
              scale: [1, 1.3, 1],
              rotate: [0, 180, 360],
              x: [0, 50, 0],
              y: [0, -30, 0],
            }}
            transition={{
              duration: 25,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />

          {/* Secondary Floating Orb */}
          <motion.div
            className="absolute -bottom-20 -left-20 w-80 h-80 bg-gradient-to-br from-emerald-400/25 via-teal-500/20 to-blue-400/25 rounded-full blur-3xl"
            animate={{
              scale: [1.2, 1, 1.2],
              rotate: [360, 180, 0],
              x: [0, -40, 0],
              y: [0, 40, 0],
            }}
            transition={{
              duration: 30,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />

          {/* Tertiary Accent Orb */}
          <motion.div
            className="absolute top-1/2 left-1/2 w-64 h-64 bg-gradient-to-br from-pink-400/20 via-purple-500/15 to-indigo-400/20 rounded-full blur-3xl"
            animate={{
              scale: [1, 1.1, 1],
              rotate: [0, -90, 0],
              x: [-100, 100, -100],
              y: [-50, 50, -50],
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />

          {/* Floating Particles */}
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full opacity-30"
              style={{
                left: `${20 + i * 15}%`,
                top: `${30 + i * 10}%`,
              }}
              animate={{
                y: [0, -100, 0],
                x: [0, 50, 0],
                opacity: [0.3, 0.7, 0.3],
                scale: [1, 1.5, 1],
              }}
              transition={{
                duration: 4 + i,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 0.5,
              }}
            />
          ))}
        </div>

        {/* Header */}
        <header className="sticky top-0 z-50 w-full border-b border-white/20 bg-white/80 backdrop-blur-xl supports-[backdrop-filter]:bg-white/60 dark:bg-gray-900/80 dark:supports-[backdrop-filter]:bg-gray-900/60 shadow-lg shadow-blue-500/5">
          <div className="container flex h-20 items-center px-6">
            <motion.div
              className="flex items-center space-x-4"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              <TalkTrackLogo size="lg" className="h-12 w-12" />
              <div className="flex flex-col">
                <motion.h1
                  className="text-2xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-600 bg-clip-text text-transparent"
                  animate={{
                    backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  style={{ backgroundSize: "200% 200%" }}
                >
                  TalkTrack
                </motion.h1>
                <motion.p
                  className="text-sm text-muted-foreground font-medium"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  Advanced Chat Analytics
                </motion.p>
              </div>
            </motion.div>

            {/* Navigation Tabs */}
            {chatData.length > 0 && (
              <motion.div
                className="hidden md:flex items-center space-x-2 mx-8"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.5 }}
              >
                {[
                  { key: "overview", label: "Overview", icon: BarChart3 },
                  { key: "timeline", label: "Timeline", icon: Clock },
                  { key: "insights", label: "Insights", icon: Zap },
                  { key: "sentiment", label: "Sentiment", icon: Heart },
                ].map(({ key, label, icon: Icon }, index) => (
                  <motion.div
                    key={key}
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button
                      variant={currentView === key ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setCurrentView(key as any)}
                      className={`flex items-center gap-2 relative overflow-hidden transition-all duration-300 ${
                        currentView === key
                          ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg shadow-blue-500/25"
                          : "hover:bg-white/10 dark:hover:bg-white/5"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {label}
                      {currentView === key && (
                        <motion.div
                          layoutId="activeTab"
                          className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 -z-10"
                          transition={{
                            type: "spring",
                            bounce: 0.2,
                            duration: 0.6,
                          }}
                        />
                      )}
                    </Button>
                  </motion.div>
                ))}
              </motion.div>
            )}

            <div className="ml-auto flex items-center space-x-3">
              {chatData.length > 0 && (
                <motion.div
                  className="flex items-center gap-2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6, duration: 0.5 }}
                >
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2 glass hover:bg-white/20 dark:hover:bg-white/10 border-white/30"
                      onClick={exportReport}
                    >
                      <Download className="h-4 w-4" />
                      JSON
                    </Button>
                  </motion.div>
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2 glass hover:bg-white/20 dark:hover:bg-white/10 border-white/30"
                      onClick={exportPDFReport}
                    >
                      <FileText className="h-4 w-4" />
                      PDF
                    </Button>
                  </motion.div>
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button
                      variant="default"
                      size="sm"
                      className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-lg shadow-green-500/25"
                      onClick={shareToWhatsApp}
                    >
                      <MessageCircle className="h-4 w-4" />
                      Share
                    </Button>
                  </motion.div>
                </motion.div>
              )}
              <motion.div
                whileHover={{ scale: 1.05, rotate: 180 }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.3 }}
              >
                <ModeToggle />
              </motion.div>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-6 py-12 space-y-12 relative">
          {isLoading ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center justify-center min-h-[400px]"
            >
              <div className="text-center space-y-4">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full mx-auto"
                />
                <h3 className="text-xl font-semibold">
                  Processing Your Chat...
                </h3>
                <p className="text-muted-foreground">
                  Analyzing patterns and extracting insights
                </p>
              </div>
            </motion.div>
          ) : chatData.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-6xl mx-auto"
            >
              {/* Enhanced Hero Section */}
              <div className="text-center mb-24">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.8, ease: "easeOut" }}
                  className="mb-16"
                >
                  <motion.div
                    className="inline-flex items-center justify-center w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 via-purple-600 to-cyan-500 mb-12 shadow-2xl shadow-blue-500/25 relative"
                    animate={{
                      rotate: [0, 5, -5, 0],
                      scale: [1, 1.05, 1],
                    }}
                    transition={{
                      duration: 6,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    <BarChart3 className="h-16 w-16 text-white" />

                    {/* Floating mini icons around the main icon */}
                    {[MessageSquare, Users, Heart, TrendingUp].map(
                      (Icon, index) => (
                        <motion.div
                          key={index}
                          className="absolute w-8 h-8 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center"
                          style={{
                            top: `${
                              20 + Math.sin((index * Math.PI) / 2) * 60
                            }px`,
                            left: `${
                              20 + Math.cos((index * Math.PI) / 2) * 60
                            }px`,
                          }}
                          animate={{
                            rotate: [0, 360],
                            scale: [1, 1.2, 1],
                          }}
                          transition={{
                            duration: 8 + index,
                            repeat: Infinity,
                            ease: "easeInOut",
                            delay: index * 0.5,
                          }}
                        >
                          <Icon className="h-4 w-4 text-white" />
                        </motion.div>
                      )
                    )}
                  </motion.div>

                  <motion.h2
                    className="text-7xl md:text-8xl font-bold tracking-tight mb-10 bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 dark:from-white dark:via-blue-200 dark:to-purple-200 bg-clip-text text-transparent leading-tight"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.8 }}
                  >
                    Unlock Your
                    <br />
                    <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-600 bg-clip-text text-transparent">
                      Chat Universe
                    </span>
                  </motion.h2>

                  <motion.p
                    className="text-2xl md:text-3xl text-muted-foreground max-w-4xl mx-auto leading-relaxed font-light"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6, duration: 0.8 }}
                  >
                    Transform your WhatsApp conversations into powerful
                    analytics.
                    <br className="hidden md:block" />
                    Discover hidden patterns, track sentiment, and gain
                    meaningful insights
                    <br className="hidden md:block" />
                    from your digital relationships.
                  </motion.p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.8, duration: 0.6 }}
                  className="mb-20"
                >
                  <FileUpload onFileUpload={handleFileUpload} />
                </motion.div>
              </div>

              {/* Enhanced Features Grid */}
              <motion.div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-24"
                initial={{ opacity: 0, y: 60 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.0, duration: 0.8 }}
              >
                {[
                  {
                    icon: TrendingUp,
                    title: "Activity Trends",
                    description:
                      "Track message patterns, peak hours, and communication rhythms over time",
                    gradient: "from-blue-500 to-cyan-500",
                    delay: 0,
                  },
                  {
                    icon: Users,
                    title: "User Analytics",
                    description:
                      "Discover who's most active, response patterns, and communication styles",
                    gradient: "from-purple-500 to-pink-500",
                    delay: 0.1,
                  },
                  {
                    icon: Heart,
                    title: "Sentiment Analysis",
                    description:
                      "Analyze emotional tone and mood patterns in your conversations",
                    gradient: "from-green-500 to-emerald-500",
                    delay: 0.2,
                  },
                  {
                    icon: Sparkles,
                    title: "Smart Insights",
                    description:
                      "AI-powered insights about your communication habits and relationships",
                    gradient: "from-orange-500 to-red-500",
                    delay: 0.3,
                  },
                ].map(
                  (
                    { icon: Icon, title, description, gradient, delay },
                    index
                  ) => (
                    <motion.div
                      key={title}
                      className="glass rounded-3xl p-8 text-center hover:scale-105 transition-all duration-500 group cursor-pointer relative overflow-hidden"
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 1.0 + delay, duration: 0.6 }}
                      whileHover={{
                        y: -10,
                        transition: { duration: 0.3 },
                      }}
                    >
                      {/* Animated background gradient */}
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-10 transition-opacity duration-500"
                        style={{
                          background: `linear-gradient(135deg, var(--tw-gradient-stops))`,
                        }}
                      />

                      <motion.div
                        className={`w-20 h-20 bg-gradient-to-br ${gradient} rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-black/10 relative overflow-hidden`}
                        whileHover={{
                          rotate: 12,
                          scale: 1.1,
                        }}
                        transition={{ duration: 0.3 }}
                      >
                        <Icon className="h-10 w-10 text-white relative z-10" />

                        {/* Shimmer effect */}
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                          animate={{
                            x: ["-100%", "100%"],
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                        />
                      </motion.div>

                      <motion.h3
                        className="text-xl font-bold mb-4 text-gray-900 dark:text-white"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.2 + delay }}
                      >
                        {title}
                      </motion.h3>

                      <motion.p
                        className="text-sm text-muted-foreground leading-relaxed"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.3 + delay }}
                      >
                        {description}
                      </motion.p>
                    </motion.div>
                  )
                )}
              </motion.div>

              {/* Stats Preview */}
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16"
              >
                {[
                  {
                    icon: MessageSquare,
                    label: "Messages Analyzed",
                    value: "1M+",
                  },
                  { icon: Users, label: "Active Users", value: "50K+" },
                  { icon: Star, label: "Insights Generated", value: "100K+" },
                  { icon: Clock, label: "Hours Saved", value: "10K+" },
                ].map(({ icon: Icon, label, value }, index) => (
                  <motion.div
                    key={label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.9 + index * 0.1 }}
                    className="text-center"
                  >
                    <Icon className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                    <div className="text-2xl font-bold text-blue-600">
                      {value}
                    </div>
                    <div className="text-sm text-muted-foreground">{label}</div>
                  </motion.div>
                ))}
              </motion.div>

              {/* How it works */}
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.8, duration: 0.8 }}
                className="text-center"
              >
                <motion.h3
                  className="text-4xl md:text-5xl font-bold mb-16 bg-gradient-to-r from-gray-900 to-blue-800 dark:from-white dark:to-blue-200 bg-clip-text text-transparent"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.9, duration: 0.6 }}
                >
                  How TalkTrack Works
                </motion.h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
                  {[
                    {
                      step: 1,
                      title: "Export Your Chat",
                      description:
                        "Export your WhatsApp chat from the app settings. We support all chat formats and languages.",
                      gradient: "from-blue-500 to-cyan-500",
                      delay: 0,
                    },
                    {
                      step: 2,
                      title: "AI-Powered Analysis",
                      description:
                        "Our advanced algorithms analyze patterns, sentiment, and extract meaningful insights from your data.",
                      gradient: "from-purple-500 to-pink-500",
                      delay: 0.2,
                    },
                    {
                      step: 3,
                      title: "Discover Insights",
                      description:
                        "Explore interactive dashboards, generate reports, and uncover hidden patterns in your conversations.",
                      gradient: "from-green-500 to-emerald-500",
                      delay: 0.4,
                    },
                  ].map(
                    ({ step, title, description, gradient, delay }, index) => (
                      <motion.div
                        key={step}
                        className="space-y-8 relative"
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 2.0 + delay, duration: 0.6 }}
                      >
                        {/* Connecting line for non-mobile */}
                        {index < 2 && (
                          <motion.div
                            className="hidden md:block absolute top-6 left-full w-16 h-0.5 bg-gradient-to-r from-current to-transparent opacity-30"
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ delay: 2.2 + delay, duration: 0.8 }}
                          />
                        )}

                        <motion.div
                          className={`w-16 h-16 bg-gradient-to-br ${gradient} text-white rounded-2xl flex items-center justify-center mx-auto font-bold text-2xl shadow-xl shadow-black/20 relative overflow-hidden`}
                          whileHover={{
                            scale: 1.1,
                            rotate: 5,
                          }}
                          transition={{ duration: 0.3 }}
                        >
                          {step}

                          {/* Pulse effect */}
                          <motion.div
                            className="absolute inset-0 bg-white/20 rounded-2xl"
                            animate={{
                              scale: [1, 1.2, 1],
                              opacity: [0.5, 0, 0.5],
                            }}
                            transition={{
                              duration: 2,
                              repeat: Infinity,
                              ease: "easeInOut",
                            }}
                          />
                        </motion.div>

                        <motion.h4
                          className="text-2xl font-bold text-gray-900 dark:text-white"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 2.1 + delay }}
                        >
                          {title}
                        </motion.h4>

                        <motion.p
                          className="text-muted-foreground leading-relaxed text-lg"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 2.2 + delay }}
                        >
                          {description}
                        </motion.p>
                      </motion.div>
                    )
                  )}
                </div>
              </motion.div>
            </motion.div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={currentView}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                {/* Enhanced Controls */}
                <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
                  {/* User Selection */}
                  <div className="flex flex-wrap gap-2">
                    {users.map((user, index) => (
                      <Button
                        key={`user-${index}-${user}`}
                        variant={selectedUser === user ? "default" : "outline"}
                        onClick={() => setSelectedUser(user)}
                        className="glass hover:scale-105 transition-all duration-200"
                        size="sm"
                      >
                        {user}
                      </Button>
                    ))}
                  </div>

                  {/* Search and Filter */}
                  <div className="flex gap-2 items-center">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <input
                        type="text"
                        placeholder="Search messages..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-2 border rounded-lg glass text-sm w-40"
                      />
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2"
                    >
                      <Filter className="h-4 w-4" />
                      Filter
                    </Button>
                  </div>
                </div>

                {/* Dynamic Content Based on Current View */}
                {currentView === "overview" && (
                  <>
                    {/* Stats Cards */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                    >
                      {stats && <StatsCards stats={stats} />}
                    </motion.div>

                    {/* Charts Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                      >
                        <TimelineChart
                          data={monthlyTimeline}
                          title="Monthly Activity"
                        />
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                      >
                        <TimelineChart
                          data={dailyTimeline}
                          title="Daily Activity"
                        />
                      </motion.div>
                    </div>
                  </>
                )}

                {currentView === "timeline" && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                    >
                      <ActivityChart
                        data={weekActivity}
                        title="Weekly Activity Map"
                      />
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 }}
                    >
                      <ActivityChart
                        data={monthActivity}
                        title="Monthly Activity Map"
                      />
                    </motion.div>
                  </div>
                )}

                {currentView === "sentiment" && sentimentData && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <Card className="glass">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Smile className="h-5 w-5 text-green-500" />
                          Positive Messages
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold text-green-500">
                          {sentimentData.positive}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Messages with positive sentiment
                        </p>
                      </CardContent>
                    </Card>

                    <Card className="glass">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Angry className="h-5 w-5 text-red-500" />
                          Negative Messages
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold text-red-500">
                          {sentimentData.negative}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Messages with negative sentiment
                        </p>
                      </CardContent>
                    </Card>

                    <Card className="glass">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <MessageSquare className="h-5 w-5 text-blue-500" />
                          Neutral Messages
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold text-blue-500">
                          {sentimentData.neutral}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Messages with neutral sentiment
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                )}

                {currentView === "insights" && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Most Active Users */}
                    {busyUsers &&
                      busyUsers.users &&
                      selectedUser === "Overall" && (
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.6 }}
                        >
                          <Card className="glass">
                            <CardHeader>
                              <CardTitle className="flex items-center gap-2">
                                <Users className="h-5 w-5" />
                                Most Active Users
                              </CardTitle>
                            </CardHeader>
                            <CardContent>
                              <div className="space-y-4">
                                {Object.entries(busyUsers.users)
                                  .sort(
                                    ([, a], [, b]) =>
                                      (b as number) - (a as number)
                                  )
                                  .slice(0, 5)
                                  .map(([user, count], index) => (
                                    <div
                                      key={`active-user-${index}-${user}`}
                                      className="flex items-center justify-between p-3 rounded-lg bg-white/10 dark:bg-black/10 border border-white/20 dark:border-white/10"
                                    >
                                      <div className="flex items-center gap-3">
                                        <div
                                          className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${
                                            index === 0
                                              ? "bg-gradient-to-r from-yellow-400 to-yellow-600"
                                              : index === 1
                                              ? "bg-gradient-to-r from-gray-400 to-gray-600"
                                              : index === 2
                                              ? "bg-gradient-to-r from-orange-400 to-orange-600"
                                              : "bg-gradient-to-r from-blue-400 to-blue-600"
                                          }`}
                                        >
                                          {index + 1}
                                        </div>
                                        <div>
                                          <div className="font-medium text-sm">
                                            {user}
                                          </div>
                                          <div className="text-xs text-muted-foreground">
                                            {busyUsers.percentages?.[user] || 0}
                                            % of messages
                                          </div>
                                        </div>
                                      </div>
                                      <div className="text-right">
                                        <div className="text-lg font-bold text-primary">
                                          {count}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                          messages
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                              </div>
                            </CardContent>
                          </Card>
                        </motion.div>
                      )}{" "}
                    {/* Most Common Words */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.7 }}
                    >
                      <Card className="glass">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2">
                            <MessageSquare className="h-5 w-5" />
                            Most Used Words
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            {commonWords && commonWords.length > 0 ? (
                              commonWords.slice(0, 8).map((wordData, index) => (
                                <div
                                  key={`word-${index}-${wordData.word}`}
                                  className="flex items-center justify-between"
                                >
                                  <span className="font-medium text-sm">
                                    {wordData.word}
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                                      <div
                                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-500"
                                        style={{
                                          width: `${
                                            commonWords.length > 0
                                              ? (wordData.count /
                                                  Math.max(
                                                    ...commonWords.map(
                                                      (w) => w.count
                                                    )
                                                  )) *
                                                100
                                              : 0
                                          }%`,
                                        }}
                                      />
                                    </div>
                                    <span className="text-xs text-muted-foreground min-w-[2rem] text-right">
                                      {wordData.count}
                                    </span>
                                  </div>
                                </div>
                              ))
                            ) : (
                              <p className="text-sm text-muted-foreground">
                                No word data available
                              </p>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                    {/* Emoji Analysis */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.8 }}
                    >
                      <Card className="glass">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2">
                            <Sparkles className="h-5 w-5" />
                            Top Emojis
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-4 gap-4">
                            {emojiData && emojiData.length > 0 ? (
                              emojiData.slice(0, 8).map((emojiItem, index) => (
                                <motion.div
                                  key={`emoji-${index}-${emojiItem.emoji}`}
                                  className="text-center p-2 hover:bg-muted/50 rounded-lg transition-colors"
                                  whileHover={{ scale: 1.1 }}
                                >
                                  <div className="text-2xl mb-1">
                                    {emojiItem.emoji}
                                  </div>
                                  <div className="text-xs text-muted-foreground font-medium">
                                    {emojiItem.count}
                                  </div>
                                </motion.div>
                              ))
                            ) : (
                              <p className="text-sm text-muted-foreground col-span-4">
                                No emoji data available
                              </p>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  </div>
                )}

                {/* Response Time Analysis (New Feature) */}
                {responseTimes.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.9 }}
                  >
                    <Card className="glass">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Clock className="h-5 w-5" />
                          Response Time Analysis
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {responseTimes
                            .slice(0, 5)
                            .map(({ user, avgResponse }) => (
                              <div
                                key={`response-${user}`}
                                className="flex items-center justify-between"
                              >
                                <span className="font-medium text-sm">
                                  {user}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {avgResponse < 60
                                    ? `${Math.round(avgResponse)}m`
                                    : `${Math.round(avgResponse / 60)}h`}
                                </span>
                              </div>
                            ))}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>
    </ThemeProvider>
  );
}

export default App;
