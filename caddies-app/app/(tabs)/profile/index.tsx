import { IconSymbol } from "@/components/ui/IconSymbol";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Image } from "expo-image";
import { router } from "expo-router";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSession } from "../../../components/ctx";

export default function ProfileScreen() {
  const colorScheme = useColorScheme();
  const { signOut } = useSession();

  return (
    <SafeAreaView
      style={{
        flex: 1,
      }}
    >
      <ScrollView showsVerticalScrollIndicator={false}>
        <View
          style={{
            marginTop: 10,
            padding: 20,
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <View
            style={{
              marginTop: 10,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Image
              source={require("../../../assets/images/avatar.jpg")}
              style={styles.avatar}
            />
          </View>
          <View style={{ marginTop: 10, gap: 5 }}>
            <Pressable
              style={styles.button}
              onPress={() => router.push("/(tabs)/profile/account")}
            >
              <IconSymbol size={28} name="person" color={"#4CAF50"} />
              <Text>Account</Text>
            </Pressable>
            <Pressable
              style={styles.button}
              onPress={() => router.push("/(tabs)/profile/security")}
            >
              <IconSymbol size={28} name="gear" color={"#4CAF50"} />
              <Text>Security</Text>
            </Pressable>
            <Pressable
              style={styles.button}
              onPress={() => router.push("/(tabs)/profile/about")}
            >
              <IconSymbol size={28} name="info" color={"#4CAF50"} />
              <Text>About</Text>
            </Pressable>
            <Pressable
              style={styles.button}
              onPress={() => router.push("/(tabs)/profile/delete-account")}
            >
              <IconSymbol size={28} name="trash" color={"#4CAF50"} />
              <Text>Delete Account</Text>
            </Pressable>
            <Pressable
              style={styles.button}
              onPress={() => {
                signOut();
              }}
            >
              <IconSymbol size={28} name="arrow.left" color={"#4CAF50"} />
              <Text>Logout</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  stepContainer: {
    gap: 8,
    marginBottom: 8,
  },
  avatar: {
    height: 100,
    width: 100,
    borderRadius: 50,
  },
  button: {
    marginTop: 10,
    padding: 20,
    backgroundColor: "#fff",
    borderRadius: 20,
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
  },
});
