import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Colors } from "@/constants/colors";
import { UserRole, useAuth } from "@/context/AuthContext";

type RoleConfig = {
  id: UserRole;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  description: string;
  color: string;
  light: string;
};

const ROLES: RoleConfig[] = [
  {
    id: "admin",
    label: "Administrator",
    icon: "shield-checkmark",
    description: "Full system access & management",
    color: Colors.admin.color,
    light: Colors.admin.light,
  },
  {
    id: "teacher",
    label: "Teacher",
    icon: "book",
    description: "Class management & student updates",
    color: Colors.teacher.color,
    light: Colors.teacher.light,
  },
  {
    id: "parent",
    label: "Parent",
    icon: "heart",
    description: "Monitor your child's progress",
    color: Colors.parent.color,
    light: Colors.parent.light,
  },
];

function RoleCard({
  role,
  selected,
  onPress,
}: {
  role: RoleConfig;
  selected: boolean;
  onPress: () => void;
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      useNativeDriver: true,
      tension: 200,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 200,
    }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Animated.View
        style={[
          styles.roleCard,
          selected && {
            borderColor: role.color,
            backgroundColor: role.light,
          },
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
        <View
          style={[
            styles.roleIconBg,
            {
              backgroundColor: selected ? role.color : Colors.lightGray,
            },
          ]}
        >
          <Ionicons
            name={role.icon}
            size={22}
            color={selected ? Colors.white : Colors.gray}
          />
        </View>
        <View style={styles.roleText}>
          <Text
            style={[
              styles.roleLabel,
              selected && { color: role.color },
            ]}
          >
            {role.label}
          </Text>
          <Text style={styles.roleDescription}>{role.description}</Text>
        </View>
        <View
          style={[
            styles.roleRadio,
            selected && {
              borderColor: role.color,
              backgroundColor: role.color,
            },
          ]}
        >
          {selected && (
            <Ionicons name="checkmark" size={12} color={Colors.white} />
          )}
        </View>
      </Animated.View>
    </Pressable>
  );
}

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { login } = useAuth();

  const [selectedRole, setSelectedRole] = useState<UserRole>("parent");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [error, setError] = useState("");

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const handleRoleSelect = (role: UserRole) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSelectedRole(role);
    setError("");
  };

  const handleLogin = async () => {
    if (!email.trim()) {
      setError("Please enter your email address");
      return;
    }
    if (!password.trim()) {
      setError("Please enter your password");
      return;
    }

    setError("");
    setIsLoading(true);
    try {
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
      await login(email.trim(), password, selectedRole);
      router.replace("/(app)/dashboard");
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const selectedRoleConfig = ROLES.find((r) => r.id === selectedRole)!;

  return (
    <View style={styles.screen}>
      <LinearGradient
        colors={[Colors.primaryDark, Colors.primary]}
        style={[styles.header, { paddingTop: topInset + 12 }]}
      >
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={Colors.white} />
        </Pressable>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Welcome back</Text>
          <Text style={styles.headerSubtitle}>Sign in to your account</Text>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.body}
        contentContainerStyle={[
          styles.bodyContent,
          { paddingBottom: bottomInset + 32 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>I am a</Text>
          <View style={styles.rolesGrid}>
            {ROLES.map((role) => (
              <RoleCard
                key={role.id}
                role={role}
                selected={selectedRole === role.id}
                onPress={() => handleRoleSelect(role.id)}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account details</Text>

          <View
            style={[
              styles.inputWrapper,
              emailFocused && {
                borderColor: selectedRoleConfig.color,
                shadowColor: selectedRoleConfig.color,
                shadowOpacity: 0.15,
              },
            ]}
          >
            <Ionicons
              name="mail-outline"
              size={20}
              color={emailFocused ? selectedRoleConfig.color : Colors.gray}
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              placeholder="Email address"
              placeholderTextColor={Colors.midGray}
              value={email}
              onChangeText={(t) => {
                setEmail(t);
                setError("");
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              onFocus={() => setEmailFocused(true)}
              onBlur={() => setEmailFocused(false)}
            />
          </View>

          <View
            style={[
              styles.inputWrapper,
              passwordFocused && {
                borderColor: selectedRoleConfig.color,
                shadowColor: selectedRoleConfig.color,
                shadowOpacity: 0.15,
              },
            ]}
          >
            <Ionicons
              name="lock-closed-outline"
              size={20}
              color={passwordFocused ? selectedRoleConfig.color : Colors.gray}
              style={styles.inputIcon}
            />
            <TextInput
              style={[styles.input, styles.passwordInput]}
              placeholder="Password"
              placeholderTextColor={Colors.midGray}
              value={password}
              onChangeText={(t) => {
                setPassword(t);
                setError("");
              }}
              secureTextEntry={!showPassword}
              onFocus={() => setPasswordFocused(true)}
              onBlur={() => setPasswordFocused(false)}
            />
            <Pressable
              onPress={() => setShowPassword(!showPassword)}
              style={styles.eyeBtn}
            >
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={20}
                color={Colors.gray}
              />
            </Pressable>
          </View>

          {error !== "" && (
            <View style={styles.errorContainer}>
              <Ionicons
                name="alert-circle-outline"
                size={16}
                color={Colors.error}
              />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <Pressable style={styles.forgotBtn}>
            <Text
              style={[styles.forgotText, { color: selectedRoleConfig.color }]}
            >
              Forgot password?
            </Text>
          </Pressable>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.loginButton,
            { backgroundColor: selectedRoleConfig.color },
            pressed && styles.loginButtonPressed,
          ]}
          onPress={handleLogin}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color={Colors.white} />
          ) : (
            <>
              <Ionicons
                name={selectedRoleConfig.icon}
                size={20}
                color={Colors.white}
              />
              <Text style={styles.loginButtonText}>
                Sign in as {selectedRoleConfig.label}
              </Text>
            </>
          )}
        </Pressable>

        <View style={styles.demoHint}>
          <Ionicons
            name="information-circle-outline"
            size={16}
            color={Colors.gray}
          />
          <Text style={styles.demoHintText}>
            Demo: use any email & password
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.screenBg,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  headerText: {
    gap: 4,
  },
  headerTitle: {
    fontSize: 30,
    fontFamily: "Inter_700Bold",
    color: Colors.white,
    letterSpacing: -0.8,
  },
  headerSubtitle: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.65)",
  },
  body: {
    flex: 1,
  },
  bodyContent: {
    padding: 20,
    gap: 24,
  },
  section: {
    gap: 14,
  },
  sectionTitle: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.gray,
    textTransform: "uppercase",
    letterSpacing: 1.2,
  },
  rolesGrid: {
    gap: 10,
  },
  roleCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.cardBg,
    borderRadius: 16,
    padding: 14,
    gap: 14,
    borderWidth: 1.5,
    borderColor: Colors.lightGray,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  roleIconBg: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  roleText: {
    flex: 1,
    gap: 2,
  },
  roleLabel: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark,
  },
  roleDescription: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.gray,
  },
  roleRadio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.midGray,
    alignItems: "center",
    justifyContent: "center",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.cardBg,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.lightGray,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  inputIcon: {
    paddingLeft: 16,
    paddingRight: 4,
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    paddingRight: 16,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: Colors.dark,
  },
  passwordInput: {
    paddingRight: 4,
  },
  eyeBtn: {
    padding: 16,
  },
  errorContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(255,59,48,0.08)",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  errorText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.error,
    flex: 1,
  },
  forgotBtn: {
    alignSelf: "flex-end",
  },
  forgotText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  loginButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 17,
    borderRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  loginButtonPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  loginButtonText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: Colors.white,
    letterSpacing: -0.2,
  },
  demoHint: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  demoHintText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.gray,
  },
});
