import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { DataTable } from "@/components/ui/data-table";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { ArrowUpDown, Eye, X } from "lucide-react";
import type { Order } from "@shared/schema";

interface OrderStats {
  total: number;
  executed: number;
  pending: number;
  cancelled: number;
}

export default function Orders() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("");

  const { data: orders = [], isLoading } = useQuery<Order[]>({
    queryKey: ["/api/orders", { status: statusFilter !== "all" ? statusFilter : undefined }],
  });

  const { data: orderStats } = useQuery<OrderStats>({
    queryKey: ["/api/orders/stats"],
  });

  const columns: ColumnDef<Order>[] = [
    {
      accessorKey: "orderId",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="h-auto p-0 font-medium"
        >
          Order ID
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <span className="font-mono text-sm">
          {row.getValue("orderId") || `#${row.original.id.slice(0, 8)}`}
        </span>
      ),
    },
    {
      accessorKey: "symbol",
      header: "Symbol",
      cell: ({ row }) => (
        <span className="font-medium">{row.getValue("symbol")}</span>
      ),
    },
    {
      accessorKey: "side",
      header: "Type",
      cell: ({ row }) => {
        const side = row.getValue("side") as string;
        return (
          <Badge 
            variant={side === "BUY" ? "default" : "destructive"}
            className={side === "BUY" ? "bg-green-600/20 text-green-400" : "bg-red-600/20 text-red-400"}
          >
            {side}
          </Badge>
        );
      },
    },
    {
      accessorKey: "quantity",
      header: "Quantity",
      cell: ({ row }) => (
        <span>{row.getValue("quantity")}</span>
      ),
    },
    {
      accessorKey: "price",
      header: "Price",
      cell: ({ row }) => {
        const price = row.getValue("price") as string;
        return price ? `₹${parseFloat(price).toLocaleString()}` : "-";
      },
    },
    {
      accessorKey: "executedPrice",
      header: "Executed Price",
      cell: ({ row }) => {
        const executedPrice = row.getValue("executedPrice") as string;
        return executedPrice ? `₹${parseFloat(executedPrice).toLocaleString()}` : "-";
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.getValue("status") as string;
        const getStatusColor = (status: string) => {
          switch (status) {
            case "EXECUTED":
              return "bg-blue-600/20 text-blue-400";
            case "PENDING":
              return "bg-yellow-600/20 text-yellow-400";
            case "CANCELLED":
              return "bg-red-600/20 text-red-400";
            case "REJECTED":
              return "bg-gray-600/20 text-gray-400";
            default:
              return "bg-gray-600/20 text-gray-400";
          }
        };
        
        return (
          <Badge className={getStatusColor(status)}>
            {status}
          </Badge>
        );
      },
    },
    {
      accessorKey: "createdAt",
      header: "Time",
      cell: ({ row }) => {
        const date = new Date(row.getValue("createdAt"));
        return (
          <span className="text-sm text-gray-400">
            {format(date, "HH:mm:ss")}
          </span>
        );
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex space-x-2">
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <Eye className="h-4 w-4" />
          </Button>
          {row.original.status === "PENDING" && (
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-400">
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      ),
    },
  ];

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
        <h2 className="text-2xl font-bold">Order Management</h2>
        <div className="flex space-x-3">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40 form-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Orders</SelectItem>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="EXECUTED">Executed</SelectItem>
              <SelectItem value="CANCELLED">Cancelled</SelectItem>
              <SelectItem value="REJECTED">Rejected</SelectItem>
            </SelectContent>
          </Select>
          <Input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="w-40 form-input"
          />
        </div>
      </div>

      {/* Orders Table */}
      <DataTable
        columns={columns}
        data={orders}
        searchPlaceholder="Search orders..."
        searchColumn="symbol"
      />

      {/* Order Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="trading-card">
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold text-blue-500">
              {orderStats?.total || 0}
            </div>
            <div className="text-sm text-gray-400">Total Orders</div>
          </CardContent>
        </Card>
        
        <Card className="trading-card">
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold text-green-500">
              {orderStats?.executed || 0}
            </div>
            <div className="text-sm text-gray-400">Executed</div>
          </CardContent>
        </Card>
        
        <Card className="trading-card">
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold text-yellow-500">
              {orderStats?.pending || 0}
            </div>
            <div className="text-sm text-gray-400">Pending</div>
          </CardContent>
        </Card>
        
        <Card className="trading-card">
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold text-red-500">
              {orderStats?.cancelled || 0}
            </div>
            <div className="text-sm text-gray-400">Cancelled</div>
          </CardContent>
        </Card>
      </div>

      {orders.length === 0 && (
        <Card className="trading-card">
          <CardContent className="p-12 text-center">
            <div className="text-center">
              <div className="text-4xl mb-4">📋</div>
              <h3 className="text-lg font-medium mb-2">No orders found</h3>
              <p className="text-gray-400">
                Orders will appear here once you start trading.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
