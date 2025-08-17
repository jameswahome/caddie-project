import { Stack } from 'expo-router';
import React from 'react';

export default function ExploreLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          title: "Explore Caddies",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="bookCardie"
        options={{
          title: "Book Caddie",
          headerShown: false,
          presentation: 'modal',
        }}
      />
    </Stack>
  );
}
