import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";

import { AnalyticsCard } from "@/components/AnalyticsCard";
import { useSession } from "@/components/ctx";
import { HelloWave } from "@/components/HelloWave";
import ParallaxScrollView from "@/components/ParallaxScrollView";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import axios from "axios";

export default function HomeScreen() {
  // Mock data - replace with actual API calls
  const { session } = useSession();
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
            headers: {
              Authorization: `Bearer ${session?.token}`,
            },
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

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: "#A1CEDC", dark: "#1D3D47" }}
      headerImage={
        <Image
          source={require("@/assets/images/partial-react-logo.png")}
          style={styles.reactLogo}
        />
      }
    >
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Dashboard</ThemedText>
        <HelloWave />
      </ThemedView>

      <ThemedText type="subtitle" style={styles.sectionTitle}>
        Booking Analytics
      </ThemedText>

      <View style={styles.analyticsContainer}>
        <AnalyticsCard
          title="Total Bookings"
          value={analytics.totalBookings}
          subtitle="All time"
          lightColor="#e8f5e8"
          darkColor="#1a4d1a"
        />
        <AnalyticsCard
          title="Pending Bookings"
          value={analytics.pendingBookings}
          subtitle="Awaiting confirmation"
          lightColor="#fff3cd"
          darkColor="#4d3d00"
        />
      </View>
      <AnalyticsCard
        title="Completed Rounds"
        value={analytics.completedBookings}
        subtitle="All time"
        lightColor="#e8f5e8"
        darkColor="#1a4d1a"
      />

      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Quick Actions</ThemedText>
        <ThemedText>
          View all bookings in the{" "}
          <ThemedText type="defaultSemiBold">Explore</ThemedText> tab or manage
          your <ThemedText type="defaultSemiBold">Profile</ThemedText> settings.
        </ThemedText>
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionTitle: {
    marginTop: 20,
    marginBottom: 16,
  },
  analyticsContainer: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 24,
  },
  stepContainer: {
    gap: 8,
    marginBottom: 8,
  },
  reactLogo: {
    height: 178,
    width: 290,
    bottom: 0,
    left: 0,
    position: "absolute",
  },
});
