import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Colors } from "@/constants/colors";

const { width, height } = Dimensions.get("window");

const FEATURES = [
  {
    icon: "shield-checkmark-outline" as const,
    label: "Secure & Reliable",
    color: Colors.admin.color,
  },
  {
    icon: "people-outline" as const,
    label: "Multi-Role Access",
    color: Colors.babyBlue,
  },
  {
    icon: "analytics-outline" as const,
    label: "Real-Time Insights",
    color: Colors.warmPink,
  },
];

function FloatingShape({
  style,
  delay = 0,
  shape = "circle",
}: {
  style: object;
  delay?: number;
  shape?: "circle" | "star";
}) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(anim, {
          toValue: 1,
          duration: 3500,
          useNativeDriver: true,
        }),
        Animated.timing(anim, {
          toValue: 0,
          duration: 3500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [anim, delay]);

  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -20],
  });
  const opacity = anim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.12, 0.28, 0.12],
  });

  return <Animated.View style={[style, { transform: [{ translateY }], opacity }]} />;
}

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(36)).current;
  const logoScale = useRef(new Animated.Value(0.82)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 48,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        tension: 48,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={styles.container}>
      {/* Soft gradient background */}
      <LinearGradient
        colors={["#F7F8FC", "#EEF1F8", "#E6ECF5"]}
        style={StyleSheet.absoluteFill}
      />

      {/* Decorative floating shapes */}
      <FloatingShape
        style={[styles.shape, { top: height * 0.07, left: -30, width: 130, height: 130, borderRadius: 65, backgroundColor: Colors.babyBlue }]}
        delay={0}
      />
      <FloatingShape
        style={[styles.shape, { top: height * 0.18, right: -20, width: 90, height: 90, borderRadius: 45, backgroundColor: Colors.warmPink }]}
        delay={900}
      />
      <FloatingShape
        style={[styles.shape, { bottom: height * 0.28, left: -15, width: 60, height: 60, borderRadius: 30, backgroundColor: Colors.accent }]}
        delay={1600}
      />
      <FloatingShape
        style={[styles.shape, { top: height * 0.55, right: 10, width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.admin.color }]}
        delay={400}
      />

      <View
        style={[
          styles.content,
          { paddingTop: topInset + 16, paddingBottom: bottomInset + 20 },
        ]}
      >
        {/* Logo section */}
        <Animated.View
          style={[
            styles.heroSection,
            {
              opacity: fadeAnim,
              transform: [{ scale: logoScale }],
            },
          ]}
        >
          <View style={styles.logoCard}>
            <Image
              source={require("@/assets/images/tots-teddies-logo.jpg")}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          <Text style={styles.subtitle}>
            Unified preschool management — connecting your school community in one place.
          </Text>
        </Animated.View>

        {/* Feature pills */}
        <Animated.View style={[styles.featuresRow, { opacity: fadeAnim }]}>
          {FEATURES.map((feature) => (
            <View
              key={feature.label}
              style={[styles.featurePill, { borderColor: feature.color + "30", backgroundColor: feature.color + "0D" }]}
            >
              <Ionicons name={feature.icon} size={16} color={feature.color} />
              <Text style={[styles.featureLabel, { color: feature.color }]}>
                {feature.label}
              </Text>
            </View>
          ))}
        </Animated.View>

        {/* CTA section */}
        <Animated.View
          style={[
            styles.actionsSection,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          {/* Role chips */}
          <View style={styles.rolesRow}>
            <View style={[styles.roleChip, { backgroundColor: Colors.admin.light, borderColor: Colors.admin.color + "30" }]}>
              <Ionicons name="person-circle" size={15} color={Colors.admin.color} />
              <Text style={[styles.roleChipText, { color: Colors.admin.color }]}>Admin</Text>
            </View>
            <View style={[styles.roleChip, { backgroundColor: Colors.babyBlueLight, borderColor: Colors.babyBlue + "30" }]}>
              <Ionicons name="book" size={15} color={Colors.babyBlue} />
              <Text style={[styles.roleChipText, { color: Colors.babyBlue }]}>Teacher</Text>
            </View>
            <View style={[styles.roleChip, { backgroundColor: Colors.warmPinkLight, borderColor: Colors.warmPink + "30" }]}>
              <Ionicons name="heart" size={15} color={Colors.warmPink} />
              <Text style={[styles.roleChipText, { color: Colors.warmPink }]}>Parent</Text>
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => router.push("/(auth)/login")}
          >
            <Text style={styles.primaryButtonText}>Sign In</Text>
            <Ionicons name="arrow-forward" size={20} color={Colors.white} />
          </Pressable>

          <Text style={styles.termsText}>
            By continuing, you agree to our Terms of Service and Privacy Policy
          </Text>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.offWhite,
  },
  shape: {
    position: "absolute",
  },
  content: {
    flex: 1,
    paddingHorizontal: 28,
    justifyContent: "space-between",
  },
  heroSection: {
    alignItems: "center",
    marginTop: 10,
    gap: 20,
  },
  logoCard: {
    width: width * 0.78,
    height: 160,
    backgroundColor: Colors.white,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 8,
    padding: 20,
  },
  logo: {
    width: "100%",
    height: "100%",
  },
  subtitle: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: Colors.gray,
    textAlign: "center",
    lineHeight: 23,
    paddingHorizontal: 4,
  },
  featuresRow: {
    gap: 10,
    alignItems: "center",
  },
  featurePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 50,
    borderWidth: 1,
    width: "100%",
  },
  featureLabel: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  actionsSection: {
    gap: 14,
    marginBottom: 8,
  },
  rolesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  roleChip: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 9,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  roleChipText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 17,
    paddingHorizontal: 32,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 6,
  },
  buttonPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  primaryButtonText: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    color: Colors.white,
    letterSpacing: -0.2,
  },
  termsText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.midGray,
    textAlign: "center",
    lineHeight: 16,
  },
});
