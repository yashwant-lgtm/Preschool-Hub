import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Colors } from "@/constants/colors";
import { api } from "@/utils/api";

type StaffRole = "super_admin" | "admin" | "teacher";
type TabKey = "active" | "archived" | "all";

interface StaffUser {
  id: string;
  firstName?: string;
  lastName?: string;
  name: string;
  email: string;
  role: StaffRole;
  status: "active" | "archived";
  createdAt: string;
}

const TABS: { key: TabKey; label: string }[] = [
  { key: "active", label: "Active" },
  { key: "archived", label: "Archived" },
  { key: "all", label: "All" },
];

const ROLE_LABELS: Record<StaffRole, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  teacher: "Teacher",
};

const ROLE_COLORS: Record<StaffRole, string> = {
  super_admin: Colors.admin.color,
  admin: Colors.warmPink,
  teacher: Colors.babyBlue,
};

function initials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");
}

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  } catch {
    return iso;
  }
}

export default function StaffScreen() {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<TabKey>("active");
  const [staff, setStaff] = useState<StaffUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const fetchStaff = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);
      const data = await api.get<StaffUser[]>("/staff");
      setStaff(data);
    } catch (e: any) {
      setError(e.message ?? "Failed to load staff");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchStaff();
    }, [fetchStaff])
  );

  const filtered = staff
    .filter((u) => tab === "all" || u.status === tab)
    .filter((u) => {
      if (!search.trim()) return true;
      const q = search.trim().toLowerCase();
      return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    });

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color={Colors.dark} />
        </Pressable>
        <Text style={styles.headerTitle}>Staffs</Text>
        <Pressable
          style={styles.addBtn}
          onPress={() => router.push("/(app)/staff/create")}
        >
          <Ionicons name="add" size={18} color={Colors.white} />
          <Text style={styles.addBtnText}>Add Staff</Text>
        </Pressable>
      </View>

      {/* Search + Tabs */}
      <View style={styles.filterBar}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={15} color={Colors.gray} />
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Search..."
            placeholderTextColor={Colors.midGray}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")} hitSlop={6}>
              <Ionicons name="close-circle" size={15} color={Colors.midGray} />
            </Pressable>
          )}
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabsRow}>
        {TABS.map((t) => (
          <Pressable
            key={t.key}
            style={[styles.tab, tab === t.key && styles.tabActive]}
            onPress={() => setTab(t.key)}
          >
            <Text style={[styles.tabText, tab === t.key && styles.tabTextActive]}>
              {t.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.admin.color} />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Ionicons name="alert-circle-outline" size={40} color={Colors.error} />
          <Text style={styles.errorText}>{error}</Text>
          <Pressable style={styles.retryBtn} onPress={() => fetchStaff()}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          style={styles.scroll}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchStaff(true)}
              tintColor={Colors.admin.color}
            />
          }
        >
          {/* Table Header */}
          <View style={styles.tableHeader}>
            <Text style={[styles.colHeader, styles.colName]}>NAME</Text>
            <Text style={[styles.colHeader, styles.colEmail]}>EMAIL</Text>
            <Text style={[styles.colHeader, styles.colRole]}>ROLE</Text>
            <Text style={[styles.colHeader, styles.colDate]}>CREATED AT</Text>
            <Text style={[styles.colHeader, styles.colAction]}>ACTIONS</Text>
          </View>

          {filtered.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="people-outline" size={40} color={Colors.midGray} />
              <Text style={styles.emptyTitle}>No staff found</Text>
              <Text style={styles.emptySubtitle}>
                {tab === "archived" ? "No archived staff" : "Tap + Add Staff to get started"}
              </Text>
            </View>
          ) : (
            filtered.map((user, idx) => (
              <View
                key={user.id}
                style={[styles.tableRow, idx % 2 === 0 && styles.tableRowAlt]}
              >
                {/* Avatar + Name */}
                <View style={[styles.colName, styles.nameCell]}>
                  <View
                    style={[
                      styles.avatar,
                      { backgroundColor: ROLE_COLORS[user.role] + "22" },
                    ]}
                  >
                    <Text style={[styles.avatarText, { color: ROLE_COLORS[user.role] }]}>
                      {initials(user.name)}
                    </Text>
                  </View>
                  <Text style={styles.nameText} numberOfLines={1}>
                    {user.name}
                  </Text>
                </View>

                {/* Email */}
                <Text style={[styles.colEmail, styles.cellText]} numberOfLines={1}>
                  {user.email}
                </Text>

                {/* Role badge */}
                <View style={styles.colRole}>
                  <View
                    style={[
                      styles.roleBadge,
                      { backgroundColor: ROLE_COLORS[user.role] },
                    ]}
                  >
                    <Text style={styles.roleBadgeText}>
                      {ROLE_LABELS[user.role]}
                    </Text>
                  </View>
                </View>

                {/* Date */}
                <Text style={[styles.colDate, styles.cellText]}>
                  {formatDate(user.createdAt)}
                </Text>

                {/* Actions */}
                <Pressable
                  style={styles.colAction}
                  onPress={() => router.push(`/(app)/staff/${user.id}`)}
                  hitSlop={6}
                >
                  <Ionicons name="pencil-outline" size={18} color={Colors.gray} />
                </Pressable>
              </View>
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.screenBg },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
    gap: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.lightGray,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: Colors.dark,
    letterSpacing: -0.4,
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Colors.warmPink,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addBtnText: {
    color: Colors.white,
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  filterBar: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.lightGray,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.dark,
  },
  tabsRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: Colors.lightGray,
  },
  tabActive: { backgroundColor: Colors.warmPink },
  tabText: { fontSize: 13, fontFamily: "Inter_500Medium", color: Colors.gray },
  tabTextActive: { color: Colors.white, fontFamily: "Inter_600SemiBold" },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 32,
  },
  errorText: {
    fontSize: 14,
    color: Colors.error,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  retryBtn: {
    paddingHorizontal: 20,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: Colors.admin.color,
  },
  retryBtnText: { color: Colors.white, fontFamily: "Inter_600SemiBold", fontSize: 14 },
  scroll: { flex: 1 },
  tableHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: Colors.lightGray,
    borderBottomWidth: 1,
    borderBottomColor: Colors.midGray + "40",
  },
  colHeader: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    color: Colors.gray,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
    backgroundColor: Colors.white,
  },
  tableRowAlt: { backgroundColor: Colors.offWhite },
  colName: { flex: 2.2, paddingRight: 6 },
  colEmail: { flex: 2.5, paddingRight: 6 },
  colRole: { flex: 1.5, paddingRight: 6 },
  colDate: { flex: 1.2, paddingRight: 4 },
  colAction: { width: 32, alignItems: "center" },
  nameCell: { flexDirection: "row", alignItems: "center", gap: 8 },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  nameText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.dark,
  },
  cellText: { fontSize: 12, fontFamily: "Inter_400Regular", color: Colors.gray },
  roleBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  roleBadgeText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    color: Colors.white,
  },
  emptyBox: {
    alignItems: "center",
    gap: 10,
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: Colors.darkGray,
  },
  emptySubtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.gray,
    textAlign: "center",
  },
});
