import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from "recharts";
import { TrendingUp, Download, Calendar, BarChart3, PieChart as PieChartIcon, Activity } from "lucide-react";
import type { Analytics } from "@shared/schema";

interface PerformanceMetrics {
  totalReturn: string;
  sharpeRatio: string;
  maxDrawdown: string;
  winRate: string;
  totalTrades: number;
  avgTrade: string;
  bestTrade: string;
  worstTrade: string;
}

interface RiskMetrics {
  var: string;
  beta: string;
  volatility: string;
  sortino: string;
}

export default function Analytics() {
  const [timeRange, setTimeRange] = useState("30d");
  
  const { data: analytics = [], isLoading } = useQuery<Analytics[]>({
    queryKey: ["/api/analytics", { 
      startDate: getStartDate(timeRange).toISOString(),
      endDate: new Date().toISOString()
    }],
  });

  // Mock performance metrics - in production, these would be calculated from real data
  const performanceMetrics: PerformanceMetrics = {
    totalReturn: "+24.5%",
    sharpeRatio: "1.45",
    maxDrawdown: "-5.2%",
    winRate: "78.5%",
    totalTrades: 156,
    avgTrade: "+₹1,245",
    bestTrade: "+₹8,450",
    worstTrade: "-₹2,340",
  };

  const riskMetrics: RiskMetrics = {
    var: "₹12,450",
    beta: "0.85",
    volatility: "18.2%",
    sortino: "1.68",
  };

  // Generate sample equity curve data
  const equityCurveData = generateEquityCurveData(30);
  const monthlyReturnsData = generateMonthlyReturnsData();
  const tradeDistributionData = generateTradeDistributionData();

  function getStartDate(range: string): Date {
    const now = new Date();
    switch (range) {
      case "7d":
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      case "30d":
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      case "90d":
        return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      case "1y":
        return new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
      default:
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }
  }

  function generateEquityCurveData(days: number) {
    const data = [];
    let value = 100000;
    for (let i = 0; i < days; i++) {
      const change = (Math.random() - 0.45) * 2000; // Slight upward bias
      value += change;
      data.push({
        date: new Date(Date.now() - (days - i) * 24 * 60 * 60 * 1000).toLocaleDateString(),
        value: Math.round(value),
        return: ((value - 100000) / 100000 * 100).toFixed(2),
      });
    }
    return data;
  }

  function generateMonthlyReturnsData() {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map(month => ({
      month,
      return: (Math.random() * 10 - 2).toFixed(2), // Random returns between -2% and 8%
    }));
  }

  function generateTradeDistributionData() {
    return [
      { name: 'Winning Trades', value: 78, color: '#10b981' },
      { name: 'Losing Trades', value: 22, color: '#ef4444' },
    ];
  }

  const handleExportReport = () => {
    // In production, this would generate and download a comprehensive report
    console.log("Exporting analytics report for period:", timeRange);
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-24 skeleton rounded-xl"></div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-6">
          <div className="h-80 skeleton rounded-xl"></div>
          <div className="h-80 skeleton rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Performance Analytics</h2>
        <div className="flex space-x-3">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-40 form-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 Days</SelectItem>
              <SelectItem value="30d">Last 30 Days</SelectItem>
              <SelectItem value="90d">Last 3 Months</SelectItem>
              <SelectItem value="1y">Last Year</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={handleExportReport} className="bg-blue-600 hover:bg-blue-700">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="trading-card">
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold text-profit">{performanceMetrics.totalReturn}</div>
            <div className="text-sm text-gray-400">Total Return</div>
          </CardContent>
        </Card>

        <Card className="trading-card">
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold">{performanceMetrics.sharpeRatio}</div>
            <div className="text-sm text-gray-400">Sharpe Ratio</div>
          </CardContent>
        </Card>

        <Card className="trading-card">
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold text-loss">{performanceMetrics.maxDrawdown}</div>
            <div className="text-sm text-gray-400">Max Drawdown</div>
          </CardContent>
        </Card>

        <Card className="trading-card">
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold">{performanceMetrics.winRate}</div>
            <div className="text-sm text-gray-400">Win Rate</div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="trading-card">
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center">
              <TrendingUp className="w-5 h-5 mr-2" />
              Equity Curve
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={equityCurveData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="date" 
                  stroke="#9ca3af"
                  fontSize={12}
                />
                <YAxis 
                  stroke="#9ca3af"
                  fontSize={12}
                  tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}K`}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                  formatter={(value: any) => [`₹${value.toLocaleString()}`, 'Portfolio Value']}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="trading-card">
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center">
              <BarChart3 className="w-5 h-5 mr-2" />
              Monthly Returns
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyReturnsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="month" 
                  stroke="#9ca3af"
                  fontSize={12}
                />
                <YAxis 
                  stroke="#9ca3af"
                  fontSize={12}
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                  formatter={(value: any) => [`${value}%`, 'Return']}
                />
                <Bar
                  dataKey="return"
                  fill={(entry: any) => parseFloat(entry) >= 0 ? '#10b981' : '#ef4444'}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Trade Distribution and Risk Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="trading-card">
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center">
              <PieChartIcon className="w-5 h-5 mr-2" />
              Trade Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={tradeDistributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {tradeDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                  formatter={(value: any) => [`${value}%`, 'Percentage']}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center space-x-6 mt-4">
              {tradeDistributionData.map((entry, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: entry.color }}
                  />
                  <span className="text-sm text-gray-400">{entry.name}</span>
                  <span className="text-sm font-medium">{entry.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="trading-card">
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center">
              <Activity className="w-5 h-5 mr-2" />
              Risk Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold">{riskMetrics.var}</div>
                <div className="text-sm text-gray-400">Value at Risk (95%)</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">{riskMetrics.beta}</div>
                <div className="text-sm text-gray-400">Beta</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">{riskMetrics.volatility}</div>
                <div className="text-sm text-gray-400">Volatility</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">{riskMetrics.sortino}</div>
                <div className="text-sm text-gray-400">Sortino Ratio</div>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <div className="text-sm font-medium text-gray-400 mb-2">Additional Metrics</div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Total Trades</span>
                <span className="font-medium">{performanceMetrics.totalTrades}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Average Trade</span>
                <span className="font-medium text-profit">{performanceMetrics.avgTrade}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Best Trade</span>
                <span className="font-medium text-profit">{performanceMetrics.bestTrade}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Worst Trade</span>
                <span className="font-medium text-loss">{performanceMetrics.worstTrade}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Summary */}
      <Card className="trading-card">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Performance Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h4 className="text-sm font-medium text-gray-400 mb-3">Return Metrics</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Total Return</span>
                  <span className="text-sm font-medium text-profit">{performanceMetrics.totalReturn}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Annualized Return</span>
                  <span className="text-sm font-medium text-profit">+31.2%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">CAGR</span>
                  <span className="text-sm font-medium text-profit">+28.7%</span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="text-sm font-medium text-gray-400 mb-3">Risk Metrics</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Sharpe Ratio</span>
                  <span className="text-sm font-medium">{performanceMetrics.sharpeRatio}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Max Drawdown</span>
                  <span className="text-sm font-medium text-loss">{performanceMetrics.maxDrawdown}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Volatility</span>
                  <span className="text-sm font-medium">{riskMetrics.volatility}</span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="text-sm font-medium text-gray-400 mb-3">Trade Statistics</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Win Rate</span>
                  <span className="text-sm font-medium">{performanceMetrics.winRate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Profit Factor</span>
                  <span className="text-sm font-medium">2.34</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Recovery Factor</span>
                  <span className="text-sm font-medium">4.71</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
