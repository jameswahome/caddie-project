import IconText from "@/components/caddies/iconText";
import { useSession } from "@/components/ctx";
import { ThemedText } from "@/components/ThemedText";
import { Booking } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { Image } from "expo-image";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Dimensions,
  FlatList,
  Linking,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");
const bookingUrl = "http://localhost:4000/bookings";

export default function BookingsScreen() {
  const { session } = useSession();
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showRatingInterface, setShowRatingInterface] = useState(false);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [bookings, setBookings] = useState<Booking[]>([]);

  const fetchBookings = async () => {
    try {
      const response = await axios.get(bookingUrl, {
        headers: {
          Authorization: `Bearer ${session?.token}`,
        },
      });
      setBookings(response.data.data);
    } catch (error) {}
  };
  useEffect(() => {
    fetchBookings();
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const handleBookingAction = async (bookingId: string) => {
    try {
      await axios.put(
        `${bookingUrl}/acceptOrReject/${bookingId}`,
        {
          status: "cancelled",
        },
        {
          headers: {
            Authorization: `Bearer ${session?.token}`,
          },
        }
      );
      Alert.alert("Success", "Booking cancelled successfully");

      fetchBookings();
      setShowDetailsModal(false);
      setSelectedBooking(null);
    } catch (error) {
      Alert.alert("Error", "Failed to update booking");
    }
  };

  const handleContactCaddy = (booking: Booking) => {
    const caddyName = booking.caddieId.userId.name;
    const caddyEmail = booking.caddieId.userId.email;
    const bookingDate = formatDate(booking.date);
    const bookingTime = formatTime(booking.time);

    const subject = `Booking Inquiry - ${bookingDate}`;
    const body = `Hi ${caddyName},\n\nI have a booking with you on ${bookingDate} at ${bookingTime}. I wanted to reach out regarding this booking.\n\nBest regards`;

    const emailUrl = `mailto:${caddyEmail}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    Linking.openURL(emailUrl).catch((error) => {
      Alert.alert("Error", "Unable to open email client");
    });
  };

  const handleRateCaddy = () => {
    setRating(0);
    setReview("");
    setShowRatingInterface(true);
  };

  const submitRating = async () => {
    if (rating === 0) {
      Alert.alert("Error", "Please select a rating");
      return;
    }

    try {
      await axios.put(
        `${bookingUrl}/rate/${selectedBooking?._id}`,
        {
          rating,
          comment: review.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${session?.token}`,
          },
        }
      );

      Alert.alert("Success", "Thank you for your rating!");
      setShowRatingInterface(false);
      setRating(0);
      setReview("");
      fetchBookings();
    } catch (error) {
      Alert.alert("Error", "Failed to submit rating");
    }
  };

  const handleViewDetails = (booking: Booking) => {
    setSelectedBooking(booking);
    setShowDetailsModal(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "upcoming":
        return "#4CAF50";
      case "completed":
        return "#2196F3";
      case "cancelled":
        return "#f44336";
      default:
        return "#666";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "upcoming":
        return "time-outline";
      case "completed":
        return "checkmark-circle-outline";
      case "cancelled":
        return "close-circle-outline";
      default:
        return "help-circle-outline";
    }
  };

  const renderBookingCard = (booking: Booking) => (
    <TouchableOpacity
      key={booking._id}
      style={styles.bookingCard}
      onPress={() => handleViewDetails(booking)}
    >
      <View style={styles.bookingHeader}>
        <Image
          source={booking.caddieId.userId.profileImage}
          style={styles.caddyImage}
        />
        <View style={styles.bookingInfo}>
          <Text style={styles.caddyName}>{booking.caddieId.userId.name}</Text>
          <View style={styles.dateTimeContainer}>
            <Text style={styles.dateText}>{formatDate(booking.date)}</Text>
            <Text style={styles.timeText}>{formatTime(booking.time)}</Text>
          </View>
          <View style={styles.statusContainer}>
            <Ionicons
              name={getStatusIcon(booking.status) as any}
              size={16}
              color={getStatusColor(booking.status)}
            />
            <Text
              style={[
                styles.statusText,
                { color: getStatusColor(booking.status) },
              ]}
            >
              {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
            </Text>
          </View>
        </View>
        <View style={styles.bookingActions}>
          <Text style={styles.amountText}>KES{booking.caddieId.price}</Text>
          <Ionicons name="chevron-forward" size={20} color="#666" />
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Bookings</Text>
      </View>

      {/* Bookings List */}
      <FlatList
        data={bookings}
        renderItem={({ item }) => renderBookingCard(item)}
        keyExtractor={(item) => item._id}
        ListEmptyComponent={() => (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              height: "100%",
              marginTop: 250,
            }}
          >
            <ThemedText style={styles.emptyText}>No Bookings Found</ThemedText>
          </View>
        )}
        contentContainerStyle={styles.listContent}
        onRefresh={fetchBookings}
        refreshing={false}
      />
      {/* Booking Details Modal */}
      <Modal
        visible={showDetailsModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowDetailsModal(false)}
      >
        {selectedBooking && (
          <SafeAreaView style={styles.modalContainer}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <TouchableOpacity
                onPress={() => setShowDetailsModal(false)}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Booking Details</Text>
              <View style={styles.placeholder} />
            </View>

            <ScrollView style={styles.modalContent}>
              {/* Caddy Information */}
              <View style={styles.detailCard}>
                <Text style={styles.detailSectionTitle}>
                  Caddie Information
                </Text>
                <View style={styles.caddyDetailHeader}>
                  <Image
                    source={{
                      uri: selectedBooking.caddieId.userId.profileImage,
                    }}
                    style={styles.detailCaddyImage}
                  />
                  <View style={styles.caddyDetailInfo}>
                    <Text style={styles.detailCaddyName}>
                      {selectedBooking.caddieId.userId.name}
                    </Text>
                    <View style={styles.ratingContainer}>
                      <Ionicons name="star" size={16} color="#FFD700" />
                      <Text style={styles.rating}>
                        {selectedBooking.caddieId.rating}
                      </Text>
                      <Text style={styles.reviews}>
                        ({selectedBooking.caddieId.reviewCount} reviews)
                      </Text>
                    </View>
                    <View style={styles.caddyDetails}>
                      <IconText
                        iconName="person"
                        text={selectedBooking.caddieId.userId.gender}
                      />
                      <IconText
                        iconName="dollarsign"
                        text={`$${selectedBooking.caddieId.price}`}
                      />
                    </View>
                  </View>
                </View>
              </View>

              {/* Booking Information */}
              <View style={styles.detailCard}>
                <Text style={styles.detailSectionTitle}>
                  Booking Information
                </Text>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Date:</Text>
                  <Text style={styles.detailValue}>
                    {formatDate(selectedBooking.date)}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Time:</Text>
                  <Text style={styles.detailValue}>
                    {formatTime(selectedBooking.time)}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Status:</Text>
                  <View style={styles.statusContainer}>
                    <Ionicons
                      name={getStatusIcon(selectedBooking.status) as any}
                      size={16}
                      color={getStatusColor(selectedBooking.status)}
                    />
                    <Text
                      style={[
                        styles.detailValue,
                        { color: getStatusColor(selectedBooking.status) },
                      ]}
                    >
                      {selectedBooking.status.charAt(0).toUpperCase() +
                        selectedBooking.status.slice(1)}
                    </Text>
                  </View>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Total Amount:</Text>
                  <Text style={styles.detailValueAmount}>
                    ${selectedBooking.caddieId.price}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Booked On:</Text>
                  <Text style={styles.detailValue}>
                    {formatDate(selectedBooking.date)}
                  </Text>
                </View>
              </View>

              {/* Notes */}
              {selectedBooking.notes && (
                <View style={styles.detailCard}>
                  <Text style={styles.detailSectionTitle}>Notes</Text>
                  <Text style={styles.notesText}>{selectedBooking.notes}</Text>
                </View>
              )}

              {/* Action Buttons */}
              {selectedBooking.status === "accepted" && (
                <TouchableOpacity
                  style={styles.contactButton}
                  onPress={() => handleContactCaddy(selectedBooking)}
                >
                  <Text style={styles.contactButtonText}>Contact Caddy</Text>
                </TouchableOpacity>
              )}

              {(selectedBooking.status === "pending" ||
                selectedBooking.status === "accepted") && (
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => handleBookingAction(selectedBooking._id)}
                >
                  <Text style={styles.cancelButtonText}>Cancel Booking</Text>
                </TouchableOpacity>
              )}
              {/* if booking status is accepted give an option to contact. if the booking is completed give an option to rate the caddy */}

              {selectedBooking.status === "completed" && (
                <>
                  {/* showRatingInterface is not true and selectedBooking.reviewId does not exist */}
                  {!showRatingInterface && !selectedBooking?.reviewId ? (
                    <TouchableOpacity
                      style={styles.rateButton}
                      onPress={handleRateCaddy}
                    >
                      <Text style={styles.rateButtonText}>Rate Caddy</Text>
                    </TouchableOpacity>
                  ) : selectedBooking?.reviewId ? (
                    <View style={styles.ratingContainer}>
                      {/* Star Rating */}
                      <View style={styles.ratingSection}>
                        <Text style={styles.ratingLabel}>Your Rating</Text>
                        <View style={styles.starsContainer}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <TouchableOpacity
                              key={star}
                              style={styles.starButton}
                              disabled={true}
                            >
                              <Ionicons
                                name={
                                  star <=
                                  (selectedBooking.reviewId?.rating || 0)
                                    ? "star"
                                    : "star-outline"
                                }
                                size={32}
                                color={
                                  star <=
                                  (selectedBooking.reviewId?.rating || 0)
                                    ? "#FFD700"
                                    : "#DDD"
                                }
                              />
                            </TouchableOpacity>
                          ))}
                        </View>
                        {(selectedBooking.reviewId?.rating || 0) > 0 && (
                          <Text style={styles.ratingText}>
                            {selectedBooking.reviewId?.rating === 1 && "Poor"}
                            {selectedBooking.reviewId?.rating === 2 && "Fair"}
                            {selectedBooking.reviewId?.rating === 3 && "Good"}
                            {selectedBooking.reviewId?.rating === 4 &&
                              "Very Good"}
                            {selectedBooking.reviewId?.rating === 5 &&
                              "Excellent"}
                          </Text>
                        )}
                      </View>

                      {/* Review Text Input */}
                      <View style={styles.reviewSection}>
                        <Text style={styles.reviewLabel}>
                          Write a Review (Optional)
                        </Text>
                        <TextInput
                          style={styles.reviewInput}
                          multiline
                          numberOfLines={4}
                          placeholder="Share your experience with other golfers..."
                          value={selectedBooking?.reviewId?.comment}
                          editable={false}
                          maxLength={500}
                        />
                        <Text style={styles.characterCount}>
                          {selectedBooking?.reviewId?.comment?.length}/500
                        </Text>
                      </View>
                    </View>
                  ) : (
                    <View style={styles.ratingContainer}>
                      {/* Star Rating */}
                      <View style={styles.ratingSection}>
                        <Text style={styles.ratingLabel}>
                          How was your experience?
                        </Text>
                        <View style={styles.starsContainer}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <TouchableOpacity
                              key={star}
                              onPress={() => setRating(star)}
                              style={styles.starButton}
                            >
                              <Ionicons
                                name={star <= rating ? "star" : "star-outline"}
                                size={32}
                                color={star <= rating ? "#FFD700" : "#DDD"}
                              />
                            </TouchableOpacity>
                          ))}
                        </View>
                        {rating > 0 && (
                          <Text style={styles.ratingText}>
                            {rating === 1 && "Poor"}
                            {rating === 2 && "Fair"}
                            {rating === 3 && "Good"}
                            {rating === 4 && "Very Good"}
                            {rating === 5 && "Excellent"}
                          </Text>
                        )}
                      </View>

                      {/* Review Text Input */}
                      <View style={styles.reviewSection}>
                        <Text style={styles.reviewLabel}>
                          Write a Review (Optional)
                        </Text>
                        <TextInput
                          style={styles.reviewInput}
                          multiline
                          numberOfLines={4}
                          placeholder="Share your experience with other golfers..."
                          value={review}
                          onChangeText={setReview}
                          maxLength={500}
                        />
                        <Text style={styles.characterCount}>
                          {review.length}/500
                        </Text>
                      </View>

                      {/* Submit Button */}
                      <TouchableOpacity
                        style={[
                          styles.submitRatingButton,
                          rating === 0 && styles.disabledButton,
                        ]}
                        onPress={submitRating}
                        disabled={rating === 0}
                      >
                        <Text style={styles.submitRatingButtonText}>
                          Submit Rating
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </>
              )}
            </ScrollView>
          </SafeAreaView>
        )}
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "ios" ? 10 : 20,
    paddingBottom: 15,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    textAlign: "center",
  },
  listContent: {
    paddingBottom: 50,
    paddingHorizontal: 16,
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#ffffff",
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 12,
    padding: 4,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: "#4CAF50",
  },
  tabText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#666",
  },
  activeTabText: {
    color: "#ffffff",
    fontWeight: "600",
  },
  bookingsList: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  bookingCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  bookingHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  caddyImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 12,
  },
  bookingInfo: {
    flex: 1,
    gap: 6,
  },
  caddyName: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  dateTimeContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  dateText: {
    fontSize: 14,
    color: "#666",
    marginRight: 12,
  },
  timeText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "500",
    marginLeft: 4,
    textTransform: "capitalize",
  },
  bookingActions: {
    alignItems: "flex-end",
    gap: 6,
  },
  amountText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#4CAF50",
    marginBottom: 4,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#666",
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: "#999",
    textAlign: "center",
    paddingHorizontal: 40,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  closeButton: {
    padding: 4,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  placeholder: {
    width: 32,
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  detailCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  detailSectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 16,
  },
  caddyDetailHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  detailCaddyImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginRight: 16,
  },
  caddyDetailInfo: {
    flex: 1,
  },
  detailCaddyName: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: "column",
    alignItems: "center",
    marginBottom: 12,
  },
  rating: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginLeft: 4,
  },
  reviews: {
    fontSize: 14,
    color: "#666",
    marginLeft: 8,
  },
  caddyDetails: {
    flexDirection: "row",
    gap: 12,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 16,
    color: "#666",
  },
  detailValue: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
  },
  detailValueAmount: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#4CAF50",
  },
  notesText: {
    fontSize: 16,
    lineHeight: 24,
    color: "#555",
  },
  contactButton: {
    backgroundColor: "#4CAF50",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
    marginBottom: 12,
  },
  contactButtonText: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "600",
  },
  cancelButton: {
    backgroundColor: "#f44336",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
    marginBottom: 20,
  },
  cancelButtonText: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "600",
  },
  rateButton: {
    backgroundColor: "#4CAF50",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
    marginBottom: 20,
  },
  rateButtonText: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "600",
  },
  ratingSection: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    alignItems: "center",
  },
  ratingLabel: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 20,
  },
  starsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 16,
  },
  starButton: {
    marginHorizontal: 8,
    padding: 4,
  },
  ratingText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#4CAF50",
  },
  reviewSection: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    width: "100%",
  },
  reviewLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 12,
  },
  reviewInput: {
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    textAlignVertical: "top",
    minHeight: 120,
    backgroundColor: "#f9f9f9",
  },
  characterCount: {
    fontSize: 12,
    color: "#999",
    textAlign: "right",
    marginTop: 8,
  },
  submitRatingButton: {
    backgroundColor: "#4CAF50",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  submitRatingButtonText: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "600",
  },
  disabledButton: {
    backgroundColor: "#ccc",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
});
