import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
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
    color: Colors.teacher.color,
  },
  {
    icon: "analytics-outline" as const,
    label: "Real-Time Insights",
    color: Colors.parent.color,
  },
];

function FloatingDot({
  style,
  delay = 0,
}: {
  style: object;
  delay?: number;
}) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(anim, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        }),
        Animated.timing(anim, {
          toValue: 0,
          duration: 3000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [anim, delay]);

  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -18],
  });
  const opacity = anim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.2, 0.5, 0.2],
  });

  return (
    <Animated.View
      style={[style, { transform: [{ translateY }], opacity }]}
    />
  );
}

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <LinearGradient
      colors={[Colors.primaryDark, Colors.primary, Colors.primaryLight]}
      locations={[0, 0.55, 1]}
      style={styles.container}
    >
      <FloatingDot
        style={[
          styles.dot,
          { top: height * 0.1, left: width * 0.1, width: 80, height: 80, borderRadius: 40 },
        ]}
        delay={0}
      />
      <FloatingDot
        style={[
          styles.dot,
          { top: height * 0.25, right: width * 0.05, width: 50, height: 50, borderRadius: 25 },
        ]}
        delay={800}
      />
      <FloatingDot
        style={[
          styles.dot,
          { bottom: height * 0.3, left: width * 0.05, width: 35, height: 35, borderRadius: 18 },
        ]}
        delay={1500}
      />
      <FloatingDot
        style={[
          styles.dot,
          { top: height * 0.45, right: width * 0.15, width: 20, height: 20, borderRadius: 10 },
        ]}
        delay={600}
      />

      <View
        style={[
          styles.content,
          { paddingTop: topInset + 20, paddingBottom: bottomInset + 20 },
        ]}
      >
        <Animated.View
          style={[
            styles.heroSection,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
            },
          ]}
        >
          <View style={styles.logoContainer}>
            <View style={styles.logoInner}>
              <Ionicons name="school" size={44} color={Colors.accent} />
            </View>
          </View>

          <Text style={styles.appName}>EduNest</Text>
          <Text style={styles.tagline}>
            Unified Preschool Management
          </Text>
          <Text style={styles.subtitle}>
            One platform connecting administrators, teachers, and parents
            for exceptional early childhood education.
          </Text>
        </Animated.View>

        <Animated.View style={[styles.featuresRow, { opacity: fadeAnim }]}>
          {FEATURES.map((feature) => (
            <View key={feature.label} style={styles.featureItem}>
              <View
                style={[
                  styles.featureIcon,
                  { backgroundColor: feature.color + "22" },
                ]}
              >
                <Ionicons
                  name={feature.icon}
                  size={22}
                  color={feature.color}
                />
              </View>
              <Text style={styles.featureLabel}>{feature.label}</Text>
            </View>
          ))}
        </Animated.View>

        <Animated.View
          style={[
            styles.actionsSection,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => router.push("/(auth)/login")}
          >
            <Text style={styles.primaryButtonText}>Get Started</Text>
            <Ionicons
              name="arrow-forward"
              size={20}
              color={Colors.primary}
            />
          </Pressable>

          <View style={styles.rolesRow}>
            <View style={styles.roleChip}>
              <Ionicons
                name="person-circle"
                size={14}
                color={Colors.admin.color}
              />
              <Text style={[styles.roleChipText, { color: Colors.admin.color }]}>
                Admin
              </Text>
            </View>
            <View style={styles.roleDivider} />
            <View style={styles.roleChip}>
              <Ionicons
                name="book"
                size={14}
                color={Colors.teacher.color}
              />
              <Text
                style={[styles.roleChipText, { color: Colors.teacher.color }]}
              >
                Teacher
              </Text>
            </View>
            <View style={styles.roleDivider} />
            <View style={styles.roleChip}>
              <Ionicons
                name="heart"
                size={14}
                color={Colors.parent.color}
              />
              <Text
                style={[styles.roleChipText, { color: Colors.parent.color }]}
              >
                Parent
              </Text>
            </View>
          </View>

          <Text style={styles.termsText}>
            By continuing, you agree to our Terms of Service and Privacy Policy
          </Text>
        </Animated.View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  dot: {
    position: "absolute",
    backgroundColor: Colors.white,
  },
  content: {
    flex: 1,
    paddingHorizontal: 28,
    justifyContent: "space-between",
  },
  heroSection: {
    alignItems: "center",
    marginTop: 20,
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 30,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.25)",
  },
  logoInner: {
    width: 78,
    height: 78,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  appName: {
    fontSize: 42,
    fontFamily: "Inter_700Bold",
    color: Colors.white,
    letterSpacing: -1.5,
    marginBottom: 6,
  },
  tagline: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    color: Colors.accent,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginBottom: 18,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.7)",
    textAlign: "center",
    lineHeight: 24,
    paddingHorizontal: 10,
  },
  featuresRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    marginTop: 10,
  },
  featureItem: {
    flex: 1,
    alignItems: "center",
    gap: 10,
  },
  featureIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  featureLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    color: "rgba(255,255,255,0.75)",
    textAlign: "center",
    lineHeight: 16,
  },
  actionsSection: {
    gap: 16,
    marginBottom: 8,
  },
  primaryButton: {
    backgroundColor: Colors.accent,
    paddingVertical: 18,
    paddingHorizontal: 32,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
    elevation: 8,
  },
  buttonPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  primaryButtonText: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    color: Colors.primary,
    letterSpacing: -0.3,
  },
  rolesRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingVertical: 4,
  },
  roleChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255,255,255,0.1)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },
  roleChipText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  roleDivider: {
    width: 1,
    height: 12,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  termsText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.4)",
    textAlign: "center",
    lineHeight: 16,
  },
});
