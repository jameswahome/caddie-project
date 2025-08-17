import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  UserCheck,
  Calendar,
  DollarSign,
  TrendingUp,
  Activity,
} from "lucide-react";

import axios from "axios";
import type { Booking } from "../../types";

export const AdminDashboard: React.FC = () => {
  const [analytics, setAnalytics] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    completedBookings: 0,
    recentBookings: [],
    members: 0,
    caddies: 0,
    numberOfUsers: 0,
    monthlyRevenue: 0,
    totalRevenue: 0,
  });

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await axios.get(
          "http://localhost:4000/bookings/admin/analytics",
          {
            withCredentials: true,
          }
        );
        setAnalytics({
          totalBookings: response.data.data.totalBookings || 0,
          pendingBookings: response.data.data.pendingBookings || 0,
          completedBookings: response.data.data.completedBookings || 0,
          recentBookings: response.data.data.recentBookings || [],
          members: response.data.data.members || 0,
          caddies: response.data.data.caddies || 0,
          numberOfUsers: response.data.data.numberOfUsers || 0,
          monthlyRevenue: response.data.data.monthlyRevenue || 0,
          totalRevenue: response.data.data.totalRevenue || 0,
        });
      } catch (error) {
        console.error("Error fetching analytics:", error);
      }
    };
    fetchAnalytics();
  }, []);
  // Calculate statistics
  const totalUsers = analytics.numberOfUsers;
  const totalCaddies = analytics.caddies;
  const pendingBookings = analytics.pendingBookings;

  const totalRevenue = analytics.totalRevenue;

  const stats = [
    {
      title: "Total Users",
      value: analytics.numberOfUsers,
      icon: Users,
      color: "bg-blue-500",
      change: `${analytics.members} members, ${analytics.caddies} caddies`,
    },
    {
      title: "Total Bookings",
      value: analytics.totalBookings,
      icon: Calendar,
      color: "bg-green-500",
      change: `${analytics.pendingBookings} pending, ${analytics.completedBookings} completed`,
    },
    {
      title: "Monthly Revenue",
      value: `$${analytics.monthlyRevenue.toLocaleString()}`,
      icon: DollarSign,
      color: "bg-purple-500",
      change: "This month",
    },
    {
      title: "Platform Growth",
      value: "+12%",
      icon: TrendingUp,
      color: "bg-orange-500",
      change: "Compared to last month",
    },
  ];

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-green-text mb-2">
          Admin Dashboard
        </h1>
        <p className="text-gray-600">
          Overview of platform activity and management tools.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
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
            Management Tools
          </h2>
          <div className="space-y-3">
            <Link
              to="/users"
              className="flex items-center justify-between p-4 bg-accent-green rounded-lg hover:bg-secondary-green hover:text-white transition-colors group"
            >
              <div className="flex items-center space-x-3">
                <Users className="w-5 h-5 text-primary-green group-hover:text-white" />
                <span className="font-medium">Manage Users</span>
              </div>
              <span className="text-sm text-gray-600 group-hover:text-white">
                {totalUsers} total users →
              </span>
            </Link>

            <Link
              to="/manage-caddies"
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <UserCheck className="w-5 h-5 text-primary-green" />
                <span className="font-medium">Manage Caddies</span>
              </div>
              <span className="text-sm text-gray-600">
                {totalCaddies} active caddies →
              </span>
            </Link>

            <Link
              to="/bookings"
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <Calendar className="w-5 h-5 text-primary-green" />
                <span className="font-medium">Booking Management</span>
              </div>
              <span className="text-sm text-gray-600">
                {pendingBookings} pending →
              </span>
            </Link>

            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <Activity className="w-5 h-5 text-primary-green" />
                <span className="font-medium">Platform Status</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded-full bg-green-500"></span>
                <span className="text-sm text-gray-600">
                  All systems operational
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Platform Activity */}
        <div className="bg-white rounded-xl p-6 shadow-lg transition-transform hover:scale-[1.02]">
          <h2 className="text-xl font-semibold text-green-text mb-4">
            Recent Platform Activity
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
                  <div key={booking._id} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="font-medium text-gray-900">
                          {booking.memberId.userId.name} →{" "}
                          {booking.caddieId.userId.name}
                        </p>
                        <p className="text-sm text-gray-600">
                          {new Date(booking.date).toLocaleDateString()} at{" "}
                          {booking.time}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded-full capitalize ${
                          statusColors[booking.status]
                        }`}
                      >
                        {booking.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">
                      Booking ID: {booking._id} • Created:{" "}
                      {new Date(booking.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <Activity className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600">No recent activity</p>
            </div>
          )}
        </div>
      </div>

      {/* Platform Analytics */}
      <div className="mt-8">
        <div className="bg-white rounded-xl p-6 shadow-lg transition-transform hover:scale-[1.02]">
          <h2 className="text-xl font-semibold text-green-text mb-4">
            Platform Analytics
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-green mb-2">
                {(
                  (analytics.completedBookings / analytics.totalBookings) *
                  100
                ).toFixed(1)}
                %
              </div>
              <p className="text-gray-600">Completion Rate</p>
            </div>

            <div className="text-center">
              <div className="text-3xl font-bold text-primary-green mb-2">
                ${totalRevenue.toLocaleString()}
              </div>
              <p className="text-gray-600">Total Revenue</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
