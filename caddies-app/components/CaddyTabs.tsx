import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import React from "react";
import { StyleSheet, TouchableOpacity } from "react-native";

export type TabType = "available" | "past";

type CaddyTabsProps = {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
};

export function CaddyTabs({ activeTab, onTabChange }: CaddyTabsProps) {
  return (
    <ThemedView style={styles.container}>
      <TouchableOpacity
        style={[styles.tab, activeTab === "available" && styles.activeTab]}
        onPress={() => onTabChange("available")}
      >
        <ThemedText
          style={[
            styles.tabText,
            activeTab === "available" && styles.activeTabText,
          ]}
        >
          Available Caddies
        </ThemedText>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.tab, activeTab === "past" && styles.activeTab]}
        onPress={() => onTabChange("past")}
      >
        <ThemedText
          style={[styles.tabText, activeTab === "past" && styles.activeTabText]}
        >
          Past Caddies
        </ThemedText>
      </TouchableOpacity>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    padding: 4,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: "center",
  },
  activeTab: {
    backgroundColor: "#4CAF50",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  tabText: {
    fontSize: 16,
    fontWeight: "500",
  },
  activeTabText: {
    color: "white",
    fontWeight: "600",
  },
});
