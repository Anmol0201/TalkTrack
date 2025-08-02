import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { motion } from "framer-motion";

interface ActivityChartProps {
  data: Record<string, number>;
  title: string;
  color?: string;
}

export function ActivityChart({
  data,
  title,
  color = "#10b981",
}: ActivityChartProps) {
  const chartData = Object.entries(data).map(([key, value]) => ({
    name: key,
    value: value,
  }));

  return (
    <motion.div
      id="activity-chart"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="glass">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis
                  dataKey="name"
                  fontSize={12}
                  tick={{ fill: "currentColor" }}
                  axisLine={{ stroke: "currentColor", opacity: 0.3 }}
                />
                <YAxis
                  fontSize={12}
                  tick={{ fill: "currentColor" }}
                  axisLine={{ stroke: "currentColor", opacity: 0.3 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    color: "hsl(var(--card-foreground))",
                  }}
                />
                <Bar dataKey="value" fill={color} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
