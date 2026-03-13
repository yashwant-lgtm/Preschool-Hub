import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Colors } from "@/constants/colors";
import { api } from "@/utils/api";

type StaffRole = "super_admin" | "admin" | "teacher";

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

const ROLE_OPTIONS = [
  { value: "super_admin" as StaffRole, label: "Super Admin", color: Colors.admin.color },
  { value: "admin" as StaffRole, label: "Admin", color: Colors.warmPink },
  { value: "teacher" as StaffRole, label: "Teacher", color: Colors.babyBlue },
];

export default function EditStaffScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [staff, setStaff] = useState<StaffUser | null>(null);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<StaffRole>("teacher");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [roleModal, setRoleModal] = useState(false);

  useEffect(() => {
    loadStaff();
  }, [id]);

  const loadStaff = async () => {
    try {
      setLoading(true);
      const data = await api.get<StaffUser>(`/staff/${id}`);
      setStaff(data);
      const parts = data.name.split(" ");
      setFirstName(data.firstName ?? parts[0] ?? "");
      setLastName(data.lastName ?? parts.slice(1).join(" ") ?? "");
      setEmail(data.email);
      setRole(data.role);
    } catch (e: any) {
      Alert.alert("Error", e.message ?? "Failed to load staff");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!firstName.trim() || !lastName.trim()) {
      Alert.alert("Required", "First and last name are required.");
      return;
    }
    if (!email.trim()) {
      Alert.alert("Required", "Email is required.");
      return;
    }
    try {
      setSaving(true);
      const updated = await api.put<StaffUser>(`/staff/${id}`, {
        firstName,
        lastName,
        email,
        role,
        ...(password.trim() ? { password } : {}),
      });
      setStaff(updated);
      setPassword("");
      Alert.alert("Saved", "Staff member updated successfully.");
    } catch (e: any) {
      Alert.alert("Error", e.message ?? "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleArchiveToggle = () => {
    if (!staff) return;
    const newStatus = staff.status === "active" ? "archived" : "active";
    Alert.alert(
      newStatus === "archived" ? "Archive Staff" : "Restore Staff",
      newStatus === "archived"
        ? `Archive ${staff.name}?`
        : `Restore ${staff.name} to active?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: newStatus === "archived" ? "Archive" : "Restore",
          onPress: async () => {
            try {
              const updated = await api.post<StaffUser>(`/staff/${id}/archive`, {
                status: newStatus,
              });
              setStaff(updated);
            } catch (e: any) {
              Alert.alert("Error", e.message);
            }
          },
        },
      ]
    );
  };

  const handleDelete = () => {
    if (!staff) return;
    Alert.alert("Delete Staff", `Permanently delete ${staff.name}? This cannot be undone.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await api.delete(`/staff/${id}`);
            router.back();
          } catch (e: any) {
            Alert.alert("Error", e.message);
          }
        },
      },
    ]);
  };

  const selectedRole = ROLE_OPTIONS.find((r) => r.value === role);

  if (loading) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={Colors.admin.color} />
      </View>
    );
  }

  if (!staff) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <Text style={styles.errorText}>Staff not found.</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={{ color: Colors.babyBlue, fontFamily: "Inter_500Medium" }}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color={Colors.dark} />
        </Pressable>
        <Text style={styles.headerTitle} numberOfLines={1}>
          Edit Staff
        </Text>
        <Pressable onPress={handleArchiveToggle} style={styles.archiveBtn}>
          <Ionicons
            name={staff.status === "archived" ? "refresh" : "archive-outline"}
            size={15}
            color={Colors.gray}
          />
          <Text style={styles.archiveBtnText}>
            {staff.status === "archived" ? "Restore" : "Archive"}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Staff profile badge */}
        <View style={styles.profileCard}>
          <View
            style={[
              styles.profileAvatar,
              { backgroundColor: (selectedRole?.color ?? Colors.gray) + "20" },
            ]}
          >
            <Text style={[styles.profileAvatarText, { color: selectedRole?.color }]}>
              {staff.name.split(" ").slice(0, 2).map((w) => w[0]?.toUpperCase()).join("")}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{staff.name}</Text>
            <Text style={styles.profileEmail}>{staff.email}</Text>
            {staff.status === "archived" && (
              <View style={styles.archivedTag}>
                <Text style={styles.archivedTagText}>Archived</Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Edit Staff Details</Text>

          <View style={styles.row}>
            <View style={[styles.field, { flex: 1 }]}>
              <Text style={styles.label}>First Name</Text>
              <TextInput
                style={styles.input}
                value={firstName}
                onChangeText={setFirstName}
                autoCapitalize="words"
                placeholderTextColor={Colors.midGray}
              />
            </View>
            <View style={[styles.field, { flex: 1 }]}>
              <Text style={styles.label}>Last Name</Text>
              <TextInput
                style={styles.input}
                value={lastName}
                onChangeText={setLastName}
                autoCapitalize="words"
                placeholderTextColor={Colors.midGray}
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor={Colors.midGray}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Role</Text>
            <Pressable style={styles.selectBtn} onPress={() => setRoleModal(true)}>
              <View style={styles.selectedRoleRow}>
                <View style={[styles.roleDot, { backgroundColor: selectedRole?.color }]} />
                <Text style={styles.selectBtnText}>{selectedRole?.label ?? "Select"}</Text>
              </View>
              <Ionicons name="chevron-down" size={16} color={Colors.gray} />
            </Pressable>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>New Password (leave blank to keep current)</Text>
            <View style={styles.passwordRow}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                placeholder="New password..."
                placeholderTextColor={Colors.midGray}
                autoCapitalize="none"
              />
              <Pressable
                style={styles.eyeBtn}
                onPress={() => setShowPassword((v) => !v)}
              >
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={18}
                  color={Colors.gray}
                />
              </Pressable>
            </View>
          </View>

          <Pressable
            style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator size="small" color={Colors.white} />
            ) : (
              <Text style={styles.saveBtnText}>SAVE CHANGES</Text>
            )}
          </Pressable>
        </View>

        <Pressable style={styles.deleteBtn} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={16} color={Colors.error} />
          <Text style={styles.deleteBtnText}>Delete Staff Member</Text>
        </Pressable>
      </ScrollView>

      {/* Role Modal */}
      <Modal
        visible={roleModal}
        transparent
        animationType="slide"
        onRequestClose={() => setRoleModal(false)}
      >
        <Pressable style={styles.overlay} onPress={() => setRoleModal(false)} />
        <View style={[styles.bottomSheet, { paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.sheetHandle} />
          <Text style={styles.sheetTitle}>Select Role</Text>
          {ROLE_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[styles.roleOption, role === opt.value && styles.roleOptionActive]}
              onPress={() => { setRole(opt.value); setRoleModal(false); }}
            >
              <View style={styles.roleOptionLeft}>
                <View style={[styles.roleDotLg, { backgroundColor: opt.color }]} />
                <Text style={[styles.roleOptionLabel, { color: opt.color }]}>{opt.label}</Text>
              </View>
              {role === opt.value && (
                <Ionicons name="checkmark-circle" size={22} color={opt.color} />
              )}
            </TouchableOpacity>
          ))}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.screenBg },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  errorText: { fontSize: 14, color: Colors.error, fontFamily: "Inter_400Regular" },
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
  archiveBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: Colors.lightGray,
  },
  archiveBtnText: { fontSize: 12, fontFamily: "Inter_500Medium", color: Colors.gray },
  scroll: { flex: 1 },
  content: { padding: 16, gap: 14 },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  profileAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  profileAvatarText: { fontSize: 20, fontFamily: "Inter_700Bold" },
  profileInfo: { flex: 1, gap: 3 },
  profileName: { fontSize: 17, fontFamily: "Inter_700Bold", color: Colors.dark },
  profileEmail: { fontSize: 13, fontFamily: "Inter_400Regular", color: Colors.gray },
  archivedTag: {
    alignSelf: "flex-start",
    backgroundColor: Colors.midGray + "22",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 2,
  },
  archivedTagText: { fontSize: 11, fontFamily: "Inter_500Medium", color: Colors.gray },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 18,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
    gap: 14,
  },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold", color: Colors.dark },
  row: { flexDirection: "row", gap: 12 },
  field: { gap: 6 },
  label: { fontSize: 13, fontFamily: "Inter_500Medium", color: Colors.dark },
  input: {
    borderWidth: 1,
    borderColor: Colors.lightGray,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.dark,
  },
  selectBtn: {
    borderWidth: 1,
    borderColor: Colors.lightGray,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 11,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  selectedRoleRow: { flexDirection: "row", alignItems: "center", gap: 8, flex: 1 },
  roleDot: { width: 10, height: 10, borderRadius: 5 },
  selectBtnText: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", color: Colors.dark },
  passwordRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  eyeBtn: {
    width: 40,
    height: 42,
    borderWidth: 1,
    borderColor: Colors.lightGray,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtn: {
    backgroundColor: Colors.admin.color,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: Colors.white, fontSize: 13, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  deleteBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: Colors.error + "40",
    borderRadius: 12,
    backgroundColor: Colors.error + "08",
  },
  deleteBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: Colors.error },
  overlay: { flex: 1, backgroundColor: "#00000044" },
  bottomSheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 4,
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.lightGray,
    alignSelf: "center",
    marginBottom: 10,
  },
  sheetTitle: { fontSize: 16, fontFamily: "Inter_700Bold", color: Colors.dark, marginBottom: 6 },
  roleOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  roleOptionActive: { backgroundColor: Colors.screenBg },
  roleOptionLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  roleDotLg: { width: 14, height: 14, borderRadius: 7 },
  roleOptionLabel: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
