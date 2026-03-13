import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Image,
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
  sublabel: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  light: string;
};

const ROLES: RoleConfig[] = [
  {
    id: "admin",
    label: "Administrator",
    sublabel: "Full system access & management",
    icon: "shield-checkmark",
    color: Colors.admin.color,
    light: Colors.admin.light,
  },
  {
    id: "teacher",
    label: "Teacher",
    sublabel: "Class management & student updates",
    icon: "book",
    color: Colors.teacher.color,
    light: Colors.teacher.light,
  },
  {
    id: "parent",
    label: "Parent",
    sublabel: "Monitor your child's progress",
    icon: "heart",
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
    Animated.spring(scaleAnim, { toValue: 0.96, useNativeDriver: true, tension: 200 }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 200 }).start();
  };

  return (
    <Pressable onPress={onPress} onPressIn={handlePressIn} onPressOut={handlePressOut}>
      <Animated.View
        style={[
          styles.roleCard,
          selected && { borderColor: role.color, backgroundColor: role.light },
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
        <View
          style={[
            styles.roleIconBg,
            { backgroundColor: selected ? role.color : Colors.lightGray },
          ]}
        >
          <Ionicons name={role.icon} size={21} color={selected ? Colors.white : Colors.gray} />
        </View>
        <View style={styles.roleText}>
          <Text style={[styles.roleLabel, selected && { color: role.color }]}>
            {role.label}
          </Text>
          <Text style={styles.roleSublabel}>{role.sublabel}</Text>
        </View>
        <View style={[styles.roleRadio, selected && { borderColor: role.color, backgroundColor: role.color }]}>
          {selected && <Ionicons name="checkmark" size={11} color={Colors.white} />}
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

  const selectedRoleConfig = ROLES.find((r) => r.id === selectedRole)!;

  const handleRoleSelect = (role: UserRole) => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedRole(role);
    setError("");
  };

  const handleLogin = async () => {
    if (!email.trim()) { setError("Please enter your email address"); return; }
    if (!password.trim()) { setError("Please enter your password"); return; }
    setError("");
    setIsLoading(true);
    try {
      if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      await login(email.trim(), password, selectedRole);
      router.replace("/(app)/dashboard");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topInset + 10 }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color={Colors.dark} />
        </Pressable>
        <Image
          source={require("@/assets/images/tots-teddies-logo.jpg")}
          style={styles.headerLogo}
          resizeMode="contain"
        />
        <View style={styles.headerMeta}>
          <Text style={styles.headerTitle}>Welcome back</Text>
          <Text style={styles.headerSub}>Sign in to continue</Text>
        </View>
      </View>

      <ScrollView
        style={styles.body}
        contentContainerStyle={[styles.bodyContent, { paddingBottom: bottomInset + 32 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Role selection */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>I am a</Text>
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

        {/* Credentials */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Account details</Text>

          <View
            style={[
              styles.inputWrapper,
              emailFocused && { borderColor: selectedRoleConfig.color, shadowColor: selectedRoleConfig.color, shadowOpacity: 0.18 },
            ]}
          >
            <Ionicons
              name="mail-outline"
              size={19}
              color={emailFocused ? selectedRoleConfig.color : Colors.gray}
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              placeholder="Email address"
              placeholderTextColor={Colors.midGray}
              value={email}
              onChangeText={(t) => { setEmail(t); setError(""); }}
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
              passwordFocused && { borderColor: selectedRoleConfig.color, shadowColor: selectedRoleConfig.color, shadowOpacity: 0.18 },
            ]}
          >
            <Ionicons
              name="lock-closed-outline"
              size={19}
              color={passwordFocused ? selectedRoleConfig.color : Colors.gray}
              style={styles.inputIcon}
            />
            <TextInput
              style={[styles.input, { paddingRight: 4 }]}
              placeholder="Password"
              placeholderTextColor={Colors.midGray}
              value={password}
              onChangeText={(t) => { setPassword(t); setError(""); }}
              secureTextEntry={!showPassword}
              onFocus={() => setPasswordFocused(true)}
              onBlur={() => setPasswordFocused(false)}
            />
            <Pressable onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={19}
                color={Colors.gray}
              />
            </Pressable>
          </View>

          {error !== "" && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle-outline" size={15} color={Colors.error} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <Pressable style={styles.forgotBtn}>
            <Text style={[styles.forgotText, { color: selectedRoleConfig.color }]}>
              Forgot password?
            </Text>
          </Pressable>
        </View>

        {/* Sign in button */}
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
              <Ionicons name={selectedRoleConfig.icon} size={19} color={Colors.white} />
              <Text style={styles.loginButtonText}>
                Sign in as {selectedRoleConfig.label}
              </Text>
            </>
          )}
        </Pressable>

        <View style={styles.demoNoteBox}>
          <Ionicons name="information-circle-outline" size={15} color={Colors.babyBlue} />
          <View style={{ flex: 1 }}>
            <Text style={styles.demoNoteTitle}>Default Admin Account</Text>
            <Text style={styles.demoNoteText}>admin@totsandteddies.com</Text>
            <Text style={styles.demoNoteText}>Password: Admin@123</Text>
          </View>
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
    backgroundColor: Colors.white,
    paddingHorizontal: 20,
    paddingBottom: 22,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.lightGray,
    alignItems: "center",
    justifyContent: "center",
  },
  headerLogo: {
    width: 150,
    height: 50,
  },
  headerMeta: {
    gap: 2,
  },
  headerTitle: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    color: Colors.dark,
    letterSpacing: -0.6,
  },
  headerSub: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.gray,
  },
  body: { flex: 1 },
  bodyContent: {
    padding: 20,
    gap: 22,
  },
  section: {
    gap: 12,
  },
  sectionLabel: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: Colors.gray,
    textTransform: "uppercase",
    letterSpacing: 1.1,
  },
  rolesGrid: {
    gap: 10,
  },
  roleCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.cardBg,
    borderRadius: 15,
    padding: 14,
    gap: 13,
    borderWidth: 1.5,
    borderColor: Colors.lightGray,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  roleIconBg: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  roleText: { flex: 1, gap: 2 },
  roleLabel: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    color: Colors.dark,
  },
  roleSublabel: {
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
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: Colors.lightGray,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  inputIcon: {
    paddingLeft: 15,
    paddingRight: 4,
  },
  input: {
    flex: 1,
    paddingVertical: 15,
    paddingRight: 15,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: Colors.dark,
  },
  eyeBtn: {
    padding: 15,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: "rgba(255,59,48,0.08)",
    paddingHorizontal: 13,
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
    borderRadius: 15,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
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
  demoNoteBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: Colors.babyBlueLight,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.babyBlue + "30",
  },
  demoNoteTitle: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: Colors.babyBlue,
    marginBottom: 3,
  },
  demoNoteText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.darkGray,
    lineHeight: 18,
  },
});
