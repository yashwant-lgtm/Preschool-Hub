import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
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

const GRADES = [
  "Infant Care",
  "Playgroup",
  "Pre-Nursery",
  "Nursery",
  "Kindergarten 1",
  "Kindergarten 2",
  "Teacher",
];

interface Teacher {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function CreateClassScreen() {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState("");
  const [grade, setGrade] = useState("");
  const [description, setDescription] = useState("");
  const [selectedTeachers, setSelectedTeachers] = useState<Teacher[]>([]);
  const [allTeachers, setAllTeachers] = useState<Teacher[]>([]);
  const [gradeModalVisible, setGradeModalVisible] = useState(false);
  const [teacherModalVisible, setTeacherModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingTeachers, setLoadingTeachers] = useState(false);
  const nameRef = useRef<TextInput>(null);

  useEffect(() => {
    loadTeachers();
  }, []);

  const loadTeachers = async () => {
    try {
      setLoadingTeachers(true);
      const data = await api.get<Teacher[]>("/teachers");
      setAllTeachers(data);
    } catch {
      // not critical
    } finally {
      setLoadingTeachers(false);
    }
  };

  const toggleTeacher = (teacher: Teacher) => {
    setSelectedTeachers((prev) =>
      prev.some((t) => t.id === teacher.id)
        ? prev.filter((t) => t.id !== teacher.id)
        : [...prev, teacher]
    );
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Required", "Please enter a class name.");
      return;
    }
    if (!grade) {
      Alert.alert("Required", "Please select a grade.");
      return;
    }
    try {
      setSaving(true);
      await api.post("/classes", {
        name: name.trim(),
        grade,
        description: description.trim() || undefined,
        teacherIds: selectedTeachers.map((t) => t.id),
      });
      router.back();
    } catch (e: any) {
      Alert.alert("Error", e.message ?? "Failed to create class");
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
          <Text style={styles.backText}>Go back to classes list</Text>
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Form Card */}
        <View style={styles.card}>
          <Text style={styles.formTitle}>New Class</Text>
          <Text style={styles.formSubtitle}>Create a new class.</Text>

          {/* Name */}
          <View style={styles.field}>
            <Text style={styles.label}>Name</Text>
            <TextInput
              ref={nameRef}
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="e.g. Jolly Infants"
              placeholderTextColor={Colors.midGray}
              returnKeyType="next"
            />
          </View>

          {/* Grade */}
          <View style={styles.field}>
            <Text style={styles.label}>Grade</Text>
            <Pressable
              style={styles.selectBtn}
              onPress={() => setGradeModalVisible(true)}
            >
              <Text
                style={[styles.selectBtnText, !grade && styles.selectBtnPlaceholder]}
              >
                {grade || "Select grade..."}
              </Text>
              <Ionicons name="chevron-down" size={16} color={Colors.gray} />
            </Pressable>
          </View>

