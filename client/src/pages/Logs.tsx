import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useWebSocket } from "@/hooks/useWebSocket";
import { apiRequest } from "@/lib/queryClient";
import { 
  Terminal, 
  Trash2, 
  Download, 
  Search, 
  Filter,
  Play,
  Pause,
  Square
} from "lucide-react";
import type { Log } from "@shared/schema";

interface LogStats {
  errors: number;
  warnings: number;
  info: number;
  trades: number;
}

export default function Logs() {
  const [levelFilter, setLevelFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [isAutoScroll, setIsAutoScroll] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const terminalRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: logs = [], isLoading } = useQuery<Log[]>({
    queryKey: ["/api/logs", { level: levelFilter !== "all" ? levelFilter : undefined }],
    refetchInterval: isPaused ? false : 5000, // Auto-refresh every 5 seconds unless paused
  });

  // Mock log stats - in production these would come from the API
  const logStats: LogStats = {
    errors: logs.filter(log => log.level === 'ERROR').length,
    warnings: logs.filter(log => log.level === 'WARN').length,
    info: logs.filter(log => log.level === 'INFO').length,
    trades: logs.filter(log => ['BUY', 'SELL'].includes(log.level)).length,
  };

  const { lastMessage } = useWebSocket();

  // Handle real-time log updates from WebSocket
  useEffect(() => {
    if (lastMessage?.type === 'log' && !isPaused) {
      queryClient.invalidateQueries({ queryKey: ["/api/logs"] });
    }
  }, [lastMessage, isPaused, queryClient]);

  // Auto-scroll to bottom when new logs arrive
  useEffect(() => {
    if (isAutoScroll && terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [logs, isAutoScroll]);

  const clearLogsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("DELETE", "/api/logs");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/logs"] });
      toast({
        title: "Success",
        description: "Logs cleared successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to clear logs",
        variant: "destructive",
      });
    },
  });

  const filteredLogs = logs.filter(log => {
    const matchesLevel = levelFilter === "all" || log.level === levelFilter;
    const matchesSearch = searchTerm === "" || 
      log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.level.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesLevel && matchesSearch;
  });

  const handleExportLogs = () => {
    const exportData = filteredLogs.map(log => ({
      timestamp: new Date(log.timestamp!).toISOString(),
      level: log.level,
      message: log.message,
      metadata: log.metadata
    }));
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trading-logs-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Success",
      description: "Logs exported successfully",
    });
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'ERROR':
        return 'log-level-error';
      case 'WARN':
        return 'log-level-warn';
      case 'INFO':
        return 'log-level-info';
      case 'BUY':
        return 'log-level-buy';
      case 'SELL':
        return 'log-level-sell';
      default:
        return 'text-gray-400';
    }
  };

  const getLevelBadgeVariant = (level: string) => {
    switch (level) {
      case 'ERROR':
        return 'destructive';
      case 'WARN':
        return 'outline';
      case 'BUY':
        return 'default';
      case 'SELL':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('en-US', { 
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="h-8 w-64 skeleton rounded"></div>
        <div className="h-96 skeleton rounded-xl"></div>
        <div className="grid grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 skeleton rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">System Logs</h2>
        <div className="flex items-center space-x-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsPaused(!isPaused)}
            className="text-gray-400 hover:text-white"
          >
            {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            {isPaused ? "Resume" : "Pause"}
          </Button>
          <Select value={levelFilter} onValueChange={setLevelFilter}>
            <SelectTrigger className="w-32 form-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Logs</SelectItem>
              <SelectItem value="ERROR">Errors</SelectItem>
              <SelectItem value="WARN">Warnings</SelectItem>
              <SelectItem value="INFO">Info</SelectItem>
              <SelectItem value="BUY">Buy Orders</SelectItem>
              <SelectItem value="SELL">Sell Orders</SelectItem>
            </SelectContent>
          </Select>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-48 form-input"
            />
          </div>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => clearLogsMutation.mutate()}
            disabled={clearLogsMutation.isPending}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Clear Logs
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleExportLogs}
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Log Terminal */}
      <Card className="trading-card">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold flex items-center">
              <Terminal className="w-5 h-5 mr-2" />
              Live Terminal
            </CardTitle>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${isPaused ? 'bg-yellow-500' : 'bg-green-500 animate-pulse'}`}></div>
                <span className="text-xs text-gray-400">
                  {isPaused ? 'Paused' : 'Live'}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs text-gray-400">Auto-scroll</span>
                <button
                  onClick={() => setIsAutoScroll(!isAutoScroll)}
                  className={`w-8 h-4 rounded-full transition-colors ${
                    isAutoScroll ? 'bg-blue-600' : 'bg-gray-600'
                  }`}
                >
                  <div className={`w-3 h-3 bg-white rounded-full transition-transform ${
                    isAutoScroll ? 'translate-x-4' : 'translate-x-0.5'
                  }`} />
                </button>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div 
            ref={terminalRef}
            className="terminal h-96 overflow-y-auto"
            onScroll={(e) => {
              const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
              setIsAutoScroll(scrollTop + clientHeight >= scrollHeight - 50);
            }}
          >
            {filteredLogs.length === 0 ? (
              <div className="flex items-center justify-center h-full text-gray-500">
                <div className="text-center">
                  <Terminal className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No logs to display</p>
                  <p className="text-sm">Logs will appear here in real-time</p>
                </div>
              </div>
            ) : (
              <div className="space-y-1">
                {filteredLogs.map((log, index) => (
                  <div key={log.id || index} className="flex items-start space-x-3 py-1 hover:bg-gray-800/50 px-2 rounded">
                    <span className="log-timestamp font-mono">
                      {formatTimestamp(log.timestamp!)}
                    </span>
                    <Badge 
                      variant={getLevelBadgeVariant(log.level)}
                      className={`log-level ${getLevelColor(log.level)} font-mono text-xs`}
                    >
                      [{log.level}]
                    </Badge>
                    <span className="text-gray-300 flex-1 break-words">
                      {log.message}
                    </span>
                    {log.metadata && (
                      <span className="text-xs text-gray-500 font-mono">
                        {JSON.stringify(log.metadata)}
                      </span>
                    )}
                  </div>
                ))}
                {isAutoScroll && (
                  <div className="flex items-center space-x-2 py-1 px-2">
                    <span className="log-timestamp font-mono">
                      {new Date().toLocaleTimeString('en-US', { hour12: false })}
                    </span>
                    <span className="text-white font-mono w-16">█</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Log Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="trading-card">
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold text-red-500">{logStats.errors}</div>
            <div className="text-sm text-gray-400">Errors</div>
          </CardContent>
        </Card>
        
        <Card className="trading-card">
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold text-yellow-500">{logStats.warnings}</div>
            <div className="text-sm text-gray-400">Warnings</div>
          </CardContent>
        </Card>
        
        <Card className="trading-card">
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold text-blue-500">{logStats.info}</div>
            <div className="text-sm text-gray-400">Info</div>
          </CardContent>
        </Card>
        
        <Card className="trading-card">
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold text-green-500">{logStats.trades}</div>
            <div className="text-sm text-gray-400">Trade Logs</div>
          </CardContent>
        </Card>
      </div>

      {/* Log Analysis */}
      <Card className="trading-card">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Log Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h4 className="text-sm font-medium text-gray-400 mb-3">Recent Activity</h4>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Last Error</span>
                  <span className="text-gray-400">
                    {logs.find(l => l.level === 'ERROR') ? '2 min ago' : 'None'}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Last Trade</span>
                  <span className="text-gray-400">
                    {logs.find(l => ['BUY', 'SELL'].includes(l.level)) ? '30 sec ago' : 'None'}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>System Uptime</span>
                  <span className="text-gray-400">2h 34m</span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="text-sm font-medium text-gray-400 mb-3">Log Volume</h4>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Last Hour</span>
                  <span className="text-gray-400">{Math.floor(logs.length * 0.1)} logs</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Today</span>
                  <span className="text-gray-400">{logs.length} logs</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Average/Hour</span>
                  <span className="text-gray-400">{Math.floor(logs.length / 8)} logs</span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="text-sm font-medium text-gray-400 mb-3">System Health</h4>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Error Rate</span>
                  <span className={`${logStats.errors > 5 ? 'text-red-400' : 'text-green-400'}`}>
                    {logs.length > 0 ? ((logStats.errors / logs.length) * 100).toFixed(1) : 0}%
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Trading Activity</span>
                  <span className="text-green-400">
                    {logStats.trades > 0 ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>System Status</span>
                  <span className="text-green-400">Healthy</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
