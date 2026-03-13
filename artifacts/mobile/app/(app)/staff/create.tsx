import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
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

interface RoleOption {
  value: StaffRole;
  label: string;
  color: string;
  permissions: string[];
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    value: "super_admin",
    label: "Super Admin",
    color: Colors.admin.color,
    permissions: [
      "Full access to all features",
      "Manage all staff, students, family members",
      "Manage all classes and reports",
      "System settings and configuration",
    ],
  },
  {
    value: "admin",
    label: "Admin",
    color: Colors.warmPink,
    permissions: [
      "Manage Staff, Students, Family member of students",
      "Manage all class",
      "Manage all message groups",
      "Access to all reports",
      "Manage to all updates",
    ],
  },
  {
    value: "teacher",
    label: "Teacher",
    color: Colors.babyBlue,
    permissions: [
      "Manage classes assigned",
      "Manage message groups assigned",
      "Manage updates for classes and students assigned",
    ],
  },
];

export default function CreateStaffScreen() {
  const insets = useSafeAreaInsets();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<StaffRole | null>(null);
  const [roleModal, setRoleModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const selectedRoleOption = ROLE_OPTIONS.find((r) => r.value === role);

  const handleSave = async () => {
    if (!firstName.trim()) {
      Alert.alert("Required", "First name is required.");
      return;
    }
    if (!lastName.trim()) {
      Alert.alert("Required", "Last name is required.");
      return;
    }
    if (!email.trim()) {
      Alert.alert("Required", "Email is required.");
      return;
    }
    if (!role) {
      Alert.alert("Required", "Please select a role.");
      return;
    }

    try {
      setSaving(true);
      const result = await api.post<{ name: string; tempPassword: string }>(
        "/staff",
        { firstName, lastName, email, role }
      );
      Alert.alert(
        "Staff Created",
        `${result.name} has been created.\n\nTemporary password: Welcome@123\n\nPlease ask them to change it after first login.`,
        [{ text: "OK", onPress: () => router.back() }]
      );
    } catch (e: any) {
      Alert.alert("Error", e.message ?? "Failed to create staff");
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backRow}>
          <Ionicons name="arrow-back" size={16} color={Colors.babyBlue} />
          <Text style={styles.backText}>Go back to staff list</Text>
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <Text style={styles.formTitle}>Create a new staff user</Text>
          <Text style={styles.formSubtitle}>
            Create a new staff user with their information and email address.
          </Text>

          {/* First Name */}
          <View style={styles.field}>
            <Text style={styles.label}>First Name</Text>
            <TextInput
              style={styles.input}
              value={firstName}
              onChangeText={setFirstName}
              placeholder="Enter first name"
              placeholderTextColor={Colors.midGray}
              autoCapitalize="words"
              returnKeyType="next"
            />
          </View>

          {/* Last Name */}
          <View style={styles.field}>
            <Text style={styles.label}>Last Name</Text>
            <TextInput
              style={styles.input}
              value={lastName}
              onChangeText={setLastName}
              placeholder="Enter last name"
              placeholderTextColor={Colors.midGray}
              autoCapitalize="words"
              returnKeyType="next"
            />
          </View>

          {/* Email */}
          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="Enter email address"
              placeholderTextColor={Colors.midGray}
              keyboardType="email-address"
              autoCapitalize="none"
              returnKeyType="next"
            />
          </View>

          {/* Role */}
          <View style={styles.field}>
            <Text style={styles.label}>Role</Text>
            <Pressable style={styles.selectBtn} onPress={() => setRoleModal(true)}>
              {role ? (
                <View style={styles.selectedRoleRow}>
                  <View
                    style={[
                      styles.roleDot,
                      { backgroundColor: selectedRoleOption?.color },
                    ]}
                  />
                  <Text style={styles.selectBtnText}>{selectedRoleOption?.label}</Text>
                </View>
              ) : (
                <Text style={styles.placeholder}>Select a role</Text>
              )}
              <Ionicons name="chevron-down" size={16} color={Colors.gray} />
            </Pressable>
          </View>

          {/* Role Permissions Description */}
          <View style={styles.permissionsCard}>
            {ROLE_OPTIONS.map((opt) => (
              <View key={opt.value} style={styles.permRow}>
                <Text style={[styles.permRole, { color: opt.color }]}>{opt.label}</Text>
                <View style={styles.permList}>
                  {opt.permissions.map((p, i) => (
                    <View key={i} style={styles.permItem}>
                      <View style={[styles.bullet, { backgroundColor: opt.color }]} />
                      <Text style={styles.permText}>{p}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>

          {/* Save */}
          <Pressable
            style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator size="small" color={Colors.white} />
            ) : (
              <Text style={styles.saveBtnText}>SAVE</Text>
            )}
          </Pressable>
        </View>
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
              onPress={() => {
                setRole(opt.value);
                setRoleModal(false);
              }}
            >
              <View style={styles.roleOptionLeft}>
                <View style={[styles.roleDotLg, { backgroundColor: opt.color }]} />
                <View>
                  <Text style={[styles.roleOptionLabel, { color: opt.color }]}>
                    {opt.label}
                  </Text>
                  <Text style={styles.roleOptionSub} numberOfLines={1}>
                    {opt.permissions[0]}
                  </Text>
                </View>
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
  header: {
    backgroundColor: Colors.white,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  backRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  backText: { fontSize: 14, fontFamily: "Inter_500Medium", color: Colors.babyBlue },
  scroll: { flex: 1 },
  content: { padding: 20 },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
    gap: 18,
  },
  formTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: Colors.dark,
    letterSpacing: -0.3,
  },
  formSubtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.gray,
    marginTop: -10,
  },
  field: { gap: 6 },
  label: { fontSize: 13, fontFamily: "Inter_500Medium", color: Colors.dark },
  input: {
    borderWidth: 1,
    borderColor: Colors.lightGray,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 11,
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
  placeholder: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", color: Colors.midGray },
  permissionsCard: {
    backgroundColor: Colors.screenBg,
    borderRadius: 10,
    padding: 14,
    gap: 16,
    borderWidth: 1,
    borderColor: Colors.lightGray,
  },
  permRow: { flexDirection: "row", gap: 12 },
  permRole: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    width: 80,
    paddingTop: 1,
  },
  permList: { flex: 1, gap: 4 },
  permItem: { flexDirection: "row", alignItems: "flex-start", gap: 6 },
  bullet: { width: 5, height: 5, borderRadius: 3, marginTop: 6 },
  permText: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular", color: Colors.darkGray, lineHeight: 17 },
  saveBtn: {
    backgroundColor: Colors.warmPink,
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: "center",
    marginTop: 4,
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: Colors.white, fontSize: 14, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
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
  roleOptionSub: { fontSize: 11, fontFamily: "Inter_400Regular", color: Colors.gray, marginTop: 1 },
});
