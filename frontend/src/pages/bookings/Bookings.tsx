import React, { useState, useEffect, useCallback } from "react";
import {
  Calendar,
  Clock,
  Star,
  User,
  MessageSquare,
  Search,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import type { Booking, BookingStatus } from "../../types";
import { StarRating } from "../../components/ui/StarRating";
import { Modal } from "../../components/ui/Modal";
import axios from "axios";
import Swal from "sweetalert2";
import { debounce } from "../../helpers/debounce";

const bookingUrl = "http://localhost:4000/bookings";

export const Bookings: React.FC = () => {
  const { user } = useAuth();
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "all">(
    "all"
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const response = await axios.get(bookingUrl, {
          withCredentials: true,
        });
        setBookings(response.data.data);
      } catch (error) {
        console.error("Error fetching bookings:", error);
      }
    };
    fetchBookings();
  }, []);

  const debouncedSearch = useCallback(
    debounce(async (term: string, status: string) => {
      try {
        const response = await axios.get(bookingUrl, {
          params: {
            searchTerm: term,
            status: status === "all" ? "" : status,
          },
          withCredentials: true,
        });
        setBookings(response.data.data);
      } catch (error) {
        console.error("Error fetching bookings:", error);
      }
    }, 500),
    []
  );

  useEffect(() => {
    debouncedSearch(searchTerm, statusFilter);
  }, [searchTerm, statusFilter, debouncedSearch]);

  useEffect(() => {
    return () => {
      debouncedSearch.cancel?.();
    };
  }, [debouncedSearch]);

  const getStatusColor = (status: BookingStatus) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800",
      accepted: "bg-green-100 text-green-800",
      completed: "bg-blue-100 text-blue-800",
      cancelled: "bg-red-100 text-red-800",
    };
    return colors[status];
  };

  const handleRateBooking = (bookingId: string) => {
    setSelectedBooking(bookingId);
    setShowRatingModal(true);
  };

  const submitRating = async () => {
    // In a real app, this would submit to API
    try {
      await axios.put(
        `${bookingUrl}/rate/${selectedBooking}`,
        {
          rating,
          comment: review,
        },
        {
          withCredentials: true,
        }
      );
      setShowRatingModal(false);
      setSelectedBooking(null);
      setRating(0);
      setReview("");
      Swal.fire("Success!", "Rating submitted successfully!", "success");
    } catch (error) {
      console.error("Error submitting rating:", error);
      Swal.fire("Error", "Failed to submit rating", "error");
    }
  };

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
        <h1 className="text-3xl font-bold text-text-dark mb-2">
          {user?.role === "admin" ? "All Bookings" : "My Bookings"}
        </h1>
        <p className="text-gray-600">
          {user?.role === "member" &&
            "Manage your caddie bookings and view booking history."}
          {user?.role === "caddie" && "View and manage your booking requests."}
          {user?.role === "admin" &&
            "Overview of all platform bookings and management tools."}
        </p>
      </div>

      {/* Filters */}
      <div className="card mb-8">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder={`Search by ${
                user?.role === "member"
                  ? "caddie"
                  : user?.role === "caddie"
                  ? "member"
                  : "member or caddie"
              } name...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green focus:border-transparent"
            />
          </div>

          {/* Status Filter */}
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as BookingStatus | "all")
              }
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Summary */}
      <div className="mb-6">
        <p className="text-gray-600">
          Showing {bookings.length} of {bookings.length} bookings
        </p>
      </div>

      {/* Bookings List */}
      {bookings.length > 0 ? (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const yearsOfExperience = booking.caddieId.userId.createdAt
              ? new Date().getFullYear() -
                new Date(booking.caddieId.userId.createdAt).getFullYear()
              : 0;
            return (
              <div key={booking._id} className="card">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border rounded-lg p-4">
                  {/* Booking Info */}
                  <div className="flex-1">
                    <div className="flex items-start gap-4">
                      {/* Profile Image */}
                      <img
                        src={
                          user?.role === "member"
                            ? booking.caddieId.userId.profileImage ||
                              `https://ui-avatars.com/api/?name=${booking.caddieId.userId.name}&background=2E7D32&color=fff`
                            : user?.role === "caddie"
                            ? booking.memberId.userId.profileImage ||
                              `https://ui-avatars.com/api/?name=${booking.memberId.userId.name}&background=2E7D32&color=fff`
                            : booking.caddieId.userId.profileImage ||
                              `https://ui-avatars.com/api/?name=${booking.caddieId.userId.name}&background=2E7D32&color=fff`
                        }
                        alt="Profile"
                        className="w-16 h-16 rounded-full object-cover"
                      />

                      {/* Details */}
                      <div className="flex-1">
                        <div className="flex flex-col md:flex-row items-start justify-between mb-2">
                          <div>
                            <h3 className="text-lg font-semibold text-text-dark">
                              {user?.role === "member" &&
                                `${booking.caddieId.userId.name}`}
                              {user?.role === "caddie" &&
                                `${booking.memberId.userId.name}`}
                              {user?.role === "admin" &&
                                `${booking.memberId.userId.name} → ${booking.caddieId.userId.name}`}
                            </h3>
                            <p className="text-gray-600">
                              Booking ID: {booking._id}
                            </p>
                          </div>
                          <span
                            className={`px-3 py-1 text-sm font-medium rounded-full text-center capitalize ${getStatusColor(
                              booking.status
                            )}`}
                          >
                            {booking.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                          <div className="flex items-center space-x-2">
                            <Calendar className="w-4 h-4" />
                            <span>
                              {new Date(booking.date).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Clock className="w-4 h-4" />
                            <span>{booking.time}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <User className="w-4 h-4" />
                            <span>
                              {user?.role === "member" &&
                                `${yearsOfExperience} years exp`}
                              {user?.role === "caddie" &&
                                `${
                                  booking.memberId.userId.levelType || "Member"
                                }`}
                              {user?.role === "admin" &&
                                `${yearsOfExperience} years exp`}
                            </span>
                          </div>
                        </div>

                        {booking.notes && (
                          <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                            <p className="text-sm text-gray-700">
                              <strong>Notes:</strong> {booking.notes}
                            </p>
                          </div>
                        )}

                        {booking.review && (
                          <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                            <div className="flex items-center space-x-2 mb-1">
                              <StarRating
                                rating={booking.rating || 0}
                                size="sm"
                                showNumber={false}
                              />
                              <span className="text-sm font-medium">
                                Review
                              </span>
                            </div>
                            <p className="text-sm text-gray-700">
                              {booking.review?.comment}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2 justify-center">
                    {/* Member Actions */}
                    {user?.role === "member" && (
                      <>
                        {booking.status === "pending" && (
                          <button
                            onClick={() =>
                              handleBookingAction(booking._id, "cancel")
                            }
                            className="border border-[#ef4444] text-[#ef4444] px-4 py-2 rounded"
                          >
                            Cancel
                          </button>
                        )}
                        {booking.status === "completed" && !booking.review && (
                          <button
                            onClick={() => handleRateBooking(booking._id)}
                            className="border border-gray-300 px-4 py-2 rounded-lg flex items-center"
                          >
                            <Star className="w-4 h-4" />
                            <span className="ml-2">Rate</span>
                          </button>
                        )}
                      </>
                    )}

                    {/* Caddie Actions */}
                    {user?.role === "caddie" &&
                      booking.status === "pending" && (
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

                    {/* Admin Actions */}
                    {user?.role === "admin" && (
                      <button className="btn-outline btn-sm">Manage</button>
                    )}

                    {/* Contact Button */}
                    {(booking.status === "accepted" ||
                      booking.status === "completed") && (
                      <a
                        href={`mailto:${booking.memberId.userId.email}`}
                        className="border border-gray-300 px-4 py-2 rounded flex items-center gap-1 "
                      >
                        <MessageSquare className="w-4 h-4" />
                        <span className="ml-2">Contact</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Calendar className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            No bookings found
          </h3>
          <p className="text-gray-600 mb-4">
            {statusFilter === "all"
              ? "You don't have any bookings yet."
              : `No ${statusFilter} bookings found.`}
          </p>
          {user?.role === "member" && (
            <button className="btn-primary">Book a Caddie</button>
          )}
        </div>
      )}

      {/* Rating Modal */}
      <Modal
        isOpen={showRatingModal}
        onClose={() => setShowRatingModal(false)}
        title="Rate Your Experience"
        size="md"
      >
        <div className="space-y-4">
          <div className="text-center">
            <p className="text-gray-600 mb-4">
              How was your experience with this caddie?
            </p>
            <StarRating
              rating={rating}
              onRatingChange={setRating}
              interactive={true}
              size="lg"
              showNumber={false}
            />
          </div>

          <div className="form-group">
            <label htmlFor="review" className="form-label">
              Write a Review (Optional)
            </label>
            <textarea
              id="review"
              value={review}
              onChange={(e) => setReview(e.target.value)}
              rows={4}
              placeholder="Share your experience to help other golfers..."
              className="w-full border border-gray-300 rounded-lg p-2"
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              onClick={() => setShowRatingModal(false)}
              className="border border-[#ef4444] text-[#ef4444] px-4 py-2 rounded"
            >
              Cancel
            </button>
            <button
              onClick={submitRating}
              disabled={rating === 0}
              className="border border-[#16a34a] text-[#16a34a] px-4 py-2 rounded"
            >
              Submit Rating
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
