import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Calendar,
  DollarSign,
  Star,
  Clock,
  TrendingUp,
  Users,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import axios from "axios";
import type { Booking, CharacterInterface } from "../../types";
import Swal from "sweetalert2";
const bookingUrl = "http://localhost:4000/bookings";

export const CaddieDashboard: React.FC = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    completedBookings: 0,
    totalRevenue: 0,
    monthlyRevenue: 0,
    recentBookings: [],
    reviewCount: 0,
    rating: 0,
    characters: [],
  });

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await axios.get(
          "http://localhost:4000/bookings/caddy/analytics",
          {
            withCredentials: true,
          }
        );
        setAnalytics({
          totalBookings: response.data.data.totalBookings || 0,
          pendingBookings: response.data.data.pendingBookings || 0,
          completedBookings: response.data.data.completedBookings || 0,
          totalRevenue: response.data.data.totalRevenue || 0,
          monthlyRevenue: response.data.data.monthlyRevenue || 0,
          recentBookings: response.data.data.recentBookings || [],
          reviewCount: response.data.data.reviewCount || 0,
          rating: response.data.data.rating || 0,
          characters: response.data.data.caddy.characterIds || [],
        });
      } catch (error) {
        console.error("Error fetching analytics:", error);
      }
    };
    fetchAnalytics();
  }, []);

  const stats = [
    {
      title: "Pending Requests",
      value: analytics.pendingBookings,
      icon: Clock,
      color: "bg-yellow-500",
      change: "Awaiting your response",
    },
    {
      title: "Upcoming Rounds",
      value: analytics.completedBookings,
      icon: Calendar,
      color: "bg-blue-500",
      change: "Confirmed bookings",
    },
    {
      title: "Monthly Earnings",
      value: `$${analytics.monthlyRevenue}`,
      icon: DollarSign,
      color: "bg-green-500",
      change: "This month",
    },
    {
      title: "Rating",
      value: analytics.rating.toFixed(1) || "0.0",
      icon: Star,
      color: "bg-purple-500",
      change: `${analytics.reviewCount || 0} reviews`,
    },
  ];

  const handleBookingAction = (
    bookingId: string,
    action: "accept" | "reject" | "cancel" | "complete"
  ) => {
    Swal.fire({
      title: "Are you sure?",
      text: `You are about to ${action} this booking.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: `Yes, ${action} it!`,
    }).then(async (result) => {
      if (result.isConfirmed) {
        const mappedAction = {
          accept: "accepted",
          reject: "rejected",
          cancel: "cancelled",
          complete: "completed",
        };
        try {
          await axios.put(
            `${bookingUrl}/acceptOrReject/${bookingId}`,
            {
              status: mappedAction[action],
            },
            {
              withCredentials: true,
            }
          );
          Swal.fire("Success!", `Booking ${action} successfully!`, "success");
          window.location.reload();
        } catch (error) {
          console.error("Error updating booking:", error);
          Swal.fire("Error", "Failed to update booking", "error");
        }
      }
    });
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-green-text mb-2">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-gray-600">
          Here's your caddie activity overview and upcoming bookings.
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
            Quick Actions
          </h2>
          <div className="space-y-3">
            <Link
              to="/bookings"
              className="flex items-center justify-between p-4 bg-accent-green rounded-lg hover:bg-secondary-green hover:text-white transition-colors group"
            >
              <div className="flex items-center space-x-3">
                <Calendar className="w-5 h-5 text-primary-green group-hover:text-white" />
                <span className="font-medium">Manage Bookings</span>
              </div>
              <span className="text-sm text-gray-600 group-hover:text-white">
                {analytics.pendingBookings} pending →
              </span>
            </Link>

            <Link
              to="/profile"
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <Users className="w-5 h-5 text-primary-green" />
                <span className="font-medium">Update Profile</span>
              </div>
              <span className="text-sm text-gray-600">Manage your info →</span>
            </Link>

            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <TrendingUp className="w-5 h-5 text-primary-green" />
                <span className="font-medium">Availability Status</span>
              </div>
              <div className="flex items-center space-x-2">
                <span
                  className={`w-3 h-3 rounded-full ${"bg-green-500"}`}
                ></span>
                <span className="text-sm text-gray-600">{"Available"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Booking Requests */}
        <div className="bg-white rounded-xl p-6 shadow-lg transition-transform hover:scale-[1.02]">
          <h2 className="text-xl font-semibold text-green-text mb-4">
            Recent Booking Requests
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
                          Booking Request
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
                    {booking.notes && (
                      <p className="text-sm text-gray-600 mb-2">
                        Note: {booking.notes}
                      </p>
                    )}
                    {booking.status === "pending" && (
                      <div className="flex space-x-2">
                        <button
                          className="border border-[#16a34a] text-[#16a34a] px-4 py-2 rounded"
                          onClick={() =>
                            handleBookingAction(booking._id, "accept")
                          }
                        >
                          Accept
                        </button>
                        <button
                          className="border border-[#ef4444] text-[#ef4444] px-4 py-2 rounded"
                          onClick={() =>
                            handleBookingAction(booking._id, "reject")
                          }
                        >
                          Decline
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600">No recent booking requests</p>
              <p className="text-sm text-gray-500">
                New requests will appear here
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Performance Overview */}
      <div className="mt-8">
        <div className="bg-white rounded-xl p-6 shadow-lg transition-transform hover:scale-[1.02]">
          <h2 className="text-xl font-semibold text-green-text mb-4">
            Performance Overview
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-green mb-2">
                {analytics.totalBookings || 0}
              </div>
              <p className="text-gray-600">Total Bookings</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-green mb-2">
                {analytics.rating.toFixed(1) || "0.0"}
              </div>
              <p className="text-gray-600">Average Rating</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-green mb-2">
                ${analytics.totalRevenue}
              </div>
              <p className="text-gray-600">Total Earnings</p>
            </div>
          </div>
        </div>
      </div>

      {/* Specialties */}
      {analytics.characters.length > 0 && (
        <div className="mt-8">
          <div className="bg-white rounded-xl p-6 shadow-lg transition-transform hover:scale-[1.02]">
            <h2 className="text-xl font-semibold text-green-text mb-4">
              Your Specialties
            </h2>
            <div className="flex flex-wrap gap-2">
              {analytics.characters.map(
                (character: CharacterInterface, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-accent-green text-green-text rounded-full text-sm font-medium"
                  >
                    {character.name}
                  </span>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
