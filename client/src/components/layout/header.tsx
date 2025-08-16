import { Bell, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocation } from "wouter";

interface HeaderProps {
  title: string;
  onNewSale?: () => void;
}

export function Header({ title, onNewSale }: HeaderProps) {
  const [, setLocation] = useLocation();

  const handleNewSale = () => {
    if (onNewSale) {
      onNewSale();
    } else {
      setLocation("/pos");
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h2 className="text-2xl font-bold text-slate-800" data-testid="page-title">
            {title}
          </h2>
          <div className="text-sm text-slate-500">
            <span data-testid="current-date">
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </span>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          {/* Search */}
          <div className="relative">
            <Input
              type="search"
              placeholder="Search products, customers..."
              className="w-64 pl-10"
              data-testid="search-input"
            />
            <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
          </div>
          
          {/* Notifications */}
          <Button variant="ghost" size="sm" className="relative" data-testid="notifications-button">
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
              3
            </span>
          </Button>
          
          {/* Quick Actions */}
          <Button onClick={handleNewSale} data-testid="button-new-sale">
            <Plus className="h-4 w-4 mr-2" />
            New Sale
          </Button>
        </div>
      </div>
    </header>
  );
}
