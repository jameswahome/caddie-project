import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Phone, Mail, Calendar, Heart } from "lucide-react";

import { StarRating } from "../../components/ui/StarRating";
import { Modal } from "../../components/ui/Modal";
import { LoadingSpinner } from "../../components/ui/LoadingSpinner";
import axios from "axios";
import type { CaddieInterface } from "../../types";
import { Bounce, ToastContainer, toast } from "react-toastify";

export const CaddieDetails: React.FC = () => {
  //get id from url
  const { id } = useParams<{ id: string }>();

  const navigate = useNavigate();
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [bookingData, setBookingData] = useState({
    date: "",
    time: "",
    notes: "",
  });

  const [isBooking, setIsBooking] = useState(false);
  const [caddie, setCaddie] = useState<CaddieInterface | null>(null);

  useEffect(() => {
    const fetchCaddie = async () => {
      try {
        const response = await axios.get(
          `http://localhost:4000/caddies/${id}`,
          {
            withCredentials: true,
          }
        );
        setCaddie(response.data.data);
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching caddie:", error);
      }
    };
    fetchCaddie();
  }, [id]);

  if (isLoading) {
    return (
      <div className="container mx-auto py-8">
        <LoadingSpinner />
      </div>
    );
  }

  if (!caddie) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-text-dark mb-4">
            Caddie Not Found
          </h1>
          <p className="text-gray-600 mb-4">
            The caddie you're looking for doesn't exist.
          </p>
          <Link to="/caddies" className="btn-primary">
            Back to Caddies
          </Link>
        </div>
      </div>
    );
  }

  const handleBooking = async () => {
    setIsBooking(true);

    try {
      const bookingPayload = {
        caddieId: caddie._id,
        date: bookingData.date,
        time: bookingData.time,
        notes: bookingData.notes,
      };

      await axios.post("http://localhost:4000/bookings", bookingPayload, {
        withCredentials: true,
      });
      setShowBookingModal(false);
      navigate("/bookings");
    } catch (error) {
      console.error("Error creating booking:", error);
      toast.error("Error creating booking");
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        transition={Bounce}
      />
      {/* Back Button */}
      <div className="mb-6">
        <Link
          to="/caddies"
          className="inline-flex items-center space-x-2 text-primary-green hover:text-secondary-green"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Caddies</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Caddie Header */}
          <div className="card">
            <div className="flex flex-col md:flex-row gap-6">
              <img
                src={
                  caddie.userId.profileImage ||
                  `https://ui-avatars.com/api/?name=${caddie.userId.name}&background=2E7D32&color=fff&size=300`
                }
                alt={`${caddie.userId.name}`}
                className="w-full md:w-48 h-48 object-cover rounded-lg"
              />
              <div className="flex-1 space-y-4">
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <h1 className="text-3xl font-bold text-text-dark">
                        {caddie.userId.name}
                      </h1>
                      {/* <p className="text-gray-600">
                        {caddie.userId.experience} years of experience
                      </p> */}
                    </div>
                    <div className="flex items-center space-x-2">
                      <span
                        className={`px-3 py-1 text-sm font-medium rounded-full ${
                          // caddie.availability
                          // ?
                          "bg-green-100 text-green-800"
                          // : "bg-red-100 text-red-800"
                        }`}
                      >
                        {/* {caddie.availability ? "Available" : "Busy"} */}
                        Available
                      </span>
                      <button className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                        <Heart className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-6">
                  <StarRating rating={caddie.rating} size="lg" />
                  <span className="text-gray-600">
                    ({caddie.reviewCount} reviews)
                  </span>
                </div>

                <div className="flex items-center space-x-6">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl font-bold text-primary-green">
                      KES {caddie.price}
                    </span>
                    <span className="text-gray-600">/round</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-600">
                      {caddie.bookingCount} total bookings
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {caddie.characterIds.map((characterId, index) => {
                    return (
                      <span
                        key={index}
                        className="px-3 py-1 bg-[#2E7D32] text-white rounded-full text-sm font-medium"
                      >
                        {characterId.name}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* About Section */}
          <div className="card">
            <h2 className="text-xl font-semibold text-text-dark mb-4">About</h2>
            <p className="text-gray-700 leading-relaxed">
              {caddie.bio ||
                `${caddie.userId.name} is a professional caddie 
                ${
                  // caddie.userId.experience ""
                  ""
                } years of experience. They specialize in ${caddie.characterIds
                  .map((characterId) => characterId.name)
                  .join(
                    ", "
                  )} and have helped numerous golfers improve their game.`}
            </p>
          </div>

          {/* Reviews Section */}
          <div className="card">
            <h2 className="text-xl font-semibold text-text-dark mb-4">
              Reviews ({caddie.reviewCount})
            </h2>
            {caddie?.reviews && caddie?.reviews.length > 0 ? (
              <div className="space-y-4">
                {caddie?.reviews.slice(0, 3).map((review) => (
                  <div
                    key={review._id}
                    className="border p-4 border-gray-200 pb-4  rounded-lg"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <StarRating
                        rating={review.rating || 0}
                        size="sm"
                        showNumber={false}
                      />
                      <span className="text-sm text-gray-500">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-gray-700 capitalize">{review.comment}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600">No reviews yet.</p>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Booking Card */}
          <div className="card">
            <h3 className="text-lg font-semibold text-text-dark mb-4">
              Book This Caddie
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Price per round:</span>
                <span className="text-xl font-bold text-primary-green">
                  KES {caddie.price}
                </span>
              </div>

              <button
                onClick={() => setShowBookingModal(true)}
                // disabled={!caddie.availability}
                className={`text-[#2E7D32] w-full ${
                  // !caddie.availability ? "opacity-50 cursor-not-allowed" :
                  ""
                }`}
              >
                {/* {caddie.availability ? "Book Now" : "Currently Unavailable"} */}
                Book Now
              </button>

              <p className="text-xs text-gray-500 text-center">
                Free cancellation up to 24 hours before your round
              </p>
            </div>
          </div>

          {/* Contact Info */}
          <div className="card">
            <h3 className="text-lg font-semibold text-text-dark mb-4">
              Contact Information
            </h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <Phone className="w-4 h-4 text-gray-400" />
                <span className="text-gray-700">{caddie.userId.phone}</span>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-gray-400" />
                <span className="text-gray-700">{caddie.userId.email}</span>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="card">
            <h3 className="text-lg font-semibold text-text-dark mb-4">
              Quick Stats
            </h3>
            <div className="space-y-3">
              {/* <div className="flex justify-between">
                <span className="text-gray-600">Experience:</span>
                <span className="font-medium">{caddie.experience} years</span>
              </div> */}
              <div className="flex justify-between">
                <span className="text-gray-600">Total Bookings:</span>
                <span className="font-medium">{caddie.bookingCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Average Rating:</span>
                <span className="font-medium">
                  {caddie.rating.toFixed(1)} ⭐
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Gender:</span>
                <span className="font-medium">{caddie.userId.gender}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      <Modal
        isOpen={showBookingModal}
        onClose={() => setShowBookingModal(false)}
        title="Book Caddie"
        size="md"
      >
        <div className="space-y-4">
          <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
            <img
              src={
                caddie.userId.profileImage ||
                `https://ui-avatars.com/api/?name=${caddie.userId.name}&background=2E7D32&color=fff&size=60`
              }
              alt={`${caddie.userId.name}`}
              className="w-12 h-12 rounded-full object-cover"
            />
            <div>
              <h4 className="font-semibold">{caddie.userId.name}</h4>
              <p className="text-sm text-gray-600">KES {caddie.price}/round</p>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="date" className="form-label">
              Preferred Date *
            </label>
            <input
              type="date"
              id="date"
              value={bookingData.date}
              onChange={(e) =>
                setBookingData((prev) => ({ ...prev, date: e.target.value }))
              }
              min={new Date().toISOString().split("T")[0]}
              required
              className="w-full border border-gray-400 rounded p-2"
            />
          </div>

          <div className="form-group">
            <label htmlFor="time" className="form-label">
              Preferred Time *
            </label>
            <select
              id="time"
              value={bookingData.time}
              onChange={(e) =>
                setBookingData((prev) => ({ ...prev, time: e.target.value }))
              }
              required
              className="w-full border border-gray-400 rounded p-2 "
            >
              <option value="">Select a time</option>
              <option value="06:00">6:00 AM</option>
              <option value="07:00">7:00 AM</option>
              <option value="08:00">8:00 AM</option>
              <option value="09:00">9:00 AM</option>
              <option value="10:00">10:00 AM</option>
              <option value="11:00">11:00 AM</option>
              <option value="12:00">12:00 PM</option>
              <option value="13:00">1:00 PM</option>
              <option value="14:00">2:00 PM</option>
              <option value="15:00">3:00 PM</option>
              <option value="16:00">4:00 PM</option>
              <option value="17:00">5:00 PM</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="notes" className="form-label">
              Special Notes (Optional)
            </label>
            <textarea
              id="notes"
              value={bookingData.notes}
              onChange={(e) =>
                setBookingData((prev) => ({ ...prev, notes: e.target.value }))
              }
              rows={3}
              placeholder="Any special requests or information for your caddie..."
              className="w-full p-2 border border-gray-400 rounded"
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              onClick={() => setShowBookingModal(false)}
              className="border border-[#ef4444] text-[#ef4444] rounded p-2  flex-1"
              disabled={isBooking}
            >
              Cancel
            </button>
            <button
              onClick={handleBooking}
              disabled={!bookingData.date || !bookingData.time || isBooking}
              className="text-[#2E7D32] border border-[#2E7D32] rounded p-1.5  flex-1"
            >
              {isBooking ? (
                <>
                  <LoadingSpinner size="sm" />
                  Booking...
                </>
              ) : (
                "Confirm Booking"
              )}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
