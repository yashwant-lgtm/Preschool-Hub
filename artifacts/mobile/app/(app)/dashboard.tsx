import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React from "react";
import {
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
  admin: Colors.admin.color,
  teacher: Colors.teacher.color,
  parent: Colors.parent.color,
};

const ROLE_ICONS: Record<UserRole, keyof typeof Ionicons.glyphMap> = {
  admin: "shield-checkmark",
  teacher: "book",
  parent: "heart",
};

const STATS_BY_ROLE: Record<
  UserRole,
  Array<{ label: string; value: string; icon: keyof typeof Ionicons.glyphMap; color: string }>
> = {
  admin: [
    { label: "Total Students", value: "284", icon: "people", color: Colors.admin.color },
    { label: "Staff Members", value: "32", icon: "person-circle", color: Colors.teacher.color },
    { label: "Classes", value: "14", icon: "school", color: Colors.parent.color },
    { label: "Attendance", value: "96%", icon: "checkmark-circle", color: Colors.success },
  ],
  teacher: [
    { label: "My Students", value: "22", icon: "people", color: Colors.teacher.color },
    { label: "Present Today", value: "19", icon: "checkmark-circle", color: Colors.success },
    { label: "Assignments", value: "6", icon: "document-text", color: Colors.admin.color },
    { label: "Messages", value: "3", icon: "chatbubble", color: Colors.parent.color },
  ],
  parent: [
    { label: "Attendance", value: "98%", icon: "checkmark-circle", color: Colors.success },
    { label: "Activities", value: "5", icon: "star", color: Colors.accent },
    { label: "Messages", value: "2", icon: "chatbubble", color: Colors.teacher.color },
    { label: "Upcoming", value: "3", icon: "calendar", color: Colors.admin.color },
  ],
};

const QUICK_ACTIONS_BY_ROLE: Record<
  UserRole,
  Array<{ label: string; icon: keyof typeof Ionicons.glyphMap; color: string }>
> = {
  admin: [
    { label: "Reports", icon: "bar-chart", color: Colors.admin.color },
    { label: "Staff", icon: "people-circle", color: Colors.teacher.color },
    { label: "Finance", icon: "card", color: Colors.accent },
    { label: "Settings", icon: "settings", color: Colors.gray },
  ],
  teacher: [
    { label: "Attendance", icon: "clipboard", color: Colors.teacher.color },
    { label: "Grades", icon: "document-text", color: Colors.admin.color },
    { label: "Activities", icon: "football", color: Colors.accent },
    { label: "Messages", icon: "chatbubbles", color: Colors.parent.color },
  ],
  parent: [
    { label: "Progress", icon: "trending-up", color: Colors.parent.color },
    { label: "Schedule", icon: "calendar", color: Colors.teacher.color },
    { label: "Gallery", icon: "images", color: Colors.accent },
    { label: "Messages", icon: "chatbubbles", color: Colors.admin.color },
  ],
};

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

  const handleLogout = async () => {
    await logout();
    router.replace("/(auth)/welcome");
  };

  return (
    <View style={styles.screen}>
      <LinearGradient
        colors={[Colors.primaryDark, Colors.primary]}
        style={[styles.header, { paddingTop: topInset + 16 }]}
      >
        <View style={styles.headerTop}>
          <View style={styles.avatarContainer}>
            <View style={[styles.avatar, { backgroundColor: roleColor + "33" }]}>
              <Ionicons name={roleIcon} size={24} color={roleColor} />
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.greeting}>
                Good morning
              </Text>
              <Text style={styles.userName} numberOfLines={1}>
                {user.name}
              </Text>
            </View>
          </View>
          <Pressable onPress={handleLogout} style={styles.logoutBtn}>
            <Ionicons name="log-out-outline" size={22} color="rgba(255,255,255,0.7)" />
          </Pressable>
        </View>

        <View style={[styles.roleBadge, { backgroundColor: roleColor + "25", borderColor: roleColor + "50" }]}>
          <Ionicons name={roleIcon} size={13} color={roleColor} />
          <Text style={[styles.roleBadgeText, { color: roleColor }]}>
            {user.role.charAt(0).toUpperCase() + user.role.slice(1)} Portal
          </Text>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.body}
        contentContainerStyle={[styles.bodyContent, { paddingBottom: bottomInset + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.statsGrid}>
          {stats.map((stat) => (
            <View key={stat.label} style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: stat.color + "15" }]}>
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
              style={({ pressed }) => [
                styles.actionCard,
                pressed && styles.actionCardPressed,
              ]}
            >
              <View
                style={[
                  styles.actionIcon,
                  { backgroundColor: action.color + "15" },
                ]}
              >
                <Ionicons name={action.icon} size={26} color={action.color} />
              </View>
              <Text style={styles.actionLabel}>{action.label}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Recent Activity</Text>
        {[1, 2, 3].map((i) => (
          <View key={i} style={styles.activityCard}>
            <View
              style={[
                styles.activityDot,
                {
                  backgroundColor:
                    i === 1
                      ? Colors.success
                      : i === 2
                      ? roleColor
                      : Colors.accent,
                },
              ]}
            />
            <View style={styles.activityText}>
              <Text style={styles.activityTitle}>
                {user.role === "admin"
                  ? i === 1
                    ? "New enrollment submitted"
                    : i === 2
                    ? "Monthly report ready"
                    : "Staff meeting scheduled"
                  : user.role === "teacher"
                  ? i === 1
                    ? "Attendance marked for today"
                    : i === 2
                    ? "3 new parent messages"
                    : "Curriculum update available"
                  : i === 1
                  ? "Emma attended art class"
                  : i === 2
                  ? "Progress report available"
                  : "Parent-teacher meeting: Friday"}
              </Text>
              <Text style={styles.activityTime}>
                {i === 1 ? "Just now" : i === 2 ? "2 hours ago" : "Yesterday"}
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={Colors.midGray}
            />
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
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 14,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  avatarContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.2)",
  },
  userInfo: {
    flex: 1,
    gap: 2,
  },
  greeting: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.6)",
  },
  userName: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: Colors.white,
    letterSpacing: -0.4,
  },
  logoutBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  roleBadgeText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  body: {
    flex: 1,
  },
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
    shadowOpacity: 0.05,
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
