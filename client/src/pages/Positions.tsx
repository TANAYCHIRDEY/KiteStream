import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { ColumnDef } from "@tanstack/react-table";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ArrowUpDown, Edit, X, PieChart } from "lucide-react";
import type { Position } from "@shared/schema";

interface PortfolioSummary {
  totalPnL: string;
  totalValue: string;
  activeCount: number;
}

export default function Positions() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: positions = [], isLoading } = useQuery<Position[]>({
    queryKey: ["/api/positions", { activeOnly: true }],
  });

  const closeMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("POST", `/api/positions/${id}/close`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/positions"] });
      toast({
        title: "Success",
        description: "Position closed successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to close position",
        variant: "destructive",
      });
    },
  });

  // Calculate portfolio summary
  const portfolioSummary: PortfolioSummary = {
    totalPnL: positions.reduce((sum, pos) => {
      const pnl = parseFloat(pos.unrealizedPnL || "0");
      return sum + pnl;
    }, 0).toLocaleString(),
    totalValue: positions.reduce((sum, pos) => {
      const value = parseFloat(pos.currentPrice || "0") * pos.quantity;
      return sum + value;
    }, 0).toLocaleString(),
    activeCount: positions.filter(pos => pos.isActive).length,
  };

  const columns: ColumnDef<Position>[] = [
    {
      accessorKey: "symbol",
      header: "Symbol",
      cell: ({ row }) => (
        <span className="font-medium">{row.getValue("symbol")}</span>
      ),
    },
    {
      accessorKey: "quantity",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-auto p-0 font-medium"
        >
          Quantity
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <span>{row.getValue("quantity")}</span>
      ),
    },
    {
      accessorKey: "avgPrice",
      header: "Avg Price",
      cell: ({ row }) => {
        const price = row.getValue("avgPrice") as string;
        return `₹${parseFloat(price).toLocaleString()}`;
      },
    },
    {
      accessorKey: "currentPrice",
      header: "LTP",
      cell: ({ row }) => {
        const price = row.getValue("currentPrice") as string;
        return price ? `₹${parseFloat(price).toLocaleString()}` : "-";
      },
    },
    {
      accessorKey: "unrealizedPnL",
      header: "P&L",
      cell: ({ row }) => {
        const pnl = row.getValue("unrealizedPnL") as string;
        const pnlValue = parseFloat(pnl || "0");
        return (
          <span className={pnlValue >= 0 ? "text-profit" : "text-loss"}>
            {pnlValue >= 0 ? "+" : ""}₹{Math.abs(pnlValue).toLocaleString()}
          </span>
        );
      },
    },
    {
      id: "changePercent",
      header: "% Change",
      cell: ({ row }) => {
        const avgPrice = parseFloat(row.original.avgPrice);
        const currentPrice = parseFloat(row.original.currentPrice || "0");
        const changePercent = currentPrice ? ((currentPrice - avgPrice) / avgPrice) * 100 : 0;
        
        return (
          <span className={changePercent >= 0 ? "text-profit" : "text-loss"}>
            {changePercent >= 0 ? "+" : ""}{changePercent.toFixed(2)}%
          </span>
        );
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex space-x-2">
          <Button variant="ghost" size="sm" className="h-8 px-2 text-blue-400 hover:text-blue-300">
            <Edit className="h-4 w-4 mr-1" />
            Modify
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-8 px-2 text-red-400 hover:text-red-300"
            onClick={() => closeMutation.mutate(row.original.id)}
            disabled={closeMutation.isPending}
          >
            <X className="h-4 w-4 mr-1" />
            Close
          </Button>
        </div>
      ),
    },
  ];

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-24 skeleton rounded-xl"></div>
          ))}
        </div>
        <div className="h-96 skeleton rounded-xl"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Active Positions</h2>
        <Button 
          variant="destructive" 
          className="bg-red-600 hover:bg-red-700"
          disabled={positions.length === 0}
        >
          <X className="w-4 h-4 mr-2" />
          Close All Positions
        </Button>
      </div>

      {/* Portfolio Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="trading-card">
          <CardContent className="p-6 text-center">
            <div className={`text-2xl font-bold ${
              parseFloat(portfolioSummary.totalPnL.replace(/,/g, '')) >= 0 ? 'text-profit' : 'text-loss'
            }`}>
              {parseFloat(portfolioSummary.totalPnL.replace(/,/g, '')) >= 0 ? '+' : ''}₹{portfolioSummary.totalPnL}
            </div>
            <div className="text-sm text-gray-400">Total Unrealized P&L</div>
          </CardContent>
        </Card>

        <Card className="trading-card">
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold">₹{portfolioSummary.totalValue}</div>
            <div className="text-sm text-gray-400">Total Position Value</div>
          </CardContent>
        </Card>

        <Card className="trading-card">
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold">{portfolioSummary.activeCount}</div>
            <div className="text-sm text-gray-400">Active Positions</div>
          </CardContent>
        </Card>
      </div>

      {/* Positions Table */}
      <DataTable
        columns={columns}
        data={positions}
        searchPlaceholder="Search positions..."
        searchColumn="symbol"
      />

      {positions.length === 0 && (
        <Card className="trading-card">
          <CardContent className="p-12 text-center">
            <div className="text-center">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-lg font-medium mb-2">No active positions</h3>
              <p className="text-gray-400">
                Your active positions will appear here once you start trading.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Portfolio Allocation Chart */}
      <Card className="trading-card">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Portfolio Allocation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 chart-container flex items-center justify-center">
            <div className="text-center">
              <PieChart className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">Portfolio allocation chart</p>
              <p className="text-sm text-gray-500">
                {positions.length === 0 
                  ? "Charts will appear when you have active positions"
                  : "Interactive portfolio breakdown coming soon"
                }
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
