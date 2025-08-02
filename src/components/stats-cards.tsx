import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ChatStats } from "@/lib/whatsapp-processor";
import { MessageCircle, Type, Image, Link } from "lucide-react";
import { motion } from "framer-motion";

interface StatsCardsProps {
  stats: ChatStats;
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      title: "Total Messages",
      value: stats.numMessages.toLocaleString(),
      icon: MessageCircle,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      title: "Total Words",
      value: stats.words.toLocaleString(),
      icon: Type,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
    },
    {
      title: "Media Shared",
      value: stats.numMediaMessages.toLocaleString(),
      icon: Image,
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
    },
    {
      title: "Links Shared",
      value: stats.numLinks.toLocaleString(),
      icon: Link,
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, index) => (
        <motion.div
          key={card.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Card className="glass hover:shadow-lg transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {card.title}
              </CardTitle>
              <div
                className={`w-8 h-8 rounded-lg ${card.bgColor} flex items-center justify-center`}
              >
                <card.icon className={`w-4 h-4 ${card.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
