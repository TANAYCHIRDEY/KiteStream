import { apiRequest } from "./queryClient";

export interface MarketData {
  symbol: string;
  price: string;
  change: string;
  changePercent: string;
  volume: number;
  timestamp: string;
}

export interface OrderRequest {
  symbol: string;
  side: 'BUY' | 'SELL';
  orderType: 'MARKET' | 'LIMIT' | 'STOP_LOSS';
  quantity: number;
  price?: number;
  strategyId?: string;
}

export interface PositionModification {
  quantity?: number;
  stopLoss?: number;
  takeProfit?: number;
}

export class TradingApiError extends Error {
  code: string;
  details?: any;

  constructor(code: string, message: string, details?: any) {
    super(message);
    this.name = 'TradingApiError';
    this.code = code;
    this.details = details;
  }
}

export class TradingApiService {
  /**
   * Get real-time market data for a symbol
   */
  static async getMarketData(symbol: string): Promise<MarketData> {
    try {
      const response = await apiRequest("GET", `/api/market/${symbol}`);
      return await response.json();
    } catch (error) {
      throw new TradingApiError("MARKET_DATA_ERROR", `Failed to fetch market data for ${symbol}`, error);
    }
  }

  /**
   * Place a new order
   */
  static async placeOrder(orderRequest: OrderRequest) {
    try {
      const response = await apiRequest("POST", "/api/orders", orderRequest);
      return await response.json();
    } catch (error) {
      throw new TradingApiError("ORDER_PLACEMENT_ERROR", "Failed to place order", error);
    }
  }

  /**
   * Cancel an existing order
   */
  static async cancelOrder(orderId: string) {
    try {
      const response = await apiRequest("PUT", `/api/orders/${orderId}`, { status: "CANCELLED" });
      return await response.json();
    } catch (error) {
      throw new TradingApiError("ORDER_CANCELLATION_ERROR", "Failed to cancel order", error);
    }
  }

  /**
   * Modify an existing order
   */
  static async modifyOrder(orderId: string, modifications: Partial<OrderRequest>) {
    try {
      const response = await apiRequest("PUT", `/api/orders/${orderId}`, modifications);
      return await response.json();
    } catch (error) {
      throw new TradingApiError("ORDER_MODIFICATION_ERROR", "Failed to modify order", error);
    }
  }

  /**
   * Close a position
   */
  static async closePosition(positionId: string) {
    try {
      const response = await apiRequest("POST", `/api/positions/${positionId}/close`);
      return await response.json();
    } catch (error) {
      throw new TradingApiError("POSITION_CLOSE_ERROR", "Failed to close position", error);
    }
  }

  /**
   * Modify a position (partial close, stop loss, take profit)
   */
  static async modifyPosition(positionId: string, modifications: PositionModification) {
    try {
      const response = await apiRequest("PUT", `/api/positions/${positionId}`, modifications);
      return await response.json();
    } catch (error) {
      throw new TradingApiError("POSITION_MODIFICATION_ERROR", "Failed to modify position", error);
    }
  }

  /**
   * Get portfolio summary
   */
  static async getPortfolioSummary() {
    try {
      const [positions, orders] = await Promise.all([
        apiRequest("GET", "/api/positions?activeOnly=true").then(r => r.json()),
        apiRequest("GET", "/api/orders").then(r => r.json())
      ]);

      const totalValue = positions.reduce((sum: number, pos: any) => {
        return sum + (parseFloat(pos.currentPrice || "0") * pos.quantity);
      }, 0);

      const totalPnL = positions.reduce((sum: number, pos: any) => {
        return sum + parseFloat(pos.unrealizedPnL || "0");
      }, 0);

      const pendingOrders = orders.filter((order: any) => order.status === "PENDING").length;

      return {
        totalValue,
        totalPnL,
        activePositions: positions.length,
        pendingOrders,
        positions,
        orders
      };
    } catch (error) {
      throw new TradingApiError("PORTFOLIO_ERROR", "Failed to fetch portfolio summary", error);
    }
  }

