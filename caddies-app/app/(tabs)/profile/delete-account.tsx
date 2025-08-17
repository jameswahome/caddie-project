import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSession } from "../../../components/ctx";

export default function DeleteAccountScreen() {
  const router = useRouter();
  const { signOut } = useSession();
  const [confirmationText, setConfirmationText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteAccount = () => {
    if (confirmationText.toLowerCase() !== "delete my account") {
      Alert.alert(
        "Confirmation Required",
        'Please type "DELETE MY ACCOUNT" to confirm account deletion.'
      );
      return;
    }

    Alert.alert(
      "Final Confirmation",
      "Are you absolutely sure you want to delete your account? This action cannot be undone and you will lose all your data, bookings, and history.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete Account",
          style: "destructive",
          onPress: async () => {
            setIsDeleting(true);

            // Simulate API call delay
            setTimeout(() => {
              Alert.alert(
                "Account Deleted",
                "Your account has been successfully deleted. You will now be signed out.",
                [
                  {
                    text: "OK",
                    onPress: () => {
                      signOut();
                      router.replace("/sign-in");
                    },
                  },
                ]
              );
            }, 2000);
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Delete Account</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Warning Section */}
        <View style={styles.warningSection}>
          <Ionicons name="warning" size={48} color="#f44336" />
          <Text style={styles.warningTitle}>Account Deletion</Text>
          <Text style={styles.warningText}>
            This action is permanent and cannot be undone. Please read the
            information below carefully.
          </Text>
        </View>

        {/* What Will Be Deleted */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What will be deleted:</Text>

          <View style={styles.deletionItem}>
            <Ionicons name="person" size={20} color="#f44336" />
            <Text style={styles.deletionText}>
              Your personal profile and account information
            </Text>
          </View>

          <View style={styles.deletionItem}>
            <Ionicons name="calendar" size={20} color="#f44336" />
            <Text style={styles.deletionText}>
              All your booking history and upcoming bookings
            </Text>
          </View>

          <View style={styles.deletionItem}>
            <Ionicons name="star" size={20} color="#f44336" />
            <Text style={styles.deletionText}>Your reviews and ratings</Text>
          </View>

          <View style={styles.deletionItem}>
            <Ionicons name="card" size={20} color="#f44336" />
            <Text style={styles.deletionText}>
              Saved payment methods and billing information
            </Text>
          </View>

          <View style={styles.deletionItem}>
            <Ionicons name="settings" size={20} color="#f44336" />
            <Text style={styles.deletionText}>
              All app preferences and settings
            </Text>
          </View>
        </View>

        {/* Before You Delete */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Before you delete your account:
          </Text>

          <View style={styles.checklistItem}>
            <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
            <Text style={styles.checklistText}>
              Cancel any upcoming bookings
            </Text>
          </View>

          <View style={styles.checklistItem}>
            <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
            <Text style={styles.checklistText}>
              Download any important data you want to keep
            </Text>
          </View>

          <View style={styles.checklistItem}>
            <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
            <Text style={styles.checklistText}>
              Remove any saved payment methods
            </Text>
          </View>

          <View style={styles.checklistItem}>
            <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
            <Text style={styles.checklistText}>
              Consider if you might want to use the app again in the future
            </Text>
          </View>
        </View>

        {/* Alternative Options */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Consider these alternatives:</Text>

          <TouchableOpacity style={styles.alternativeOption}>
            <View style={styles.alternativeContent}>
              <Ionicons name="pause-circle" size={24} color="#2196F3" />
              <View style={styles.alternativeText}>
                <Text style={styles.alternativeTitle}>
                  Temporarily Deactivate
                </Text>
                <Text style={styles.alternativeDescription}>
                  Hide your profile without losing your data
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.alternativeOption}>
            <View style={styles.alternativeContent}>
              <Ionicons name="mail" size={24} color="#2196F3" />
              <View style={styles.alternativeText}>
                <Text style={styles.alternativeTitle}>Contact Support</Text>
                <Text style={styles.alternativeDescription}>
                  Get help with any issues you're experiencing
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>
        </View>

        {/* Confirmation Section */}
        <View style={styles.confirmationSection}>
          <Text style={styles.confirmationTitle}>Confirm Account Deletion</Text>
          <Text style={styles.confirmationDescription}>
            To proceed with deleting your account, please type "DELETE MY
            ACCOUNT" in the field below:
          </Text>

          <TextInput
            style={styles.confirmationInput}
            value={confirmationText}
            onChangeText={setConfirmationText}
            placeholder="Type: DELETE MY ACCOUNT"
            autoCapitalize="characters"
            autoCorrect={false}
          />

          <TouchableOpacity
            style={[
              styles.deleteButton,
              confirmationText.toLowerCase() !== "delete my account" &&
                styles.deleteButtonDisabled,
              isDeleting && styles.deleteButtonDisabled,
            ]}
            onPress={handleDeleteAccount}
            disabled={
              confirmationText.toLowerCase() !== "delete my account" ||
              isDeleting
            }
          >
            {isDeleting ? (
              <Text style={styles.deleteButtonText}>Deleting Account...</Text>
            ) : (
              <Text style={styles.deleteButtonText}>Delete My Account</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => router.back()}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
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
  content: {
    flex: 1,
    padding: 20,
  },
  warningSection: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 30,
    marginBottom: 20,
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 2,
    borderColor: "#ffebee",
  },
  warningTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#f44336",
    marginTop: 16,
    marginBottom: 8,
  },
  warningText: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    lineHeight: 20,
  },
  section: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 16,
  },
  deletionItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  deletionText: {
    fontSize: 14,
    color: "#666",
    marginLeft: 12,
    flex: 1,
    lineHeight: 18,
  },
  checklistItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  checklistText: {
    fontSize: 14,
    color: "#666",
    marginLeft: 12,
    flex: 1,
    lineHeight: 18,
  },
  alternativeOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  alternativeContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  alternativeText: {
    marginLeft: 16,
    flex: 1,
  },
  alternativeTitle: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
    marginBottom: 2,
  },
  alternativeDescription: {
    fontSize: 14,
    color: "#666",
  },
  confirmationSection: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 40,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 2,
    borderColor: "#ffebee",
  },
  confirmationTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  confirmationDescription: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
    marginBottom: 20,
  },
  confirmationInput: {
    borderWidth: 2,
    borderColor: "#f44336",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: "#333",
    backgroundColor: "#ffffff",
    marginBottom: 20,
  },
  deleteButton: {
    backgroundColor: "#f44336",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginBottom: 12,
  },
  deleteButtonDisabled: {
    backgroundColor: "#cccccc",
  },
  deleteButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  cancelButton: {
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  cancelButtonText: {
    color: "#666",
    fontSize: 16,
    fontWeight: "600",
  },
});
