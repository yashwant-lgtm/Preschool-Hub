import { Stack } from "expo-router";
import React from "react";

export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="dashboard" />
      <Stack.Screen name="classes" />
      <Stack.Screen name="staff" />
      <Stack.Screen name="students" />
    </Stack>
  );
}
