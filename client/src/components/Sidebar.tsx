import { useLocation } from "wouter";
import { 
  BarChart3, 
  Brain, 
  FileText, 
  Briefcase, 
  TrendingUp, 
  Terminal, 
  Settings,
  User,
  ChevronUp,
  TrendingDown
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import type { User as UserType } from "@shared/schema";

const navigation = [
  { name: "Dashboard", href: "/", icon: BarChart3 },
  { name: "Strategies", href: "/strategies", icon: Brain },
  { name: "Orders", href: "/orders", icon: FileText },
  { name: "Positions", href: "/positions", icon: Briefcase },
  { name: "Analytics", href: "/analytics", icon: TrendingUp },
  { name: "Logs", href: "/logs", icon: Terminal },
  { name: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const [location, setLocation] = useLocation();
  const { user } = useAuth() as { user?: UserType };

  return (
    <div className="w-64 bg-gray-950 border-r border-gray-800 flex flex-col">
      {/* Logo Section */}
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
            <TrendingDown className="w-5 h-5 text-black" />
          </div>
          <div className="font-bold text-lg">TradingPro</div>
        </div>
      </div>
      
      {/* Navigation Menu */}
      <nav className="flex-1 p-4 space-y-2">
        {navigation.map((item) => {
          const isActive = location === item.href;
          const Icon = item.icon;
          
          return (
            <button
              key={item.name}
              onClick={() => setLocation(item.href)}
              className={`nav-item w-full ${isActive ? 'active' : ''}`}
            >
              <Icon className="w-5 h-5 text-gray-400 nav-icon transition-colors" />
              <span className="font-medium">{item.name}</span>
            </button>
          );
        })}
      </nav>
      
      {/* User Profile */}
      <div className="p-4 border-t border-gray-800">
        <div className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-gray-850 transition-all duration-200 cursor-pointer">
          <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center overflow-hidden">
            {user?.profileImageUrl ? (
              <img 
                src={user.profileImageUrl} 
                alt="Profile" 
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-4 h-4 text-white" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-medium text-sm truncate">
              {user?.firstName && user?.lastName 
                ? `${user.firstName} ${user.lastName}`
                : user?.email?.split('@')[0] || "Trader"
              }
            </div>
            <div className="text-xs text-gray-400 truncate">
              {user?.email || "user@example.com"}
            </div>
          </div>
          <ChevronUp className="w-4 h-4 text-gray-400" />
        </div>
      </div>
    </div>
  );
}