  /**
   * Execute a bulk operation (e.g., close all positions)
   */
  static async executeBulkOperation(operation: 'CLOSE_ALL_POSITIONS' | 'CANCEL_ALL_ORDERS', filters?: any) {
    try {
      let endpoint = "";
      let method = "POST";
      
      switch (operation) {
        case 'CLOSE_ALL_POSITIONS':
          // In a real implementation, this would be a dedicated endpoint
          const positions = await apiRequest("GET", "/api/positions?activeOnly=true").then(r => r.json());
          const closePromises = positions.map((pos: any) => 
            this.closePosition(pos.id)
          );
          return await Promise.all(closePromises);
          
        case 'CANCEL_ALL_ORDERS':
          const orders = await apiRequest("GET", "/api/orders?status=PENDING").then(r => r.json());
          const cancelPromises = orders.map((order: any) => 
            this.cancelOrder(order.id)
          );
          return await Promise.all(cancelPromises);
          
        default:
          throw new Error(`Unsupported bulk operation: ${operation}`);
      }
    } catch (error) {
      throw new TradingApiError("BULK_OPERATION_ERROR", `Failed to execute bulk operation: ${operation}`, error);
    }
  }

  /**
   * Get trading statistics
   */
  static async getTradingStats(timeframe: '1D' | '1W' | '1M' | '3M' | '1Y' = '1D') {
    try {
      const endDate = new Date();
      const startDate = new Date();
      
      switch (timeframe) {
        case '1D':
          startDate.setDate(endDate.getDate() - 1);
          break;
        case '1W':
          startDate.setDate(endDate.getDate() - 7);
          break;
        case '1M':
          startDate.setMonth(endDate.getMonth() - 1);
          break;
        case '3M':
          startDate.setMonth(endDate.getMonth() - 3);
          break;
        case '1Y':
          startDate.setFullYear(endDate.getFullYear() - 1);
          break;
      }

      const [analytics, orders] = await Promise.all([
        apiRequest("GET", `/api/analytics?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`).then(r => r.json()),
        apiRequest("GET", `/api/orders?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`).then(r => r.json())
      ]);

      const executedOrders = orders.filter((order: any) => order.status === "EXECUTED");
      const buyOrders = executedOrders.filter((order: any) => order.side === "BUY");
      const sellOrders = executedOrders.filter((order: any) => order.side === "SELL");

      return {
        totalTrades: executedOrders.length,
        buyTrades: buyOrders.length,
        sellTrades: sellOrders.length,
        totalVolume: executedOrders.reduce((sum: number, order: any) => {
          return sum + (parseFloat(order.executedPrice || "0") * order.quantity);
        }, 0),
        analytics,
        timeframe
      };
    } catch (error) {
      throw new TradingApiError("STATS_ERROR", "Failed to fetch trading statistics", error);
    }
  }

  /**
   * Validate order before placement
   */
  static validateOrder(orderRequest: OrderRequest): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!orderRequest.symbol || orderRequest.symbol.trim() === '') {
      errors.push('Symbol is required');
    }

    if (!['BUY', 'SELL'].includes(orderRequest.side)) {
      errors.push('Invalid order side');
    }

    if (!['MARKET', 'LIMIT', 'STOP_LOSS'].includes(orderRequest.orderType)) {
      errors.push('Invalid order type');
    }

    if (!orderRequest.quantity || orderRequest.quantity <= 0) {
      errors.push('Quantity must be greater than 0');
    }

    if (orderRequest.orderType !== 'MARKET' && (!orderRequest.price || orderRequest.price <= 0)) {
      errors.push('Price is required for non-market orders');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Format currency values for display
   */
  static formatCurrency(value: number, currency: string = '₹'): string {
    return `${currency}${Math.abs(value).toLocaleString('en-IN', { 
      minimumFractionDigits: 2,
      maximumFractionDigits: 2 
    })}`;
  }

  /**
   * Calculate percentage change
   */
  static calculatePercentageChange(current: number, previous: number): number {
    if (previous === 0) return 0;
    return ((current - previous) / previous) * 100;
  }

  /**
   * Format percentage for display
   */
  static formatPercentage(value: number, showSign: boolean = true): string {
    const sign = showSign && value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(2)}%`;
  }
}

// Export for convenience
export default TradingApiService;
