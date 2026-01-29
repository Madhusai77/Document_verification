import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  FileText,
  Upload,
  LogOut,
  Moon,
  Sun,
  ChevronLeft,
} from 'lucide-react';
import RoleBadge from '@/components/shared/RoleBadge';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onToggle }) => {
  const { user, logout, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const adminLinks = [
    { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/users', icon: Users, label: 'Users' },
    { to: '/admin/documents', icon: FileText, label: 'Documents' },
  ];

  const userLinks = [
    { to: '/user/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/user/documents', icon: FileText, label: 'My Documents' },
    { to: '/user/upload', icon: Upload, label: 'Upload' },
  ];

  const links = isAdmin ? adminLinks : userLinks;

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden transition-all"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-full bg-sidebar text-sidebar-foreground border-r border-sidebar-border transition-all duration-500 ease-in-out flex flex-col',
          isOpen ? 'w-64' : 'w-0 lg:w-20',
          'lg:relative shadow-xl'
        )}
      >
        {/* Header */}
        <div className={cn(
          'flex items-center h-16 px-4 border-b border-sidebar-border',
          !isOpen && 'lg:justify-center lg:px-0'
        )}>
          <div className={cn(
            'flex items-center gap-3 transition-opacity duration-300',
            !isOpen && 'lg:opacity-0 lg:hidden'
          )}>
            <div className="h-9 w-9 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
              <FileText className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg tracking-tight whitespace-nowrap">DocPortal</span>
          </div>

          {!isOpen && (
            <div className="hidden lg:flex h-9 w-9 rounded-xl bg-primary items-center justify-center shadow-lg shadow-primary/20">
              <FileText className="h-5 w-5 text-primary-foreground" />
            </div>
          )}

          <Button
            variant="ghost"
            size="icon"
            onClick={onToggle}
            className={cn(
              'ml-auto text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-all hidden lg:flex',
              !isOpen && 'absolute -right-4 top-6 bg-background border border-border rounded-full shadow-md z-50 h-8 w-8'
            )}
          >
            <ChevronLeft className={cn('h-4 w-4 transition-transform duration-500', !isOpen && 'rotate-180')} />
          </Button>
        </div>

        {/* User profile section */}
        <div className={cn(
          'p-4 transition-all duration-300',
          !isOpen && 'lg:p-2 lg:flex lg:justify-center'
        )}>
          <div className={cn(
            'flex items-center gap-3 p-2 rounded-xl bg-sidebar-accent/50 border border-sidebar-border/50',
            !isOpen && 'lg:p-1 lg:bg-transparent lg:border-none'
          )}>
            <div className="h-10 w-10 rounded-full bg-sidebar-primary/20 flex items-center justify-center text-sidebar-primary font-bold shrink-0">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            {isOpen && (
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate uppercase tracking-wider opacity-80">{user?.name}</p>
                <RoleBadge role={user?.role as any} className="mt-0.5 scale-90 origin-left" />
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto scrollbar-thin">
          <p className={cn(
            'px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-sidebar-foreground/40 transition-opacity',
            !isOpen && 'lg:opacity-0'
          )}>
            Main Menu
          </p>
          {links.map((link) => {
            const isActive = location.pathname === link.to || location.pathname.startsWith(`${link.to}/`);
            return (
              <NavLink
                key={link.to}
                to={link.to}
                className={cn(
                  'flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200 group relative',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25'
                    : 'text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent',
                  !isOpen && 'lg:justify-center lg:px-0 lg:w-12 lg:mx-auto'
                )}
              >
                <link.icon className={cn('h-5 w-5 shrink-0 transition-transform group-hover:scale-110', isActive ? 'text-white' : 'text-sidebar-foreground/70')} />
                {isOpen && <span>{link.label}</span>}
                {!isOpen && (
                  <div className="absolute left-16 bg-popover text-popover-foreground px-2 py-1 rounded text-xs opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap shadow-md border border-border z-[60]">
                    {link.label}
                  </div>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom section */}
        <div className="p-3 border-t border-sidebar-border space-y-1.5 bg-sidebar-accent/20">
          <Button
            variant="ghost"
            onClick={toggleTheme}
            className={cn(
              'w-full justify-start gap-3 rounded-xl text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-all group relative',
              !isOpen && 'lg:justify-center lg:px-0 lg:w-12 lg:mx-auto'
            )}
          >
            {theme === 'dark' ? (
              <Sun className="h-5 w-5 shrink-0 transition-all group-hover:rotate-45" />
            ) : (
              <Moon className="h-5 w-5 shrink-0 transition-all group-hover:-rotate-12" />
            )}
            {isOpen && <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
            {!isOpen && (
              <div className="absolute left-16 bg-popover text-popover-foreground px-2 py-1 rounded text-xs opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap shadow-md border border-border z-[60]">
                Toggle Theme
              </div>
            )}
          </Button>

          <Button
            variant="ghost"
            onClick={handleLogout}
            className={cn(
              'w-full justify-start gap-3 rounded-xl text-sidebar-foreground/70 hover:text-destructive hover:bg-destructive/10 transition-all group relative',
              !isOpen && 'lg:justify-center lg:px-0 lg:w-12 lg:mx-auto'
            )}
          >
            <LogOut className="h-5 w-5 shrink-0 transition-all group-hover:-translate-x-1" />
            {isOpen && <span>Logout</span>}
            {!isOpen && (
              <div className="absolute left-16 bg-popover text-popover-foreground px-2 py-1 rounded text-xs opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap shadow-md border border-border z-[60]">
                Logout
              </div>
            )}
          </Button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
