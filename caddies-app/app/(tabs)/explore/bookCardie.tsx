import IconText from "@/components/caddies/iconText";
import { useSession } from "@/components/ctx";
import { CaddieInterface } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Dimensions,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");

const timeSlots = [
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
];

export default function BookCardie() {
  const router = useRouter();
  const { session } = useSession();
  const params = useLocalSearchParams();
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [caddy, setCaddy] = useState<CaddieInterface | null>(null);

  // Get caddy data from navigation params or use sample data as fallback
  const caddyId = params.caddyId;

  useEffect(() => {
    const fetchCaddy = async () => {
      try {
        const response = await axios.get(
          `http://localhost:4000/caddies/${caddyId}`,
          {
            headers: {
              Authorization: `Bearer ${session?.token}`,
            },
          }
        );
        setCaddy(response.data.data);
      } catch (error) {
        console.error("Error fetching caddy:", error);
      }
    };
    fetchCaddy();
  }, [caddyId]);

  const age = caddy?.userId.yearOfBirth
    ? new Date().getFullYear() - caddy?.userId.yearOfBirth
    : 0;

  const generateDates = () => {
    const dates = [];
    const today = new Date();
    for (let i = 0; i < 14; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push(date);
    }
    return dates;
  };

  const formatDate = (date: Date) => {
    const options: Intl.DateTimeFormatOptions = {
      weekday: "short",
      month: "short",
      day: "numeric",
    };
    return date.toLocaleDateString("en-US", options);
  };

  const handleBooking = async () => {
    if (!selectedDate || !selectedTime) {
      Alert.alert(
        "Incomplete Selection",
        "Please select both date and time for your booking."
      );
      return;
    }
    if (!caddy) {
      Alert.alert("Error", "Something went wrong");
      return;
    }

    try {
      const dateOnly = selectedDate.toISOString().split("T")[0];
      const bookingPayload = {
        caddieId: caddy._id,
        date: dateOnly,
        time: selectedTime,
        notes: "",
      };

      await axios.post("http://localhost:4000/bookings", bookingPayload, {
        headers: {
          Authorization: `Bearer ${session?.token}`,
        },
      });

      Alert.alert(
        "Booking Confirmation",
        `Book ${caddy?.userId.name} for ${formatDate(
          selectedDate
        )} at ${selectedTime}?\n\nTotal: $${caddy?.price}`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Confirm Booking",
            onPress: () => {
              Alert.alert(
                "Success!",
                "Your booking has been confirmed. You will receive a confirmation email shortly."
              );
              router.back();
            },
          },
        ]
      );
    } catch (error) {
      console.error("Error booking caddy:", error);
      Alert.alert("Error", "Failed to book caddy");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Book Caddie</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Caddie Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileHeader}>
            <Image
              source={{
                uri: caddy?.userId.profileImage,
              }}
              style={styles.profileImage}
            />
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{caddy?.userId.name}</Text>
              <View style={styles.ratingContainer}>
                <Ionicons name="star" size={16} color="#FFD700" />
                <Text style={styles.rating}>{caddy?.rating}</Text>
                <Text style={styles.reviews}>
                  ({caddy?.reviewCount} reviews)
                </Text>
              </View>
              <View style={styles.profileDetails}>
                <IconText iconName="person" text={caddy?.userId.gender || ""} />
                <IconText iconName="calendar" text={`${age} years`} />
                <IconText iconName="dollarsign" text={`KES ${caddy?.price}`} />
              </View>
            </View>
          </View>

          <Text style={styles.description}>{caddy?.bio || ""}</Text>

          {/* Skills */}
          <View style={styles.skillsContainer}>
            <Text style={styles.skillsTitle}>Skills & Expertise</Text>
            <View style={styles.skillsGrid}>
              {caddy?.characterIds.map((skill, index) => (
                <View key={index} style={styles.skillChip}>
                  <Text style={styles.skillText}>{skill.name}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Date Selection */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Select Date</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.dateScroll}
          >
            {generateDates().map((date, index) => {
              const isSelected =
                selectedDate?.toDateString() === date.toDateString();
              const isToday = date.toDateString() === new Date().toDateString();

              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.dateCard,
                    isSelected && styles.selectedDateCard,
                    isToday && styles.todayDateCard,
                  ]}
                  onPress={() => setSelectedDate(date)}
                >
                  <Text
                    style={[
                      styles.dateText,
                      isSelected && styles.selectedDateText,
                      isToday && styles.todayDateText,
                    ]}
                  >
                    {formatDate(date)}
                  </Text>
                  {isToday && <Text style={styles.todayLabel}>Today</Text>}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Time Selection */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Select Time</Text>
          <View style={styles.timeGrid}>
            {timeSlots.map((time, index) => {
              const isSelected = selectedTime === time;
              const isPast =
                selectedDate?.toDateString() === new Date().toDateString() &&
                new Date().getHours() > parseInt(time.split(":")[0]);

              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.timeSlot,
                    isSelected && styles.selectedTimeSlot,
                    isPast && styles.pastTimeSlot,
                  ]}
                  onPress={() => !isPast && setSelectedTime(time)}
                  disabled={isPast}
                >
                  <Text
                    style={[
                      styles.timeText,
                      isSelected && styles.selectedTimeText,
                      isPast && styles.pastTimeText,
                    ]}
                  >
                    {time}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Booking Summary */}
        {selectedDate && selectedTime && (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Booking Summary</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Caddie:</Text>
              <Text style={styles.summaryValue}>{caddy?.userId.name}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Date:</Text>
              <Text style={styles.summaryValue}>
                {formatDate(selectedDate)}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Time:</Text>
              <Text style={styles.summaryValue}>{selectedTime}</Text>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total:</Text>
              <Text style={styles.totalValue}>${caddy?.price}</Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Book Button */}
      <View style={styles.bookingFooter}>
        <TouchableOpacity
          style={[
            styles.bookButton,
            (!selectedDate || !selectedTime) && styles.bookButtonDisabled,
          ]}
          onPress={handleBooking}
          disabled={!selectedDate || !selectedTime}
        >
          <Text style={styles.bookButtonText}>
            {!selectedDate || !selectedTime
              ? "Select Date & Time"
              : `Book for $${caddy?.price}`}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "ios" ? 10 : 20,
    paddingBottom: 15,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  placeholder: {
    width: 40,
  },
  profileCard: {
    backgroundColor: "#ffffff",
    margin: 20,
    padding: 20,
    borderRadius: 16,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  profileHeader: {
    flexDirection: "row",
    marginBottom: 16,
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
    justifyContent: "center",
  },
  profileName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: "row",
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
  profileDetails: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: "#555",
    marginBottom: 20,
  },
  skillsContainer: {
    marginTop: 8,
  },
  skillsTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 12,
  },
  skillsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  skillChip: {
    backgroundColor: "#e3f2fd",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#2196f3",
  },
  skillText: {
    fontSize: 12,
    color: "#1976d2",
    fontWeight: "500",
  },
  sectionCard: {
    backgroundColor: "#ffffff",
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 20,
    borderRadius: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 16,
  },
  dateScroll: {
    marginHorizontal: -8,
  },
  dateCard: {
    backgroundColor: "#f8f9fa",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    marginHorizontal: 4,
    minWidth: 100,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },
  selectedDateCard: {
    backgroundColor: "#e3f2fd",
    borderColor: "#2196f3",
  },
  todayDateCard: {
    borderColor: "#ff9800",
  },
  dateText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#666",
    textAlign: "center",
  },
  selectedDateText: {
    color: "#1976d2",
    fontWeight: "600",
  },
  todayDateText: {
    color: "#f57c00",
  },
  todayLabel: {
    fontSize: 10,
    color: "#ff9800",
    fontWeight: "600",
    marginTop: 2,
  },
  timeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  timeSlot: {
    backgroundColor: "#f8f9fa",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: (width - 88) / 4,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },
  selectedTimeSlot: {
    backgroundColor: "#e3f2fd",
    borderColor: "#2196f3",
  },
  pastTimeSlot: {
    backgroundColor: "#f5f5f5",
    opacity: 0.5,
  },
  timeText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#666",
  },
  selectedTimeText: {
    color: "#1976d2",
    fontWeight: "600",
  },
  pastTimeText: {
    color: "#999",
  },
  summaryCard: {
    backgroundColor: "#ffffff",
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderRadius: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    borderWidth: 2,
    borderColor: "#4CAF50",
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 16,
    color: "#666",
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
    paddingTop: 12,
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  totalValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#4CAF50",
  },
  bookingFooter: {
    padding: 20,
    backgroundColor: "#ffffff",
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
  },
  bookButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  bookButtonDisabled: {
    backgroundColor: "#cccccc",
  },
  bookButtonText: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "600",
  },
});
