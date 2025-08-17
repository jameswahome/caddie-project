import { CaddieInterface } from "@/types";
import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";
import IconText from "./iconText";

export default function CaddyCard({ item }: { item: CaddieInterface }) {
  const age = new Date().getFullYear() - item.userId.yearOfBirth;
  const profileImage = item.userId.profileImage;

  return (
    <View style={styles.cardContainer}>
      <Image
        source={{
          uri: profileImage,
        }}
        style={styles.avatar}
      />
      <View
        style={{
          flexDirection: "column",
          gap: 18,
        }}
      >
        <Text style={styles.title}>{item.userId.name}</Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 10,
          }}
        >
          <IconText iconName="person" text={item.userId.gender} />
          <IconText iconName="calendar" text={age.toString()} />
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 16,
          }}
        >
          <IconText iconName="dollarsign" text={item.price.toString()} />
          <IconText iconName="star" text={item.rating.toString()} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff",
    borderRadius: 20,
    margin: 10,
  },
  container: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  avatar: {
    height: 100,
    width: 100,
    borderRadius: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
  },
});
