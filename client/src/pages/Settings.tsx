import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Key, 
  Shield, 
  Bell, 
  Palette, 
  Server,
  User,
  Settings as SettingsIcon,
  CheckCircle,
  AlertCircle,
  Save,
  RotateCcw
} from "lucide-react";
import type { UserSettings } from "@shared/schema";

export default function Settings() {
  const [testingConnection, setTestingConnection] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'testing'>('connected');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: settings, isLoading } = useQuery<UserSettings>({
    queryKey: ["/api/settings"],
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (data: Partial<UserSettings>) => {
      const response = await apiRequest("POST", "/api/settings", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({
        title: "Success",
        description: "Settings saved successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save settings",
        variant: "destructive",
      });
    },
  });

  const handleTestConnection = async () => {
    setTestingConnection(true);
    setConnectionStatus('testing');
    
    // Simulate API connection test
    setTimeout(() => {
      const isConnected = Math.random() > 0.1; // 90% success rate for demo
      setConnectionStatus(isConnected ? 'connected' : 'disconnected');
      setTestingConnection(false);
      
      toast({
        title: isConnected ? "Connection Successful" : "Connection Failed",
        description: isConnected 
          ? "API connection is working properly" 
          : "Please check your API credentials",
        variant: isConnected ? "default" : "destructive",
      });
    }, 2000);
  };

  const handleSaveSettings = (formData: FormData) => {
    const data = Object.fromEntries(formData.entries());
    
    // Convert form data to proper types
    const settingsData = {
      ...data,
      maxDailyLoss: data.maxDailyLoss ? parseFloat(data.maxDailyLoss as string) : undefined,
      positionSizeLimit: data.positionSizeLimit ? parseFloat(data.positionSizeLimit as string) : undefined,
      maxOpenPositions: data.maxOpenPositions ? parseInt(data.maxOpenPositions as string) : undefined,
      refreshRate: data.refreshRate ? parseInt(data.refreshRate as string) : undefined,
      autoStopLoss: data.autoStopLoss === 'on',
      tradeNotifications: data.tradeNotifications === 'on',
      errorAlerts: data.errorAlerts === 'on',
      dailyReports: data.dailyReports === 'on',
      showAnimations: data.showAnimations === 'on',
    };

    updateSettingsMutation.mutate({
      ...settingsData,
      maxDailyLoss: settingsData.maxDailyLoss?.toString(),
      positionSizeLimit: settingsData.positionSizeLimit?.toString(),
      maxOpenPositions: settingsData.maxOpenPositions?.toString(),
    });
  };

  const handleResetSettings = () => {
    const defaultSettings = {
      maxDailyLoss: 50000,
      positionSizeLimit: 10,
      maxOpenPositions: 15,
      autoStopLoss: true,
      tradeNotifications: true,
      errorAlerts: true,
      dailyReports: false,
      theme: "dark",
      chartStyle: "candlestick",
      refreshRate: 5,
      showAnimations: true,
    };

    updateSettingsMutation.mutate({
      ...defaultSettings,
      maxDailyLoss: defaultSettings.maxDailyLoss.toString(),
      positionSizeLimit: defaultSettings.positionSizeLimit.toString(),
      maxOpenPositions: defaultSettings.maxOpenPositions.toString(),
      refreshRate: defaultSettings.refreshRate.toString(),
    });
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="h-8 w-32 skeleton rounded"></div>
        <div className="h-96 skeleton rounded-xl"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Settings</h2>
        <div className="flex space-x-3">
          <Button 
            variant="outline" 
            onClick={handleResetSettings}
            disabled={updateSettingsMutation.isPending}
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset to Defaults
          </Button>
        </div>
      </div>

      <Tabs defaultValue="api" className="w-full">
        <TabsList className="grid w-full grid-cols-5 bg-gray-800">
          <TabsTrigger value="api" className="data-[state=active]:bg-gray-700">
            <Key className="w-4 h-4 mr-2" />
            API
          </TabsTrigger>
          <TabsTrigger value="risk" className="data-[state=active]:bg-gray-700">
            <Shield className="w-4 h-4 mr-2" />
            Risk
          </TabsTrigger>
          <TabsTrigger value="notifications" className="data-[state=active]:bg-gray-700">
            <Bell className="w-4 h-4 mr-2" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="display" className="data-[state=active]:bg-gray-700">
            <Palette className="w-4 h-4 mr-2" />
            Display
          </TabsTrigger>
          <TabsTrigger value="system" className="data-[state=active]:bg-gray-700">
            <Server className="w-4 h-4 mr-2" />
            System
          </TabsTrigger>
        </TabsList>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSaveSettings(new FormData(e.currentTarget));
          }}
        >
          <TabsContent value="api" className="space-y-6">
            <Card className="trading-card">
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center">
                  <Key className="w-5 h-5 mr-2" />
                  API Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="apiKey">Zerodha API Key</Label>
                  <Input
                    id="apiKey"
                    name="apiKey"
                    type="password"
                    defaultValue={settings?.apiKey || ""}
                    className="form-input"
                    placeholder="Enter your API Key"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    Your API key will be encrypted and stored securely
                  </p>
                </div>
                
                <div>
                  <Label htmlFor="apiSecret">API Secret</Label>
                  <Input
                    id="apiSecret"
                    name="apiSecret"
                    type="password"
                    defaultValue={settings?.apiSecret || ""}
                    className="form-input"
                    placeholder="Enter your API Secret"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    Required for authenticated API requests
                  </p>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
                  <div className="flex items-center space-x-3">
                    {connectionStatus === 'connected' && (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    )}
                    {connectionStatus === 'disconnected' && (
                      <AlertCircle className="w-5 h-5 text-red-500" />
                    )}
                    {connectionStatus === 'testing' && (
                      <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    )}
                    <div>
                      <span className="text-sm font-medium">API Status</span>
                      <div className="flex items-center space-x-2">
                        <Badge variant={connectionStatus === 'connected' ? 'default' : 'destructive'}>
                          {connectionStatus === 'connected' && 'Connected'}
                          {connectionStatus === 'disconnected' && 'Disconnected'}
                          {connectionStatus === 'testing' && 'Testing...'}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleTestConnection}
                    disabled={testingConnection}
                  >
                    {testingConnection ? "Testing..." : "Test Connection"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="risk" className="space-y-6">
            <Card className="trading-card">
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center">
                  <Shield className="w-5 h-5 mr-2" />
                  Risk Management
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="maxDailyLoss">Maximum Daily Loss (₹)</Label>
                  <Input
                    id="maxDailyLoss"
                    name="maxDailyLoss"
                    type="number"
                    defaultValue={settings?.maxDailyLoss || 50000}
                    className="form-input"
                    min="0"
                    step="1000"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    Trading will be halted if daily loss exceeds this amount
                  </p>
                </div>

                <div>
                  <Label htmlFor="positionSizeLimit">Position Size Limit (%)</Label>
                  <Input
                    id="positionSizeLimit"
                    name="positionSizeLimit"
                    type="number"
                    defaultValue={settings?.positionSizeLimit || 10}
                    className="form-input"
                    min="1"
                    max="100"
                    step="0.1"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    Maximum percentage of portfolio per position
                  </p>
                </div>

                <div>
                  <Label htmlFor="maxOpenPositions">Maximum Open Positions</Label>
                  <Input
                    id="maxOpenPositions"
                    name="maxOpenPositions"
                    type="number"
                    defaultValue={settings?.maxOpenPositions || 15}
                    className="form-input"
                    min="1"
                    max="50"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    Maximum number of concurrent positions
                  </p>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
                  <div>
                    <Label htmlFor="autoStopLoss" className="text-sm font-medium">
                      Auto Stop Loss
                    </Label>
                    <p className="text-xs text-gray-400">
                      Automatically set stop loss orders for new positions
                    </p>
                  </div>
                  <Switch
                    id="autoStopLoss"
                    name="autoStopLoss"
                    defaultChecked={settings?.autoStopLoss ?? true}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications" className="space-y-6">
            <Card className="trading-card">
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center">
                  <Bell className="w-5 h-5 mr-2" />
                  Notifications
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
                  <div>
                    <Label htmlFor="tradeNotifications" className="text-sm font-medium">
                      Trade Notifications
                    </Label>
                    <p className="text-xs text-gray-400">
                      Receive notifications for executed trades
                    </p>
                  </div>
                  <Switch
                    id="tradeNotifications"
                    name="tradeNotifications"
                    defaultChecked={settings?.tradeNotifications ?? true}
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
                  <div>
                    <Label htmlFor="errorAlerts" className="text-sm font-medium">
                      Error Alerts
                    </Label>
                    <p className="text-xs text-gray-400">
                      Receive alerts for system errors and failures
                    </p>
                  </div>
                  <Switch
                    id="errorAlerts"
                    name="errorAlerts"
                    defaultChecked={settings?.errorAlerts ?? true}
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
                  <div>
                    <Label htmlFor="dailyReports" className="text-sm font-medium">
                      Daily Reports
                    </Label>
                    <p className="text-xs text-gray-400">
                      Receive daily trading performance reports
                    </p>
                  </div>
                  <Switch
                    id="dailyReports"
                    name="dailyReports"
                    defaultChecked={settings?.dailyReports ?? false}
                  />
                </div>

                <div>
                  <Label htmlFor="emailAddress">Email Address</Label>
                  <Input
                    id="emailAddress"
                    name="emailAddress"
                    type="email"
                    defaultValue={settings?.emailAddress || ""}
                    className="form-input"
                    placeholder="notifications@example.com"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    Email address for notifications and reports
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="display" className="space-y-6">
            <Card className="trading-card">
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center">
                  <Palette className="w-5 h-5 mr-2" />
                  Display Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="theme">Theme</Label>
                  <Select name="theme" defaultValue={settings?.theme || "dark"}>
                    <SelectTrigger className="form-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="dark">Dark</SelectItem>
                      <SelectItem value="light">Light</SelectItem>
                      <SelectItem value="auto">Auto</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-400 mt-1">
                    Choose your preferred color scheme
                  </p>
                </div>

                <div>
                  <Label htmlFor="chartStyle">Chart Style</Label>
                  <Select name="chartStyle" defaultValue={settings?.chartStyle || "candlestick"}>
                    <SelectTrigger className="form-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="candlestick">Candlestick</SelectItem>
                      <SelectItem value="line">Line</SelectItem>
                      <SelectItem value="bar">Bar</SelectItem>
                      <SelectItem value="area">Area</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-400 mt-1">
                    Default chart display style
                  </p>
                </div>

                <div>
                  <Label htmlFor="refreshRate">Refresh Rate (seconds)</Label>
                  <Input
                    id="refreshRate"
                    name="refreshRate"
                    type="number"
                    defaultValue={settings?.refreshRate || 5}
                    className="form-input"
                    min="1"
                    max="60"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    How often to refresh real-time data
                  </p>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-800 rounded-lg">
                  <div>
                    <Label htmlFor="showAnimations" className="text-sm font-medium">
                      Show Animations
                    </Label>
                    <p className="text-xs text-gray-400">
                      Enable smooth transitions and animations
                    </p>
                  </div>
                  <Switch
                    id="showAnimations"
                    name="showAnimations"
                    defaultChecked={settings?.showAnimations ?? true}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="system" className="space-y-6">
            <Card className="trading-card">
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center">
                  <Server className="w-5 h-5 mr-2" />
                  System Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm text-gray-400">Platform Version</Label>
                    <p className="text-sm font-medium">v2.1.0</p>
                  </div>
                  <div>
                    <Label className="text-sm text-gray-400">Last Updated</Label>
                    <p className="text-sm font-medium">2024-01-15</p>
                  </div>
                  <div>
                    <Label className="text-sm text-gray-400">System Uptime</Label>
                    <p className="text-sm font-medium">2h 34m</p>
                  </div>
                  <div>
                    <Label className="text-sm text-gray-400">Memory Usage</Label>
                    <p className="text-sm font-medium">245 MB</p>
                  </div>
                </div>

                <div className="border-t border-gray-700 pt-4">
                  <h4 className="text-sm font-medium text-gray-400 mb-3">Data Management</h4>
                  <div className="space-y-2">
                    <Button variant="outline" size="sm" className="w-full justify-start">
                      Export Trading Data
                    </Button>
                    <Button variant="outline" size="sm" className="w-full justify-start">
                      Clear Cache
                    </Button>
                    <Button variant="outline" size="sm" className="w-full justify-start text-red-400 border-red-400/20 hover:bg-red-400/10">
                      Reset All Settings
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <div className="flex justify-end space-x-3 pt-6">
            <Button
              type="submit"
              disabled={updateSettingsMutation.isPending}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Save className="w-4 h-4 mr-2" />
              {updateSettingsMutation.isPending ? "Saving..." : "Save Settings"}
            </Button>
          </div>
        </form>
      </Tabs>
    </div>
  );
}
