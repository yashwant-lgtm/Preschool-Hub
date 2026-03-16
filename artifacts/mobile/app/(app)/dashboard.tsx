import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Colors } from "@/constants/colors";
import { UserRole, useAuth } from "@/context/AuthContext";

const ROLE_COLORS: Record<UserRole, string> = {
  super_admin: Colors.admin.color,
  admin: Colors.warmPink,
  teacher: Colors.teacher.color,
  parent: Colors.parent.color,
};

const ROLE_ICONS: Record<UserRole, keyof typeof Ionicons.glyphMap> = {
  super_admin: "shield-checkmark",
  admin: "shield-half",
  teacher: "book",
  parent: "heart",
};

const STATS_BY_ROLE: Record<
  UserRole,
  Array<{ label: string; value: string; icon: keyof typeof Ionicons.glyphMap; color: string }>
> = {
  super_admin: [
    { label: "Total Students", value: "284", icon: "people", color: Colors.babyBlue },
    { label: "Staff Members", value: "32", icon: "person-circle", color: Colors.admin.color },
    { label: "Classes", value: "14", icon: "school", color: Colors.warmPink },
    { label: "Attendance", value: "96%", icon: "checkmark-circle", color: Colors.success },
  ],
  admin: [
    { label: "Total Students", value: "284", icon: "people", color: Colors.babyBlue },
    { label: "Staff Members", value: "32", icon: "person-circle", color: Colors.warmPink },
    { label: "Classes", value: "14", icon: "school", color: Colors.admin.color },
    { label: "Attendance", value: "96%", icon: "checkmark-circle", color: Colors.success },
  ],
  teacher: [
    { label: "My Students", value: "22", icon: "people", color: Colors.teacher.color },
    { label: "Present Today", value: "19", icon: "checkmark-circle", color: Colors.success },
    { label: "Assignments", value: "6", icon: "document-text", color: Colors.admin.color },
    { label: "Messages", value: "3", icon: "chatbubble", color: Colors.warmPink },
  ],
  parent: [
    { label: "Attendance", value: "98%", icon: "checkmark-circle", color: Colors.success },
    { label: "Activities", value: "5", icon: "star", color: Colors.accent },
    { label: "Messages", value: "2", icon: "chatbubble", color: Colors.babyBlue },
    { label: "Upcoming", value: "3", icon: "calendar", color: Colors.admin.color },
  ],
};

const QUICK_ACTIONS_BY_ROLE: Record<
  UserRole,
  Array<{ label: string; icon: keyof typeof Ionicons.glyphMap; color: string; route?: string }>
> = {
  super_admin: [
    { label: "Classes", icon: "school", color: Colors.admin.color, route: "/(app)/classes" },
    { label: "Staff", icon: "people-circle", color: Colors.babyBlue, route: "/(app)/staff" },
    { label: "Finance", icon: "card", color: Colors.accent },
    { label: "Settings", icon: "settings", color: Colors.gray },
  ],
  admin: [
    { label: "Classes", icon: "school", color: Colors.warmPink, route: "/(app)/classes" },
    { label: "Staff", icon: "people-circle", color: Colors.babyBlue, route: "/(app)/staff" },
    { label: "Finance", icon: "card", color: Colors.accent },
    { label: "Settings", icon: "settings", color: Colors.gray },
  ],
  teacher: [
    { label: "Attendance", icon: "clipboard", color: Colors.teacher.color },
    { label: "Grades", icon: "document-text", color: Colors.admin.color },
    { label: "Activities", icon: "football", color: Colors.accent },
    { label: "Messages", icon: "chatbubbles", color: Colors.warmPink },
  ],
  parent: [
    { label: "Progress", icon: "trending-up", color: Colors.parent.color },
    { label: "Schedule", icon: "calendar", color: Colors.babyBlue },
    { label: "Gallery", icon: "images", color: Colors.accent },
    { label: "Messages", icon: "chatbubbles", color: Colors.admin.color },
  ],
};

const ACTIVITY_BY_ROLE: Record<UserRole, string[]> = {
  super_admin: ["New enrollment submitted", "Monthly report ready", "Staff meeting scheduled"],
  admin: ["New enrollment submitted", "Monthly report ready", "Staff meeting scheduled"],
  teacher: ["Attendance marked for today", "3 new parent messages", "Curriculum update available"],
  parent: ["Emma attended art class today", "Progress report now available", "Parent-teacher meeting: Friday 3pm"],
};

