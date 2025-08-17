import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Users, Clock, TrendingUp } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import axios from "axios";
import type { Booking } from "../../types";

export const MemberDashboard: React.FC = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    completedBookings: 0,
    recentBookings: [],
  });

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await axios.get(
          "http://localhost:4000/bookings/member/analytics",
          {
            withCredentials: true,
          }
        );
        setAnalytics({
          totalBookings: response.data.data.totalBookings || 0,
          pendingBookings: response.data.data.pendingBookings || 0,
          completedBookings: response.data.data.completedBookings || 0,
          recentBookings: response.data.data.recentBookings || [],
        });
      } catch (error) {
        console.error("Error fetching analytics:", error);
      }
    };
    fetchAnalytics();
  }, []);

  const stats = [
    {
      title: "Total Bookings",
      value: analytics.totalBookings,
      icon: Calendar,
      color: "bg-blue-500",
      change: "+2 this month",
    },
    {
      title: "Pending Bookings",
      value: analytics.pendingBookings,
      icon: Clock,
      color: "bg-yellow-500",
      change: "Awaiting confirmation",
    },
    {
      title: "Completed Rounds",
      value: analytics.completedBookings,
      icon: TrendingUp,
      color: "bg-green-500",
      change: "Great progress!",
    },
  ];

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-green-text mb-2">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-gray-600">
          Ready for your next round? Here's your golf activity overview.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.title}
              className="bg-white rounded-xl p-6 shadow-lg transition-transform hover:scale-[1.02]"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">
                    {stat.title}
                  </p>
                  <p className="text-3xl font-bold text-green-text">
                    {stat.value}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{stat.change}</p>
                </div>
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Quick Actions */}
        <div className="bg-white rounded-xl p-6 shadow-lg transition-transform hover:scale-[1.02]">
          <h2 className="text-xl font-semibold text-green-text mb-4">
            Quick Actions
          </h2>
          <div className="space-y-3">
            <Link
              to="/caddies"
              className="flex items-center justify-between p-4 bg-accent-green rounded-lg hover:bg-secondary-green hover:text-white transition-colors group"
            >
              <div className="flex items-center space-x-3">
                <Users className="w-5 h-5 text-primary-green group-hover:text-white" />
                <span className="font-medium">Book a Caddie</span>
              </div>
              <span className="text-sm text-gray-600 group-hover:text-white">
                Find your perfect caddie →
              </span>
            </Link>

            <Link
              to="/bookings"
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <Calendar className="w-5 h-5 text-primary-green" />
                <span className="font-medium">View My Bookings</span>
              </div>
              <span className="text-sm text-gray-600">
                Manage your schedule →
              </span>
            </Link>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl p-6 shadow-lg transition-transform hover:scale-[1.02]">
          <h2 className="text-xl font-semibold text-green-text mb-4">
            Recent Activity
          </h2>
          {analytics.recentBookings.length > 0 ? (
            <div className="space-y-4">
              {analytics.recentBookings.map((booking: Booking) => {
                const statusColors = {
                  pending: "bg-yellow-100 text-yellow-800",
                  accepted: "bg-green-100 text-green-800",
                  completed: "bg-blue-100 text-blue-800",
                  cancelled: "bg-red-100 text-red-800",
                };

                return (
                  <div
                    key={booking._id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <img
                        src={
                          booking.caddieId?.userId.profileImage ||
                          `https://ui-avatars.com/api/?name=${booking.caddieId?.userId.name}&background=2E7D32&color=fff`
                        }
                        alt={`${booking.caddieId?.userId.name}`}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <div>
                        <p className="font-medium text-gray-900">
                          {booking.caddieId?.userId.name}
                        </p>
                        <p className="text-sm text-gray-600">
                          {new Date(booking.date).toLocaleDateString()} at{" "}
                          {booking.time}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full capitalize ${
                        statusColors[booking.status]
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600">No recent bookings</p>
              <Link
                to="/caddies"
                className="text-primary-green hover:text-secondary-green font-medium"
              >
                Book your first caddie
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
