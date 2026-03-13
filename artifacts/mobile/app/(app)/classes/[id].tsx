import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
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
interface Student {
  id: string;
  name: string;
  dateOfBirth?: string;
  notes?: string;
}
interface ClassDetail {
  id: string;
  name: string;
  grade: string;
  description?: string;
  status: "active" | "archived";
  teachers: Teacher[];
  students: Student[];
}

export default function ClassDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const [cls, setCls] = useState<ClassDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Edit form state
  const [name, setName] = useState("");
  const [grade, setGrade] = useState("");
  const [description, setDescription] = useState("");

  // All available teachers / students
  const [allTeachers, setAllTeachers] = useState<Teacher[]>([]);
  const [allStudents, setAllStudents] = useState<Student[]>([]);

  // Modals
  const [gradeModal, setGradeModal] = useState(false);
  const [teacherModal, setTeacherModal] = useState(false);
  const [studentModal, setStudentModal] = useState(false);
  const [addStudentModal, setAddStudentModal] = useState(false);
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentDob, setNewStudentDob] = useState("");
  const [addingStudent, setAddingStudent] = useState(false);

  const fetchClass = useCallback(async () => {
    try {
      setLoading(true);
      const [data, teachers, students] = await Promise.all([
        api.get<ClassDetail>(`/classes/${id}`),
        api.get<Teacher[]>("/teachers"),
        api.get<Student[]>("/students"),
      ]);
      setCls(data);
      setName(data.name);
      setGrade(data.grade);
      setDescription(data.description ?? "");
      setAllTeachers(teachers);
      setAllStudents(students);
    } catch (e: any) {
      Alert.alert("Error", e.message ?? "Failed to load class");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchClass();
  }, [fetchClass]);

  const handleSave = async () => {
    if (!name.trim() || !grade) {
      Alert.alert("Required", "Name and grade are required.");
      return;
    }
    try {
      setSaving(true);
      const updated = await api.put<ClassDetail>(`/classes/${id}`, {
        name: name.trim(),
        grade,
        description: description.trim() || undefined,
        teacherIds: cls?.teachers.map((t) => t.id) ?? [],
      });
      setCls(updated);
      Alert.alert("Saved", "Class updated successfully.");
    } catch (e: any) {
      Alert.alert("Error", e.message ?? "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleAddTeacher = async (teacher: Teacher) => {
    if (cls?.teachers.some((t) => t.id === teacher.id)) return;
    try {
      await api.post(`/classes/${id}/teachers`, { teacherId: teacher.id });
      setCls((prev) =>
        prev ? { ...prev, teachers: [...prev.teachers, teacher] } : prev
      );
    } catch (e: any) {
      Alert.alert("Error", e.message);
    }
  };

  const handleRemoveTeacher = async (teacherId: string) => {
    Alert.alert("Remove Teacher", "Remove this teacher from the class?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: async () => {
          try {
            await api.delete(`/classes/${id}/teachers/${teacherId}`);
            setCls((prev) =>
              prev
                ? { ...prev, teachers: prev.teachers.filter((t) => t.id !== teacherId) }
                : prev
            );
          } catch (e: any) {
            Alert.alert("Error", e.message);
          }
        },
      },
    ]);
  };

  const handleAddExistingStudent = async (student: Student) => {
    if (cls?.students.some((s) => s.id === student.id)) return;
    try {
      await api.post(`/classes/${id}/students`, { studentId: student.id });
      setCls((prev) =>
        prev ? { ...prev, students: [...prev.students, student] } : prev
      );
    } catch (e: any) {
      Alert.alert("Error", e.message);
    }
  };

  const handleCreateAndAddStudent = async () => {
    if (!newStudentName.trim()) {
      Alert.alert("Required", "Student name is required.");
      return;
    }
    try {
      setAddingStudent(true);
      const student = await api.post<Student>("/students", {
        name: newStudentName.trim(),
        dateOfBirth: newStudentDob.trim() || undefined,
      });
      await api.post(`/classes/${id}/students`, { studentId: student.id });
      setCls((prev) =>
        prev ? { ...prev, students: [...prev.students, student] } : prev
      );
      setAllStudents((prev) => [...prev, student]);
      setNewStudentName("");
      setNewStudentDob("");
      setAddStudentModal(false);
    } catch (e: any) {
      Alert.alert("Error", e.message);
    } finally {
      setAddingStudent(false);
    }
  };

  const handleRemoveStudent = async (studentId: string) => {
    Alert.alert("Remove Student", "Remove this student from the class?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: async () => {
          try {
            await api.delete(`/classes/${id}/students/${studentId}`);
            setCls((prev) =>
              prev
                ? { ...prev, students: prev.students.filter((s) => s.id !== studentId) }
                : prev
            );
          } catch (e: any) {
            Alert.alert("Error", e.message);
          }
        },
      },
    ]);
  };

  const handleArchiveToggle = async () => {
    const newStatus = cls?.status === "active" ? "archived" : "active";
    Alert.alert(
      newStatus === "archived" ? "Archive Class" : "Restore Class",
      newStatus === "archived"
        ? "Archive this class?"
        : "Restore this class to active?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: newStatus === "archived" ? "Archive" : "Restore",
          onPress: async () => {
            try {
              const updated = await api.post<ClassDetail>(`/classes/${id}/archive`, { status: newStatus });
              setCls(updated);
            } catch (e: any) {
              Alert.alert("Error", e.message);
            }
          },
        },
      ]
    );
  };

  const handleDeleteClass = () => {
    Alert.alert("Delete Class", "This action cannot be undone. Delete this class?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await api.delete(`/classes/${id}`);
            router.back();
          } catch (e: any) {
            Alert.alert("Error", e.message);
          }
        },
      },
    ]);
  };

  const availableStudents = allStudents.filter(
    (s) => !cls?.students.some((cs) => cs.id === s.id)
  );

  if (loading) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={Colors.admin.color} />
      </View>
    );
  }

  if (!cls) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <Text style={styles.errorText}>Class not found.</Text>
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
          Edit Class
        </Text>
        <Pressable onPress={handleArchiveToggle} style={styles.archiveBtn}>
          <Ionicons
            name={cls.status === "archived" ? "refresh" : "archive-outline"}
            size={16}
            color={Colors.gray}
          />
          <Text style={styles.archiveBtnText}>
            {cls.status === "archived" ? "Restore" : "Archive"}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Class Info Card */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Class Details</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Name</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholderTextColor={Colors.midGray}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Grade</Text>
            <Pressable style={styles.selectBtn} onPress={() => setGradeModal(true)}>
              <Text style={[styles.selectBtnText, !grade && styles.placeholder]}>
                {grade || "Select grade..."}
              </Text>
              <Ionicons name="chevron-down" size={16} color={Colors.gray} />
            </Pressable>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textarea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Optional..."
              placeholderTextColor={Colors.midGray}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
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

        {/* Teachers Section */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Teachers ({cls.teachers.length})
            </Text>
            <Pressable
              style={styles.addMemberBtn}
              onPress={() => setTeacherModal(true)}
            >
              <Ionicons name="add" size={15} color={Colors.babyBlue} />
              <Text style={styles.addMemberBtnText}>Add Teacher</Text>
            </Pressable>
          </View>

          {cls.teachers.length === 0 ? (
            <Text style={styles.emptyMember}>No teachers assigned yet.</Text>
          ) : (
            cls.teachers.map((t) => (
              <View key={t.id} style={styles.memberRow}>
                <View style={styles.memberAvatar}>
                  <Text style={styles.memberAvatarText}>
                    {t.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.memberInfo}>
                  <Text style={styles.memberName}>{t.name}</Text>
                  <Text style={styles.memberSub}>{t.email}</Text>
                </View>
                <Pressable
                  onPress={() => handleRemoveTeacher(t.id)}
                  style={styles.removeBtn}
                  hitSlop={6}
                >
                  <Ionicons name="close-circle" size={20} color={Colors.error} />
                </Pressable>
              </View>
            ))
          )}
        </View>

        {/* Students Section */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Students ({cls.students.length})
            </Text>
            <View style={styles.studentActions}>
              <Pressable
                style={styles.addMemberBtn}
                onPress={() => setStudentModal(true)}
              >
                <Ionicons name="person-add-outline" size={14} color={Colors.warmPink} />
                <Text style={[styles.addMemberBtnText, { color: Colors.warmPink }]}>
                  Existing
                </Text>
              </Pressable>
              <Pressable
                style={[styles.addMemberBtn, { backgroundColor: Colors.warmPink + "14" }]}
                onPress={() => setAddStudentModal(true)}
              >
                <Ionicons name="add" size={15} color={Colors.warmPink} />
                <Text style={[styles.addMemberBtnText, { color: Colors.warmPink }]}>
                  New
                </Text>
              </Pressable>
            </View>
          </View>

          {cls.students.length === 0 ? (
            <Text style={styles.emptyMember}>No students enrolled yet.</Text>
          ) : (
            cls.students.map((s) => (
              <View key={s.id} style={styles.memberRow}>
                <View style={[styles.memberAvatar, { backgroundColor: Colors.warmPink + "18" }]}>
                  <Text style={[styles.memberAvatarText, { color: Colors.warmPink }]}>
                    {s.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.memberInfo}>
                  <Text style={styles.memberName}>{s.name}</Text>
                  {s.dateOfBirth && (
                    <Text style={styles.memberSub}>DOB: {s.dateOfBirth}</Text>
                  )}
                </View>
                <Pressable
                  onPress={() => handleRemoveStudent(s.id)}
                  style={styles.removeBtn}
                  hitSlop={6}
                >
                  <Ionicons name="close-circle" size={20} color={Colors.error} />
                </Pressable>
              </View>
            ))
          )}
        </View>

        {/* Delete */}
        <Pressable style={styles.deleteBtn} onPress={handleDeleteClass}>
          <Ionicons name="trash-outline" size={16} color={Colors.error} />
          <Text style={styles.deleteBtnText}>Delete Class</Text>
        </Pressable>
      </ScrollView>

      {/* Grade Modal */}
      <Modal visible={gradeModal} transparent animationType="slide" onRequestClose={() => setGradeModal(false)}>
        <Pressable style={styles.overlay} onPress={() => setGradeModal(false)} />
        <View style={[styles.bottomSheet, { paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.sheetHandle} />
          <Text style={styles.sheetTitle}>Select Grade</Text>
          {GRADES.map((g) => (
            <TouchableOpacity
              key={g}
              style={[styles.sheetItem, grade === g && styles.sheetItemActive]}
              onPress={() => { setGrade(g); setGradeModal(false); }}
            >
              <Text style={[styles.sheetItemText, grade === g && styles.sheetItemActive && { color: Colors.warmPink, fontFamily: "Inter_600SemiBold" }]}>{g}</Text>
              {grade === g && <Ionicons name="checkmark" size={18} color={Colors.warmPink} />}
            </TouchableOpacity>
          ))}
        </View>
      </Modal>

      {/* Add Teacher Modal */}
      <Modal visible={teacherModal} transparent animationType="slide" onRequestClose={() => setTeacherModal(false)}>
        <Pressable style={styles.overlay} onPress={() => setTeacherModal(false)} />
        <View style={[styles.bottomSheet, { maxHeight: "65%", paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.sheetHandle} />
          <Text style={styles.sheetTitle}>Add Teacher</Text>
          <FlatList
            data={allTeachers.filter((t) => !cls.teachers.some((ct) => ct.id === t.id))}
            keyExtractor={(t) => t.id}
            ListEmptyComponent={<Text style={styles.emptyMember}>All teachers already assigned.</Text>}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.sheetItem}
                onPress={() => { handleAddTeacher(item); setTeacherModal(false); }}
              >
                <View style={styles.teacherRow}>
                  <View style={styles.memberAvatar}>
                    <Text style={styles.memberAvatarText}>{item.name.charAt(0).toUpperCase()}</Text>
                  </View>
                  <View style={styles.memberInfo}>
                    <Text style={styles.sheetItemText}>{item.name}</Text>
                    <Text style={styles.memberSub}>{item.email}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            )}
          />
        </View>
      </Modal>

      {/* Add Existing Student Modal */}
      <Modal visible={studentModal} transparent animationType="slide" onRequestClose={() => setStudentModal(false)}>
        <Pressable style={styles.overlay} onPress={() => setStudentModal(false)} />
        <View style={[styles.bottomSheet, { maxHeight: "65%", paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.sheetHandle} />
          <Text style={styles.sheetTitle}>Add Existing Student</Text>
          <FlatList
            data={availableStudents}
            keyExtractor={(s) => s.id}
            ListEmptyComponent={<Text style={styles.emptyMember}>No unassigned students found.</Text>}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.sheetItem}
                onPress={() => { handleAddExistingStudent(item); setStudentModal(false); }}
              >
                <View style={styles.teacherRow}>
                  <View style={[styles.memberAvatar, { backgroundColor: Colors.warmPink + "18" }]}>
                    <Text style={[styles.memberAvatarText, { color: Colors.warmPink }]}>{item.name.charAt(0).toUpperCase()}</Text>
                  </View>
                  <View style={styles.memberInfo}>
                    <Text style={styles.sheetItemText}>{item.name}</Text>
                    {item.dateOfBirth && <Text style={styles.memberSub}>DOB: {item.dateOfBirth}</Text>}
                  </View>
                </View>
              </TouchableOpacity>
            )}
          />
        </View>
      </Modal>

      {/* Create New Student Modal */}
      <Modal visible={addStudentModal} transparent animationType="slide" onRequestClose={() => setAddStudentModal(false)}>
        <Pressable style={styles.overlay} onPress={() => setAddStudentModal(false)} />
        <View style={[styles.bottomSheet, { paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.sheetHandle} />
          <Text style={styles.sheetTitle}>Add New Student</Text>
          <View style={styles.field}>
            <Text style={styles.label}>Student Name *</Text>
            <TextInput
              style={styles.input}
              value={newStudentName}
              onChangeText={setNewStudentName}
              placeholder="Full name"
              placeholderTextColor={Colors.midGray}
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Date of Birth (optional)</Text>
            <TextInput
              style={styles.input}
              value={newStudentDob}
              onChangeText={setNewStudentDob}
              placeholder="e.g. 2021-03-15"
              placeholderTextColor={Colors.midGray}
            />
          </View>
          <Pressable
            style={[styles.saveBtn, addingStudent && styles.saveBtnDisabled]}
            onPress={handleCreateAndAddStudent}
            disabled={addingStudent}
          >
            {addingStudent ? (
              <ActivityIndicator size="small" color={Colors.white} />
            ) : (
              <Text style={styles.saveBtnText}>ADD STUDENT</Text>
            )}
          </Pressable>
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
  archiveBtnText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.gray,
  },
  scroll: { flex: 1 },
  content: { padding: 16, gap: 14 },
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
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: Colors.dark,
  },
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
  textarea: { height: 80, paddingTop: 10, textAlignVertical: "top" },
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
  selectBtnText: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", color: Colors.dark },
  placeholder: { color: Colors.midGray },
  saveBtn: {
    backgroundColor: Colors.admin.color,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 4,
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: Colors.white, fontSize: 13, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  addMemberBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.babyBlue + "14",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addMemberBtnText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    color: Colors.babyBlue,
  },
  studentActions: { flexDirection: "row", gap: 8 },
  emptyMember: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.gray,
    paddingVertical: 8,
    textAlign: "center",
  },
  memberRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  memberAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.babyBlue + "20",
    alignItems: "center",
    justifyContent: "center",
  },
  memberAvatarText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: Colors.babyBlue,
  },
  memberInfo: { flex: 1 },
  memberName: { fontSize: 14, fontFamily: "Inter_500Medium", color: Colors.dark },
  memberSub: { fontSize: 11, fontFamily: "Inter_400Regular", color: Colors.gray },
  removeBtn: { padding: 4 },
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
  deleteBtnText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.error,
  },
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
    gap: 10,
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.lightGray,
    alignSelf: "center",
  },
  sheetTitle: { fontSize: 16, fontFamily: "Inter_700Bold", color: Colors.dark },
  sheetItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  sheetItemActive: { backgroundColor: Colors.warmPink + "0A" },
  sheetItemText: { fontSize: 14, fontFamily: "Inter_400Regular", color: Colors.dark },
  teacherRow: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
});
