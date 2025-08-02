import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Zap,
  Smartphone,
  Globe,
  Shield,
  AlertCircle,
  CheckCircle,
  Clock,
  Wifi,
  WifiOff,
} from "lucide-react";

interface RealTimeFeatureProps {
  onConnect?: () => void;
}

export function RealTimeFeatures({ onConnect }: RealTimeFeatureProps) {
  const [isConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<
    "idle" | "connecting" | "connected" | "error"
  >("idle");

  const handleConnect = async () => {
    setConnectionStatus("connecting");

    // Execute onConnect callback if provided
    if (onConnect) {
      onConnect();
    }

    // Simulate connection process
    setTimeout(() => {
      // For now, this is a demo - real implementation would need WhatsApp Business API
      setConnectionStatus("error"); // Show that this needs proper setup
      setTimeout(() => setConnectionStatus("idle"), 3000);
    }, 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Real-time Connection Status */}
      <Card className="glass">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-yellow-500" />
            Real-time WhatsApp Integration
            <Badge
              variant={isConnected ? "default" : "secondary"}
              className="ml-auto"
            >
              {isConnected ? "Connected" : "Not Connected"}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800">
            <div className="flex-shrink-0">
              {connectionStatus === "idle" && (
                <WifiOff className="h-5 w-5 text-gray-500" />
              )}
              {connectionStatus === "connecting" && (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                >
                  <Wifi className="h-5 w-5 text-blue-500" />
                </motion.div>
              )}
              {connectionStatus === "connected" && (
                <CheckCircle className="h-5 w-5 text-green-500" />
              )}
              {connectionStatus === "error" && (
                <AlertCircle className="h-5 w-5 text-red-500" />
              )}
            </div>
            <div className="flex-grow">
              <div className="font-medium text-sm">
                {connectionStatus === "idle" && "Ready to Connect"}
                {connectionStatus === "connecting" &&
                  "Connecting to WhatsApp Business API..."}
                {connectionStatus === "connected" && "Connected to WhatsApp"}
                {connectionStatus === "error" &&
                  "Connection requires WhatsApp Business API setup"}
              </div>
              <div className="text-xs text-muted-foreground">
                {connectionStatus === "idle" &&
                  "Click connect to enable real-time features"}
                {connectionStatus === "connecting" &&
                  "Establishing secure connection..."}
                {connectionStatus === "connected" &&
                  "Real-time analytics active"}
                {connectionStatus === "error" &&
                  "Please configure WhatsApp Business API credentials"}
              </div>
            </div>
          </div>

          <Button
            onClick={handleConnect}
            disabled={connectionStatus === "connecting"}
            className="w-full"
            variant={connectionStatus === "error" ? "destructive" : "default"}
          >
            {connectionStatus === "connecting" ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-4 h-4 mr-2"
                >
                  <Clock className="h-4 w-4" />
                </motion.div>
                Connecting...
              </>
            ) : (
              <>
                <Smartphone className="h-4 w-4 mr-2" />
                {connectionStatus === "error"
                  ? "Setup Required"
                  : "Connect to WhatsApp"}
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Features Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="glass">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Globe className="h-4 w-4 text-blue-500" />
              Live Analytics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-xs text-muted-foreground">
              • Real-time message analysis
            </div>
            <div className="text-xs text-muted-foreground">
              • Live sentiment tracking
            </div>
            <div className="text-xs text-muted-foreground">
              • Instant activity alerts
            </div>
            <Badge variant="outline" className="text-xs">
              Coming Soon
            </Badge>
          </CardContent>
        </Card>

        <Card className="glass">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Shield className="h-4 w-4 text-green-500" />
              Privacy & Security
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-xs text-muted-foreground">
              • End-to-end encryption
            </div>
            <div className="text-xs text-muted-foreground">
              • Local data processing
            </div>
            <div className="text-xs text-muted-foreground">
              • No message storage
            </div>
            <Badge variant="default" className="text-xs bg-green-600">
              Secured
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Implementation Guide */}
      <Card className="glass border-amber-200 dark:border-amber-800">
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2 text-amber-600 dark:text-amber-400">
            <AlertCircle className="h-4 w-4" />
            Real-time Implementation Guide
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="text-sm text-muted-foreground">
            To enable real-time WhatsApp integration, you'll need:
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs">
              <div className="w-4 h-4 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold">
                1
              </div>
              <span>WhatsApp Business API access</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <div className="w-4 h-4 rounded-full bg-purple-500 text-white flex items-center justify-center font-bold">
                2
              </div>
              <span>Webhook configuration for real-time messages</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <div className="w-4 h-4 rounded-full bg-green-500 text-white flex items-center justify-center font-bold">
                3
              </div>
              <span>Backend server for message processing</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <div className="w-4 h-4 rounded-full bg-orange-500 text-white flex items-center justify-center font-bold">
                4
              </div>
              <span>WebSocket connection for live updates</span>
            </div>
          </div>

          <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-950/30 rounded-lg border border-amber-200 dark:border-amber-800">
            <div className="text-xs text-amber-700 dark:text-amber-300">
              <strong>Note:</strong> Real-time WhatsApp integration requires
              WhatsApp Business API approval and proper backend infrastructure.
              This feature is currently in development.
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