const ACTIVITY_TIMES = ["Just now", "2 hours ago", "Yesterday"];
const ACTIVITY_COLORS = [Colors.success, Colors.babyBlue, Colors.warmPink];

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  if (!user) {
    router.replace("/(auth)/welcome");
    return null;
  }

  const roleColor = ROLE_COLORS[user.role];
  const roleIcon = ROLE_ICONS[user.role];
  const stats = STATS_BY_ROLE[user.role];
  const quickActions = QUICK_ACTIONS_BY_ROLE[user.role];
  const activities = ACTIVITY_BY_ROLE[user.role];

  const handleLogout = async () => {
    await logout();
    router.replace("/(auth)/welcome");
  };

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topInset + 10 }]}>
        <View style={styles.headerTop}>
          <Image
            source={require("@/assets/images/tots-teddies-logo.jpg")}
            style={styles.headerLogo}
            resizeMode="contain"
          />
          <Pressable onPress={handleLogout} style={styles.logoutBtn}>
            <Ionicons name="log-out-outline" size={20} color={Colors.gray} />
          </Pressable>
        </View>
        <View style={styles.headerBottom}>
          <View style={[styles.avatar, { backgroundColor: roleColor + "18", borderColor: roleColor + "30" }]}>
            <Ionicons name={roleIcon} size={22} color={roleColor} />
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.greeting}>Good morning</Text>
            <Text style={styles.userName} numberOfLines={1}>{user.name}</Text>
          </View>
          <View style={[styles.roleBadge, { backgroundColor: roleColor + "14", borderColor: roleColor + "25" }]}>
            <Text style={[styles.roleBadgeText, { color: roleColor }]}>
              {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.body}
        contentContainerStyle={[styles.bodyContent, { paddingBottom: bottomInset + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Stats */}
        <View style={styles.statsGrid}>
          {stats.map((stat) => (
            <View key={stat.label} style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: stat.color + "14" }]}>
                <Ionicons name={stat.icon} size={20} color={stat.color} />
              </View>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          {quickActions.map((action) => (
            <Pressable
              key={action.label}
              onPress={() => action.route && router.push(action.route as any)}
              style={({ pressed }) => [styles.actionCard, pressed && styles.actionCardPressed]}
            >
              <View style={[styles.actionIcon, { backgroundColor: action.color + "14" }]}>
                <Ionicons name={action.icon} size={26} color={action.color} />
              </View>
              <Text style={styles.actionLabel}>{action.label}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Recent Activity</Text>
        {activities.map((activity, i) => (
          <View key={i} style={styles.activityCard}>
            <View style={[styles.activityDot, { backgroundColor: ACTIVITY_COLORS[i] }]} />
            <View style={styles.activityText}>
              <Text style={styles.activityTitle}>{activity}</Text>
              <Text style={styles.activityTime}>{ACTIVITY_TIMES[i]}</Text>
            </View>
            <Ionicons name="chevron-forward" size={15} color={Colors.midGray} />
          </View>
        ))}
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
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
    gap: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLogo: {
    width: 130,
    height: 42,
  },
  logoutBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.lightGray,
    alignItems: "center",
    justifyContent: "center",
  },
  headerBottom: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
  userInfo: {
    flex: 1,
    gap: 2,
  },
  greeting: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.gray,
  },
  userName: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    color: Colors.dark,
    letterSpacing: -0.4,
  },
  roleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
  },
  roleBadgeText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  body: { flex: 1 },
  bodyContent: {
    padding: 20,
    gap: 16,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: "44%",
    backgroundColor: Colors.cardBg,
    borderRadius: 16,
    padding: 16,
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  statIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  statValue: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    color: Colors.dark,
    letterSpacing: -0.8,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.gray,
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    color: Colors.dark,
    letterSpacing: -0.3,
  },
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  actionCard: {
    flex: 1,
    minWidth: "20%",
    backgroundColor: Colors.cardBg,
    borderRadius: 16,
    padding: 14,
    alignItems: "center",
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  actionCardPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.96 }],
  },
  actionIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  actionLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: Colors.darkGray,
    textAlign: "center",
  },
  activityCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.cardBg,
    borderRadius: 14,
    padding: 14,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  activityDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  activityText: {
    flex: 1,
    gap: 3,
  },
  activityTitle: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: Colors.dark,
    lineHeight: 19,
  },
  activityTime: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.gray,
  },
});
