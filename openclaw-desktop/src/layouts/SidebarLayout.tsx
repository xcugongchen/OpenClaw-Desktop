import { useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  MessageSquare, 
  Clock, 
  Puzzle, 
  BarChart3, 
  Workflow, 
  Settings, 
  BookOpen,
  PanelLeft,
  Minus,
  Square,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore, navItems } from '@/stores/useAppStore';
import { Button } from '@/components/ui/button';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  MessageSquare,
  Clock,
  Puzzle,
  BarChart3,
  Workflow,
  Settings,
  BookOpen,
};

export function SidebarLayout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { activeNavId, setActiveNavId, sidebarCollapsed, toggleSidebar } = useAppStore();

  const handleNavClick = (item: typeof navItems[0]) => {
    setActiveNavId(item.id);
    navigate(item.path);
  };

  // Update active nav based on current path
  useMemo(() => {
    const currentItem = navItems.find(item => item.path === location.pathname);
    if (currentItem && currentItem.id !== activeNavId) {
      setActiveNavId(currentItem.id);
    }
  }, [location.pathname, activeNavId, setActiveNavId]);

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      {/* Sidebar */}
      <aside
        className={cn(
          "flex flex-col bg-card border-r border-border transition-all duration-300 ease-in-out",
          sidebarCollapsed ? "w-16" : "w-64"
        )}
      >
        {/* Logo Area */}
        <div className="flex items-center justify-between h-14 px-4 border-b border-border">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <span className="text-white font-bold text-sm">OC</span>
              </div>
              <span className="font-semibold text-foreground">OpenClaw</span>
            </div>
          )}
          {sidebarCollapsed && (
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mx-auto">
              <span className="text-white font-bold text-sm">OC</span>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = iconMap[item.icon];
            const isActive = activeNavId === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                  isActive 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                  sidebarCollapsed && "justify-center px-2"
                )}
                title={sidebarCollapsed ? item.label : undefined}
              >
                <Icon className={cn("w-5 h-5 flex-shrink-0", isActive && "text-primary")} />
                {!sidebarCollapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Collapse Button */}
        <div className="p-2 border-t border-border">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleSidebar}
            className={cn(
              "w-full flex items-center gap-2 text-muted-foreground hover:text-foreground",
              sidebarCollapsed && "justify-center px-2"
            )}
          >
            <PanelLeft className={cn("w-4 h-4 transition-transform", sidebarCollapsed && "rotate-180")} />
            {!sidebarCollapsed && <span className="text-xs">收起侧边栏</span>}
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Title Bar */}
        <header className="h-14 bg-card/50 border-b border-border flex items-center justify-between px-4">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-semibold text-foreground">
              {navItems.find(item => item.id === activeNavId)?.label || 'OpenClaw Desktop'}
            </h1>
          </div>
          
          {/* Window Controls */}
          <div className="flex items-center gap-1">
            <button 
              className="p-2 hover:bg-accent rounded-md transition-colors text-muted-foreground hover:text-foreground"
              onClick={() => {}}
            >
              <Minus className="w-4 h-4" />
            </button>
            <button 
              className="p-2 hover:bg-accent rounded-md transition-colors text-muted-foreground hover:text-foreground"
              onClick={() => {}}
            >
              <Square className="w-4 h-4" />
            </button>
            <button 
              className="p-2 hover:bg-destructive hover:text-destructive-foreground rounded-md transition-colors text-muted-foreground"
              onClick={() => {}}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
