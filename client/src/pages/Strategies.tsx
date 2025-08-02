import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Plus, Edit, TrendingUp, Brain, BarChart3 } from "lucide-react";
import type { Strategy } from "@shared/schema";

export default function Strategies() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedStrategy, setSelectedStrategy] = useState<Strategy | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: strategies = [], isLoading } = useQuery<Strategy[]>({
    queryKey: ["/api/strategies"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/strategies", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/strategies"] });
      setIsCreateDialogOpen(false);
      toast({
        title: "Success",
        description: "Strategy created successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create strategy",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await apiRequest("PUT", `/api/strategies/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/strategies"] });
      toast({
        title: "Success",
        description: "Strategy updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update strategy",
        variant: "destructive",
      });
    },
  });

  const handleCreateStrategy = (formData: FormData) => {
    const data = {
      name: formData.get("name") as string,
      description: formData.get("description") as string,
      type: formData.get("type") as string,
      parameters: {
        entrySignal: formData.get("entrySignal") as string,
        exitSignal: formData.get("exitSignal") as string,
        riskLevel: formData.get("riskLevel") as string,
      },
    };
    createMutation.mutate(data);
  };

  const handleToggleStrategy = (strategy: Strategy) => {
    updateMutation.mutate({
      id: strategy.id,
      data: { isActive: !strategy.isActive },
    });
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-64 skeleton rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Trading Strategies</h2>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Create Strategy
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-gray-900 border-gray-800">
            <DialogHeader>
              <DialogTitle>Create New Strategy</DialogTitle>
            </DialogHeader>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleCreateStrategy(new FormData(e.currentTarget));
              }}
              className="space-y-4"
            >
              <div>
                <Label htmlFor="name">Strategy Name</Label>
                <Input
                  id="name"
                  name="name"
                  required
                  className="form-input"
                  placeholder="e.g., Momentum Alpha"
                />
              </div>
              <div>
                <Label htmlFor="type">Strategy Type</Label>
                <Select name="type" required>
                  <SelectTrigger className="form-select">
                    <SelectValue placeholder="Select strategy type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="momentum">Momentum</SelectItem>
                    <SelectItem value="mean_reversion">Mean Reversion</SelectItem>
                    <SelectItem value="breakout">Breakout</SelectItem>
                    <SelectItem value="scalping">Scalping</SelectItem>
                    <SelectItem value="swing">Swing Trading</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  className="form-input"
                  placeholder="Describe your strategy..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="entrySignal">Entry Signal</Label>
                  <Input
                    id="entrySignal"
                    name="entrySignal"
                    className="form-input"
                    placeholder="e.g., RSI > 70"
                  />
                </div>
                <div>
                  <Label htmlFor="exitSignal">Exit Signal</Label>
                  <Input
                    id="exitSignal"
                    name="exitSignal"
                    className="form-input"
                    placeholder="e.g., RSI < 30"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="riskLevel">Risk Level</Label>
                <Select name="riskLevel">
                  <SelectTrigger className="form-select">
                    <SelectValue placeholder="Select risk level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex space-x-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreateDialogOpen(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="flex-1"
                >
                  {createMutation.isPending ? "Creating..." : "Create Strategy"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Strategy Library */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {strategies.map((strategy) => (
          <Card key={strategy.id} className="trading-card">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold">{strategy.name}</CardTitle>
                <Badge variant={strategy.isActive ? "default" : "secondary"}>
                  {strategy.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-sm text-gray-400">
                {strategy.description || "No description provided"}
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Type</span>
                  <span className="font-medium capitalize">{strategy.type}</span>
                </div>
                {strategy.winRate && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Win Rate</span>
                    <span className="font-medium">{strategy.winRate}%</span>
                  </div>
                )}
                {strategy.totalPnL && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Total P&L</span>
                    <span className={`font-medium ${parseFloat(strategy.totalPnL) >= 0 ? 'text-profit' : 'text-loss'}`}>
                      ₹{Math.abs(parseFloat(strategy.totalPnL)).toLocaleString()}
                    </span>
                  </div>
                )}
                {strategy.maxDrawdown && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Max Drawdown</span>
                    <span className="font-medium text-loss">{strategy.maxDrawdown}%</span>
                  </div>
                )}
              </div>

              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => setSelectedStrategy(strategy)}
                >
                  <Edit className="w-4 h-4 mr-1" />
                  Edit
                </Button>
                <Button
                  variant={strategy.isActive ? "destructive" : "default"}
                  size="sm"
                  className="flex-1"
                  onClick={() => handleToggleStrategy(strategy)}
                  disabled={updateMutation.isPending}
                >
                  {strategy.isActive ? "Deactivate" : "Activate"}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {strategies.length === 0 && (
        <Card className="trading-card">
          <CardContent className="p-12 text-center">
            <Brain className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No strategies yet</h3>
            <p className="text-gray-400 mb-6">
              Create your first trading strategy to get started with algorithmic trading.
            </p>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Strategy
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Strategy Performance Chart */}
      <Card className="trading-card">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Strategy Performance Comparison</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 chart-container flex items-center justify-center">
            <div className="text-center">
              <BarChart3 className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">Performance comparison chart</p>
              <p className="text-sm text-gray-500">Charts will appear when you have active strategies</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
