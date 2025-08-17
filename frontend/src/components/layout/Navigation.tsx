import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Home,
  Users,
  Calendar,
  User,
  LogOut,
  UserCheck,
  Shield,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";

export const Navigation: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const isActive = (path: string) => location.pathname === path;

  const memberNavItems = [
    { path: "/dashboard", icon: Home, label: "Dashboard" },
    { path: "/caddies", icon: Users, label: "Available Caddies" },
    { path: "/bookings", icon: Calendar, label: "My Bookings" },
    { path: "/profile", icon: User, label: "Profile" },
  ];

  const caddieNavItems = [
    { path: "/dashboard", icon: Home, label: "Dashboard" },
    { path: "/bookings", icon: Calendar, label: "My Bookings" },
    { path: "/profile", icon: User, label: "Profile" },
  ];

  const adminNavItems = [
    { path: "/dashboard", icon: Home, label: "Dashboard" },
    { path: "/users", icon: Users, label: "Members" },
    { path: "/manage-caddies", icon: UserCheck, label: "Caddies" },
    { path: "/bookings", icon: Calendar, label: "Bookings" },
    { path: "/profile", icon: User, label: "Profile" },
  ];

  const getNavItems = () => {
    switch (user.role) {
      case "member":
        return memberNavItems;
      case "caddie":
        return caddieNavItems;
      case "admin":
        return adminNavItems;
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  return (
    <nav className="bg-white shadow-lg border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-green-primary to-green-secondary rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-green-primary">
              Golf Caddie
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                    isActive(item.path)
                      ? "bg-green-accent text-green-text font-medium"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            <div className="hidden md:flex items-center space-x-2">
              <img
                src={
                  user.profileImage ||
                  `https://ui-avatars.com/api/?name=${user.name}&background=2E7D32&color=fff`
                }
                alt={`${user.name}`}
                className="w-8 h-8 rounded-full object-cover"
              />
              <span className="text-sm font-medium text-gray-700">
                {user.name}
              </span>
              <span className="text-xs bg-green-accent text-green-text px-2 py-1 rounded-full capitalize">
                {user.role}
              </span>
            </div>
            <button
              onClick={logout}
              className="flex items-center space-x-1 text-gray-600 hover:text-red-500 transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden border-t border-gray-200">
          <div className="flex overflow-x-auto py-2 space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex flex-col items-center space-y-1 px-3 py-2 rounded-lg whitespace-nowrap transition-colors ${
                    isActive(item.path)
                      ? "bg-green-accent text-green-text"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-xs">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
};