          {/* Description */}
          <View style={styles.field}>
            <Text style={styles.label}>Describe this class</Text>
            <TextInput
              style={[styles.input, styles.textarea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Optional description..."
              placeholderTextColor={Colors.midGray}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          {/* Teachers */}
          <View style={styles.field}>
            <Text style={styles.label}>Teachers for this class</Text>
            <Pressable
              style={styles.selectBtn}
              onPress={() => setTeacherModalVisible(true)}
            >
              {loadingTeachers ? (
                <ActivityIndicator size="small" color={Colors.gray} />
              ) : selectedTeachers.length === 0 ? (
                <Text style={styles.selectBtnPlaceholder}>Please select...</Text>
              ) : (
                <Text style={styles.selectBtnText} numberOfLines={1}>
                  {selectedTeachers.map((t) => t.name).join(", ")}
                </Text>
              )}
              <Ionicons name="chevron-down" size={16} color={Colors.gray} />
            </Pressable>

            {selectedTeachers.length > 0 && (
              <View style={styles.chips}>
                {selectedTeachers.map((t) => (
                  <View key={t.id} style={styles.chip}>
                    <Text style={styles.chipText}>{t.name}</Text>
                    <Pressable onPress={() => toggleTeacher(t)} hitSlop={4}>
                      <Ionicons name="close" size={13} color={Colors.babyBlue} />
                    </Pressable>
                  </View>
                ))}
              </View>
            )}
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

      {/* Grade Modal */}
      <Modal
        visible={gradeModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setGradeModalVisible(false)}
      >
        <Pressable style={styles.overlay} onPress={() => setGradeModalVisible(false)} />
        <View style={[styles.bottomSheet, { paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.sheetHandle} />
          <Text style={styles.sheetTitle}>Select Grade</Text>
          {GRADES.map((g) => (
            <TouchableOpacity
              key={g}
              style={[styles.sheetItem, grade === g && styles.sheetItemActive]}
              onPress={() => {
                setGrade(g);
                setGradeModalVisible(false);
              }}
            >
              <Text style={[styles.sheetItemText, grade === g && styles.sheetItemTextActive]}>
                {g}
              </Text>
              {grade === g && (
                <Ionicons name="checkmark" size={18} color={Colors.warmPink} />
              )}
            </TouchableOpacity>
          ))}
        </View>
      </Modal>

      {/* Teacher Select Modal */}
      <Modal
        visible={teacherModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setTeacherModalVisible(false)}
      >
        <Pressable style={styles.overlay} onPress={() => setTeacherModalVisible(false)} />
        <View style={[styles.bottomSheet, { maxHeight: "70%", paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.sheetHandle} />
          <Text style={styles.sheetTitle}>Select Teachers</Text>
          {allTeachers.length === 0 ? (
            <View style={styles.emptyTeachers}>
              <Ionicons name="person-outline" size={32} color={Colors.midGray} />
              <Text style={styles.emptyTeachersText}>
                No teachers found. Add teacher accounts first.
              </Text>
            </View>
          ) : (
            <FlatList
              data={allTeachers}
              keyExtractor={(t) => t.id}
              renderItem={({ item }) => {
                const selected = selectedTeachers.some((t) => t.id === item.id);
                return (
                  <TouchableOpacity
                    style={[styles.sheetItem, selected && styles.sheetItemActive]}
                    onPress={() => toggleTeacher(item)}
                  >
                    <View style={styles.teacherRow}>
                      <View style={styles.teacherAvatar}>
                        <Text style={styles.teacherAvatarText}>
                          {item.name.charAt(0).toUpperCase()}
                        </Text>
                      </View>
                      <View style={styles.teacherInfo}>
                        <Text style={[styles.sheetItemText, selected && styles.sheetItemTextActive]}>
                          {item.name}
                        </Text>
                        <Text style={styles.teacherEmail}>{item.email}</Text>
                      </View>
                    </View>
                    {selected && (
                      <Ionicons name="checkmark-circle" size={20} color={Colors.babyBlue} />
                    )}
                  </TouchableOpacity>
                );
              }}
            />
          )}
          <Pressable
            style={styles.doneBtn}
            onPress={() => setTeacherModalVisible(false)}
          >
            <Text style={styles.doneBtnText}>Done ({selectedTeachers.length} selected)</Text>
          </Pressable>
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
  backRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  backText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: Colors.babyBlue,
  },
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
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: Colors.dark,
    letterSpacing: -0.4,
  },
  formSubtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.gray,
    marginTop: -10,
  },
  field: { gap: 6 },
  label: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.dark,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.lightGray,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.dark,
    backgroundColor: Colors.white,
  },
  textarea: {
    height: 90,
    paddingTop: 10,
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
    backgroundColor: Colors.white,
  },
  selectBtnText: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.dark,
  },
  selectBtnPlaceholder: {
    color: Colors.midGray,
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 4,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Colors.babyBlue + "18",
    borderWidth: 1,
    borderColor: Colors.babyBlue + "40",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  chipText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.babyBlue,
  },
  saveBtn: {
    backgroundColor: Colors.warmPink,
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: "center",
    marginTop: 4,
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: {
    color: Colors.white,
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.5,
  },
  overlay: {
    flex: 1,
    backgroundColor: "#00000044",
  },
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
    maxHeight: "60%",
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.lightGray,
    alignSelf: "center",
    marginBottom: 14,
  },
  sheetTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: Colors.dark,
    marginBottom: 10,
  },
  sheetItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 13,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  sheetItemActive: {
    backgroundColor: Colors.warmPink + "0A",
  },
  sheetItemText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.dark,
  },
  sheetItemTextActive: {
    fontFamily: "Inter_600SemiBold",
    color: Colors.warmPink,
  },
  teacherRow: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
  teacherAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.babyBlue + "22",
    alignItems: "center",
    justifyContent: "center",
  },
  teacherAvatarText: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: Colors.babyBlue,
  },
  teacherInfo: { flex: 1 },
  teacherEmail: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.gray,
  },
  emptyTeachers: {
    alignItems: "center",
    gap: 8,
    paddingVertical: 24,
  },
  emptyTeachersText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.gray,
    textAlign: "center",
    paddingHorizontal: 20,
  },
  doneBtn: {
    marginTop: 14,
    backgroundColor: Colors.babyBlue,
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: "center",
  },
  doneBtnText: {
    color: Colors.white,
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
});
