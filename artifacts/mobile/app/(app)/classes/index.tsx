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
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Colors } from "@/constants/colors";
import { api } from "@/utils/api";

type ClassStatus = "active" | "archived";
type TabKey = "active" | "archived" | "all";

interface ClassSummary {
  id: string;
  name: string;
  grade: string;
  status: ClassStatus;
  studentCount: number;
  teacherCount: number;
}

const TABS: { key: TabKey; label: string }[] = [
  { key: "active", label: "Active" },
  { key: "archived", label: "Archived" },
  { key: "all", label: "All" },
];

export default function ClassesScreen() {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<TabKey>("active");
  const [classes, setClasses] = useState<ClassSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchClasses = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);
      const data = await api.get<ClassSummary[]>("/classes");
      setClasses(data);
    } catch (e: any) {
      setError(e.message ?? "Failed to load classes");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchClasses();
    }, [fetchClasses])
  );

  const filtered =
    tab === "all"
      ? classes
      : classes.filter((c) => c.status === tab);

  const handleMenuPress = (cls: ClassSummary) => {
    router.push(`/(app)/classes/${cls.id}`);
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color={Colors.dark} />
        </Pressable>
        <Text style={styles.headerTitle}>Classes</Text>
        <Pressable
          style={styles.addBtn}
          onPress={() => router.push("/(app)/classes/create")}
        >
          <Ionicons name="add" size={18} color={Colors.white} />
          <Text style={styles.addBtnText}>Add Class</Text>
        </Pressable>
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
          <Pressable style={styles.retryBtn} onPress={() => fetchClasses()}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </Pressable>
        </View>
      ) : filtered.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="school-outline" size={48} color={Colors.midGray} />
          <Text style={styles.emptyTitle}>No classes yet</Text>
          <Text style={styles.emptySubtitle}>
            {tab === "archived"
              ? "No archived classes"
              : "Tap + Add Class to create your first class"}
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.grid}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchClasses(true)}
              tintColor={Colors.admin.color}
            />
          }
        >
          {filtered.map((cls) => (
            <ClassCard key={cls.id} cls={cls} onMenuPress={handleMenuPress} />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

function ClassCard({
  cls,
  onMenuPress,
}: {
  cls: ClassSummary;
  onMenuPress: (cls: ClassSummary) => void;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleBlock}>
          <Text style={styles.cardTitle} numberOfLines={2}>
            {cls.name}
          </Text>
          <Text style={styles.cardGrade}>{cls.grade}</Text>
        </View>
        <Pressable
          style={styles.menuBtn}
          onPress={() => onMenuPress(cls)}
          hitSlop={8}
        >
          <Ionicons name="ellipsis-horizontal" size={18} color={Colors.gray} />
        </Pressable>
      </View>
      {cls.status === "archived" && (
        <View style={styles.archivedBadge}>
          <Text style={styles.archivedBadgeText}>Archived</Text>
        </View>
      )}
      <View style={styles.cardFooter}>
        <Pressable
          style={styles.footerBtn}
          onPress={() => router.push(`/(app)/classes/${cls.id}`)}
        >
          <Ionicons name="chatbubble-outline" size={14} color={Colors.gray} />
          <Text style={styles.footerBtnText}>
            {cls.studentCount} Student{cls.studentCount !== 1 ? "s" : ""}
          </Text>
        </Pressable>
        <View style={styles.footerDivider} />
        <Pressable
          style={styles.footerBtn}
          onPress={() => router.push(`/(app)/classes/${cls.id}`)}
        >
          <Ionicons name="pencil-outline" size={14} color={Colors.gray} />
          <Text style={styles.footerBtnText}>Edit Class</Text>
        </Pressable>
      </View>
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
  tabsRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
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
  tabActive: {
    backgroundColor: Colors.warmPink,
  },
  tabText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.gray,
  },
  tabTextActive: {
    color: Colors.white,
    fontFamily: "Inter_600SemiBold",
  },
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
  retryBtnText: {
    color: Colors.white,
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  emptyTitle: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
    color: Colors.darkGray,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.gray,
    textAlign: "center",
  },
  grid: {
    padding: 14,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  card: {
    width: "47%",
    backgroundColor: Colors.cardBg,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 5,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    padding: 14,
    gap: 8,
  },
  cardTitleBlock: { flex: 1, gap: 4 },
  cardTitle: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: Colors.dark,
    lineHeight: 19,
    letterSpacing: -0.2,
  },
  cardGrade: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.gray,
  },
  menuBtn: {
    width: 26,
    height: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  archivedBadge: {
    marginHorizontal: 14,
    marginBottom: 8,
    alignSelf: "flex-start",
    backgroundColor: Colors.midGray + "22",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  archivedBadgeText: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    color: Colors.gray,
  },
  cardFooter: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: Colors.lightGray,
  },
  footerBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 10,
  },
  footerBtnText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    color: Colors.gray,
  },
  footerDivider: {
    width: 1,
    backgroundColor: Colors.lightGray,
    marginVertical: 8,
  },
});
