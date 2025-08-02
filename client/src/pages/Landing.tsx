import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, Shield, Zap, Brain } from "lucide-react";

export default function Landing() {
  const features = [
    {
      icon: TrendingUp,
      title: "Advanced Analytics",
      description: "Real-time performance tracking with comprehensive trading analytics and insights."
    },
    {
      icon: Brain,
      title: "AI-Powered Strategies",
      description: "Sophisticated algorithmic trading strategies with machine learning optimization."
    },
    {
      icon: Shield,
      title: "Risk Management",
      description: "Comprehensive risk controls and position management for secure trading."
    },
    {
      icon: Zap,
      title: "Real-time Execution",
      description: "Lightning-fast order execution with live market data integration."
    }
  ];

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      {/* Navigation */}
      <nav className="border-b border-gray-800 p-6">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-black" />
            </div>
            <span className="text-xl font-bold">TradingPro</span>
          </div>
          <Button onClick={handleLogin} className="bg-white text-black hover:bg-gray-200">
            Sign In
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="flex-1 flex items-center justify-center px-6 py-20">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
              Professional Trading
              <span className="block text-gray-400">Dashboard</span>
            </h1>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Advanced algorithmic trading platform with real-time analytics, 
              sophisticated strategies, and comprehensive risk management.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              onClick={handleLogin}
              size="lg" 
              className="bg-white text-black hover:bg-gray-200 px-8 py-3 text-lg"
            >
              Get Started
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              className="border-gray-600 text-white hover:bg-gray-900 px-8 py-3 text-lg"
            >
              View Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-6 py-20 border-t border-gray-800">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Everything you need to trade
            </h2>
            <p className="text-xl text-gray-400">
              Professional-grade tools for algorithmic trading and portfolio management
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="bg-gray-900 border-gray-800 hover:bg-gray-850 transition-colors">
                  <CardContent className="p-6">
                    <div className="flex flex-col items-center text-center space-y-4">
                      <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center">
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="text-lg font-semibold">{feature.title}</h3>
                      <p className="text-gray-400 text-sm">{feature.description}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 p-6">
        <div className="max-w-7xl mx-auto text-center text-gray-400">
          <p>&copy; 2024 TradingPro. Professional trading platform.</p>
        </div>
      </footer>
    </div>
  );
}
