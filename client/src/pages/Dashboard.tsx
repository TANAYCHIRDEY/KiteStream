import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import TradingViewChart from "@/components/TradingViewChart";
import { useWebSocket } from "@/hooks/useWebSocket";
import { 
  TrendingUp, 
  Briefcase, 
  Target, 
  ArrowRightLeft,
  Play,
  Pause,
  Square,
  Settings,
  Plus,
  Minus,
  Eye,
  BarChart3
} from "lucide-react";

interface DashboardStats {
  totalPnL: string;
  activePositions: number;
  winRate: string;
  todayTrades: number;
}

interface MarketData {
  symbol: string;
  price: string;
  change: string;
  changePercent: string;
}

export default function Dashboard() {
  const [dashboardStats, setDashboardStats] = useState<DashboardStats>({
    totalPnL: "+₹45,230",
    activePositions: 12,
    winRate: "78.5%",
    todayTrades: 24,
  });

  const [marketData, setMarketData] = useState<MarketData[]>([
    { symbol: "NIFTY 50", price: "19,674.25", change: "+124.50", changePercent: "+0.64%" },
    { symbol: "SENSEX", price: "66,285.90", change: "-89.20", changePercent: "-0.13%" },
    { symbol: "BANK NIFTY", price: "45,123.75", change: "+234.80", changePercent: "+0.52%" },
  ]);

  const [botStatus, setBotStatus] = useState({
    status: "Active",
    strategy: "Momentum Alpha",
    runtime: "2h 34m",
    isRunning: true,
  });

  const [recentActivity, setRecentActivity] = useState([
    { type: "BUY", symbol: "RELIANCE", qty: 10, price: "₹2,456.50", time: "12:34" },
    { type: "SELL", symbol: "TCS", qty: 5, price: "₹3,245.75", time: "12:31" },
  ]);

  // WebSocket for real-time updates
  const { lastMessage } = useWebSocket();

  useEffect(() => {
    if (lastMessage?.type === 'marketData') {
      const data = lastMessage.data;
      setMarketData(prev => 
        prev.map(item => 
          item.symbol.includes(data.symbol) 
            ? { ...item, price: data.price, change: data.change, changePercent: data.changePercent }
            : item
        )
      );
    }
  }, [lastMessage]);

  // Simulate bot runtime updates
  useEffect(() => {
    const interval = setInterval(() => {
      if (botStatus.isRunning) {
        const [hours, minutes] = botStatus.runtime.split('h ');
        const h = parseInt(hours);
        const m = parseInt(minutes.replace('m', ''));
        const newMinutes = m + 1;
        const newHours = newMinutes >= 60 ? h + 1 : h;
        const finalMinutes = newMinutes >= 60 ? 0 : newMinutes;
        
        setBotStatus(prev => ({
          ...prev,
          runtime: `${newHours}h ${finalMinutes}m`
        }));
      }
    }, 60000);

    return () => clearInterval(interval);
  }, [botStatus.isRunning, botStatus.runtime]);

  const handleBotControl = (action: 'start' | 'pause' | 'stop') => {
    switch (action) {
      case 'start':
        setBotStatus(prev => ({ ...prev, status: "Active", isRunning: true }));
        break;
      case 'pause':
        setBotStatus(prev => ({ ...prev, status: "Paused", isRunning: false }));
        break;
      case 'stop':
        setBotStatus(prev => ({ ...prev, status: "Stopped", isRunning: false }));
        break;
    }
  };

  const quickActions = [
    { label: "Buy Order", icon: Plus, color: "btn-buy" },
    { label: "Sell Order", icon: Minus, color: "btn-sell" },
    { label: "Watchlist", icon: Eye, color: "btn-neutral" },
    { label: "Analysis", icon: BarChart3, color: "btn-neutral" },
  ];

  return (
    <div className="p-6 space-y-6 fade-in">
      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="trading-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Total P&L</p>
                <p className="text-2xl font-bold text-profit">{dashboardStats.totalPnL}</p>
              </div>
              <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="trading-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Active Positions</p>
                <p className="text-2xl font-bold">{dashboardStats.activePositions}</p>
              </div>
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <Briefcase className="w-6 h-6 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="trading-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Win Rate</p>
                <p className="text-2xl font-bold">{dashboardStats.winRate}</p>
              </div>
              <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <Target className="w-6 h-6 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="trading-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Today's Trades</p>
                <p className="text-2xl font-bold">{dashboardStats.todayTrades}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                <ArrowRightLeft className="w-6 h-6 text-yellow-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts and Bot Control Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* TradingView Chart */}
        <div className="lg:col-span-2">
          <Card className="trading-card">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold">Live Chart</CardTitle>
                <div className="flex space-x-2">
                  <Button variant="ghost" size="sm" className="text-xs">1M</Button>
                  <Button variant="default" size="sm" className="text-xs">5M</Button>
                  <Button variant="ghost" size="sm" className="text-xs">15M</Button>
                  <Button variant="ghost" size="sm" className="text-xs">1H</Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <TradingViewChart height={400} />
            </CardContent>
          </Card>
        </div>

        {/* Bot Control Panel */}
        <Card className="trading-card">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Trading Bot</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Bot Status */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Status</span>
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${
                    botStatus.isRunning ? 'status-live' : 'bg-gray-500'
                  }`}></div>
                  <Badge variant={botStatus.isRunning ? "default" : "secondary"}>
                    {botStatus.status}
                  </Badge>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Strategy</span>
                <span className="text-sm font-medium">{botStatus.strategy}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Runtime</span>
                <span className="text-sm font-medium">{botStatus.runtime}</span>
              </div>
            </div>

            {/* Control Buttons */}
            <div className="space-y-3">
              {botStatus.isRunning ? (
                <>
                  <Button 
                    onClick={() => handleBotControl('stop')}
                    variant="destructive" 
                    className="w-full"
                  >
                    <Square className="w-4 h-4 mr-2" />
                    Stop Bot
                  </Button>
                  <Button 
                    onClick={() => handleBotControl('pause')}
                    variant="outline" 
                    className="w-full"
                  >
                    <Pause className="w-4 h-4 mr-2" />
                    Pause Bot
                  </Button>
                </>
              ) : (
                <Button 
                  onClick={() => handleBotControl('start')}
                  className="w-full"
                >
                  <Play className="w-4 h-4 mr-2" />
                  Start Bot
                </Button>
              )}
              <Button variant="outline" className="w-full">
                <Settings className="w-4 h-4 mr-2" />
                Configure
              </Button>
            </div>

            {/* Recent Activity */}
            <div>
              <h4 className="text-sm font-medium text-gray-400 mb-3">Recent Activity</h4>
              <div className="space-y-2">
                {recentActivity.map((activity, index) => (
                  <div key={index} className="text-xs p-2 bg-gray-800 rounded">
                    <div className="flex justify-between items-center mb-1">
                      <span className={activity.type === 'BUY' ? 'text-profit' : 'text-loss'}>
                        {activity.type} {activity.symbol}
                      </span>
                      <span className="text-gray-400">{activity.time}</span>
                    </div>
                    <div className="text-gray-300">
                      Qty: {activity.qty} @ {activity.price}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions and Market Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <Card className="trading-card">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <Button 
                    key={index}
                    variant="outline" 
                    className={`p-4 h-auto flex flex-col space-y-2 ${action.color}`}
                  >
                    <Icon className="w-6 h-6" />
                    <span className="text-sm font-medium">{action.label}</span>
                  </Button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Market Overview */}
        <Card className="trading-card">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Market Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {marketData.map((market, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
                  <div>
                    <div className="font-medium">{market.symbol}</div>
                    <div className="text-sm text-gray-400">NSE</div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{market.price}</div>
                    <div className={`text-sm ${
                      market.change.startsWith('+') ? 'text-profit' : 'text-loss'
                    }`}>
                      {market.change} ({market.changePercent})
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
