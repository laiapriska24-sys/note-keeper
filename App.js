import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── AsyncStorage Keys ───────────────────────────────────────────────────────
const STORAGE_KEY_NOTES = '@notekeeper_notes';
const STORAGE_KEY_THEME = '@notekeeper_dark_mode';
const STORAGE_KEY_SORT  = '@notekeeper_sort';

// ─── Helper: save notes ke AsyncStorage ─────────────────────────────────────
const saveNotes = async (notesArray) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY_NOTES, JSON.stringify(notesArray));
  } catch (e) {
    console.error('Gagal menyimpan catatan:', e);
  }
};

export default function App() {
  // ── State ─────────────────────────────────────────────────────────────────
  const [notes, setNotes]             = useState([]);
  const [inputText, setInputText]     = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDarkMode, setIsDarkMode]   = useState(true); // default dark (sesuai preview)
  const [editingId, setEditingId]     = useState(null);
  const [editText, setEditText]       = useState('');
  const [sortMode, setSortMode]       = useState('newest');
  const [isLoading, setIsLoading]     = useState(true);

  // ── Load data saat app pertama dibuka (READ) ─────────────────────────────
  useEffect(() => {
    const loadData = async () => {
      try {
        const rawNotes = await AsyncStorage.getItem(STORAGE_KEY_NOTES);
        if (rawNotes !== null) setNotes(JSON.parse(rawNotes));

        const rawTheme = await AsyncStorage.getItem(STORAGE_KEY_THEME);
        if (rawTheme !== null) setIsDarkMode(JSON.parse(rawTheme));

        const rawSort = await AsyncStorage.getItem(STORAGE_KEY_SORT);
        if (rawSort !== null) setSortMode(JSON.parse(rawSort));
      } catch (e) {
        console.error('Gagal memuat data:', e);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  // ── CREATE ────────────────────────────────────────────────────────────────
  const handleCreate = useCallback(async () => {
    const trimmed = inputText.trim();
    if (!trimmed) {
      Alert.alert('⚠️ Input Kosong', 'Tulis catatan dulu sebelum menyimpan!');
      return;
    }
    const newNote = {
      id: Date.now().toString(),
      text: trimmed,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    const updated = [newNote, ...notes];
    setNotes(updated);
    await saveNotes(updated);
    setInputText('');
  }, [inputText, notes]);

  // ── DELETE ────────────────────────────────────────────────────────────────
  const handleDelete = useCallback((id, text) => {
    Alert.alert(
      '🗑️ Hapus Catatan?',
      `"${text.length > 50 ? text.substring(0, 50) + '...' : text}"`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            const updated = notes.filter((n) => n.id !== id);
            setNotes(updated);
            await saveNotes(updated);
          },
        },
      ]
    );
  }, [notes]);

  // ── DELETE ALL ────────────────────────────────────────────────────────────
  const handleDeleteAll = useCallback(() => {
    if (notes.length === 0) return;
    Alert.alert(
      '🧹 Hapus Semua?',
      `Yakin ingin menghapus semua ${notes.length} catatan?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus Semua',
          style: 'destructive',
          onPress: async () => {
            setNotes([]);
            await AsyncStorage.removeItem(STORAGE_KEY_NOTES);
          },
        },
      ]
    );
  }, [notes]);

  // ── TOGGLE SELESAI ────────────────────────────────────────────────────────
  const handleToggleComplete = useCallback(async (id) => {
    const updated = notes.map((n) =>
      n.id === id ? { ...n, completed: !n.completed } : n
    );
    setNotes(updated);
    await saveNotes(updated);
  }, [notes]);

  // ── START EDIT ────────────────────────────────────────────────────────────
  const startEdit = useCallback((note) => {
    setEditingId(note.id);
    setEditText(note.text);
  }, []);

  // ── SAVE EDIT ─────────────────────────────────────────────────────────────
  const saveEdit = useCallback(async () => {
    const trimmed = editText.trim();
    if (!trimmed) {
      Alert.alert('⚠️ Teks Kosong', 'Catatan tidak boleh kosong!');
      return;
    }
    const updated = notes.map((n) =>
      n.id === editingId ? { ...n, text: trimmed } : n
    );
    setNotes(updated);
    await saveNotes(updated);
    setEditingId(null);
    setEditText('');
  }, [editText, editingId, notes]);

  const cancelEdit = useCallback(() => {
    setEditingId(null);
    setEditText('');
  }, []);

  // ── DARK MODE ─────────────────────────────────────────────────────────────
  const handleToggleDarkMode = useCallback(async () => {
    const newVal = !isDarkMode;
    setIsDarkMode(newVal);
    await AsyncStorage.setItem(STORAGE_KEY_THEME, JSON.stringify(newVal));
  }, [isDarkMode]);

  // ── SORT ──────────────────────────────────────────────────────────────────
  const handleSortCycle = useCallback(async () => {
    const modes = ['newest', 'oldest', 'az'];
    const next = modes[(modes.indexOf(sortMode) + 1) % modes.length];
    setSortMode(next);
    await AsyncStorage.setItem(STORAGE_KEY_SORT, JSON.stringify(next));
  }, [sortMode]);

  // ── FILTER + SORT ─────────────────────────────────────────────────────────
  const filteredNotes = notes
    .filter((n) => n.text.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortMode === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortMode === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortMode === 'az')     return a.text.localeCompare(b.text);
      return 0;
    });

  // ── Format tanggal ────────────────────────────────────────────────────────
  const formatDate = (iso) => {
    const d = new Date(iso);
    const pad = (n) => n.toString().padStart(2, '0');
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const sortLabel = { newest: '🔽 Terbaru', oldest: '🔼 Terlama', az: '🔤 A-Z' };

  // ── Theme colors ──────────────────────────────────────────────────────────
  const C = isDarkMode ? DARK : LIGHT;

  // ── RENDER ITEM ───────────────────────────────────────────────────────────
  const renderItem = ({ item }) => (
    <View style={[styles.noteCard, { backgroundColor: C.card, shadowColor: C.shadow }]}>
      {editingId === item.id ? (
        // ── Mode Edit
        <View>
          <TextInput
            style={[styles.editInput, {
              borderColor: '#00b894',
              backgroundColor: C.editBg,
              color: C.text,
            }]}
            value={editText}
            onChangeText={setEditText}
            multiline
            autoFocus
          />
          <View style={styles.rowGap}>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#00b894', flex: 1 }]}
              onPress={saveEdit}
            >
              <Text style={styles.actionBtnText}>✅ Simpan</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#636e72', flex: 1 }]}
              onPress={cancelEdit}
            >
              <Text style={styles.actionBtnText}>❌ Batal</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        // ── Mode Normal
        <View>
          <TouchableOpacity onPress={() => handleToggleComplete(item.id)} activeOpacity={0.7}>
            <Text style={[
              styles.noteText,
              { color: C.text },
              item.completed && styles.noteTextDone,
            ]}>
              {item.completed ? '✅ ' : '⬜ '}{item.text}
            </Text>
          </TouchableOpacity>

          {/* Timestamp — Level 3 */}
          <Text style={[styles.timestamp, { color: C.sub }]}>
            🕐 {formatDate(item.createdAt)}
          </Text>

          <View style={styles.rowGap}>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#0984e3', flex: 1 }]}
              onPress={() => startEdit(item)}
            >
              <Text style={styles.actionBtnText}>✏️ Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#d63031', flex: 1 }]}
              onPress={() => handleDelete(item.id, item.text)}
            >
              <Text style={styles.actionBtnText}>🗑️ Hapus</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );

  // ── Loading screen ────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <View style={[styles.loadingWrap, { backgroundColor: DARK.bg }]}>
        <Text style={{ fontSize: 48 }}>💾</Text>
        <Text style={{ color: '#00b894', fontSize: 16, marginTop: 12, fontWeight: '700' }}>
          Memuat catatan...
        </Text>
      </View>
    );
  }

  // ── MAIN RENDER ───────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: C.bg }]}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={C.headerBg}
      />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >

        {/* ── HEADER ── */}
        <View style={[styles.header, {
          backgroundColor: C.headerBg,
          borderBottomColor: C.border,
        }]}>
          <View>
            <Text style={[styles.headerTitle, { color: C.text }]}>📝 NoteKeeper</Text>
            <Text style={[styles.headerSub, { color: C.sub }]}>
              {notes.length} catatan tersimpan
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.themeToggle, { backgroundColor: C.toggleBg }]}
            onPress={handleToggleDarkMode}
          >
            <Text style={{ fontSize: 20 }}>{isDarkMode ? '☀️' : '🌙'}</Text>
          </TouchableOpacity>
        </View>

        {/* ── INPUT TAMBAH CATATAN ── */}
        <View style={[styles.inputCard, {
          backgroundColor: C.card,
          shadowColor: C.shadow,
        }]}>
          <TextInput
            style={[styles.textInput, { color: C.text }]}
            placeholder="Tulis catatan baru..."
            placeholderTextColor={C.placeholder}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
            onSubmitEditing={handleCreate}
            blurOnSubmit={false}
          />
          <TouchableOpacity style={styles.addBtn} onPress={handleCreate} activeOpacity={0.85}>
            <Text style={styles.addBtnText}>+ Tambah Catatan</Text>
          </TouchableOpacity>
        </View>

        {/* ── SEARCH BAR ── */}
        <View style={[styles.searchWrap, {
          backgroundColor: C.card,
          borderColor: C.border,
        }]}>
          <Text style={{ color: C.sub, marginRight: 6 }}>🔍</Text>
          <TextInput
            style={[styles.searchInput, { color: C.text }]}
            placeholder="Cari catatan..."
            placeholderTextColor={C.placeholder}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearBtn}>
              <Text style={{ color: '#d63031', fontWeight: 'bold', fontSize: 14 }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* ── TOOLBAR ── */}
        <View style={styles.toolbar}>
          <TouchableOpacity
            style={[styles.sortBtn, { borderColor: '#00b894', backgroundColor: C.sortBg }]}
            onPress={handleSortCycle}
          >
            <Text style={[styles.sortBtnText, { color: '#00b894' }]}>
              {sortLabel[sortMode]}
            </Text>
          </TouchableOpacity>

          <Text style={[styles.countText, { color: C.sub }]}>
            {filteredNotes.length} dari {notes.length}
          </Text>

          {notes.length > 0 && (
            <TouchableOpacity style={styles.delAllBtn} onPress={handleDeleteAll}>
              <Text style={styles.delAllText}>🧹 Hapus Semua</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* ── DAFTAR CATATAN (FlatList) ── */}
        <FlatList
          data={filteredNotes}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Text style={styles.emptyIcon}>📭</Text>
              <Text style={[styles.emptyTitle, { color: C.text }]}>
                {searchQuery ? 'Tidak ada hasil pencarian' : 'Belum ada catatan'}
              </Text>
              <Text style={[styles.emptySub, { color: C.sub }]}>
                {searchQuery
                  ? `Tidak ada catatan yang cocok dengan "${searchQuery}"`
                  : 'Tulis catatan pertamamu di atas!'}
              </Text>
            </View>
          }
          ListFooterComponent={
            <View style={styles.badgeSection}>
              <View style={styles.badgeRow}>
                <View style={[styles.badge]}><Text style={styles.badgeText}>✅ CREATE</Text></View>
                <View style={[styles.badge]}><Text style={styles.badgeText}>📖 READ</Text></View>
                <View style={[styles.badge]}><Text style={styles.badgeText}>✏️ UPDATE</Text></View>
                <View style={[styles.badge]}><Text style={styles.badgeText}>🗑️ DELETE</Text></View>
              </View>
              <View style={styles.badgeRow}>
                <View style={[styles.badge]}><Text style={styles.badgeText}>💾 AsyncStorage</Text></View>
                <View style={[styles.badge]}><Text style={styles.badgeText}>🔍 Search</Text></View>
                <View style={[styles.badge]}><Text style={styles.badgeText}>🌙 Dark Mode</Text></View>
              </View>
              <View style={styles.badgeRow}>
                <View style={[styles.badge]}><Text style={styles.badgeText}>🕐 Timestamp</Text></View>
                <View style={[styles.badge]}><Text style={styles.badgeText}>🔽 Sorting</Text></View>
                <View style={[styles.badge]}><Text style={styles.badgeText}>🧹 Hapus Semua</Text></View>
              </View>
            </View>
          }
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── COLORS ───────────────────────────────────────────────────────────────────
const DARK = {
  bg:         '#1e272e',
  headerBg:   '#2d3436',
  card:       '#2d3436',
  text:       '#f5f6fa',
  sub:        '#95a5a6',
  border:     '#4a5568',
  placeholder:'#636e72',
  shadow:     '#000000',
  toggleBg:   '#1e272e',
  sortBg:     '#1e3a2f',
  editBg:     '#1e272e',
};
const LIGHT = {
  bg:         '#f0f4f8',
  headerBg:   '#ffffff',
  card:       '#ffffff',
  text:       '#2d3436',
  sub:        '#636e72',
  border:     '#e0e0e0',
  placeholder:'#b2bec3',
  shadow:     '#000000',
  toggleBg:   '#f0f4f8',
  sortBg:     '#e8f5e9',
  editBg:     '#f9f9f9',
};

// ─── STYLES ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safeArea:    { flex: 1 },
  loadingWrap: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 22, fontWeight: '800' },
  headerSub:   { fontSize: 11, marginTop: 2 },
  themeToggle: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
  },

  // Input card
  inputCard: {
    margin: 12,
    borderRadius: 14,
    padding: 12,
    elevation: 3,
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  textInput: {
    fontSize: 15,
    minHeight: 50,
    maxHeight: 100,
    paddingVertical: 4,
    marginBottom: 10,
    textAlignVertical: 'top',
  },
  addBtn: {
    backgroundColor: '#00b894',
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  addBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },

  // Search
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
    marginBottom: 8,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  searchInput: { flex: 1, fontSize: 14, paddingVertical: 6 },
  clearBtn:    { padding: 4, marginLeft: 4 },

  // Toolbar
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    marginBottom: 6,
    gap: 8,
  },
  sortBtn: {
    borderWidth: 1, borderRadius: 8,
    paddingVertical: 6, paddingHorizontal: 10,
  },
  sortBtnText:  { fontSize: 12, fontWeight: '700' },
  countText:    { flex: 1, textAlign: 'center', fontSize: 12 },
  delAllBtn: {
    backgroundColor: '#ffeaa7',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  delAllText: { fontSize: 12, fontWeight: '700', color: '#e17055' },

  // List
  listContent: { paddingHorizontal: 12, paddingBottom: 40 },

  // Note card
  noteCard: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    elevation: 2,
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  noteText: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '500',
  },
  noteTextDone: {
    textDecorationLine: 'line-through',
    opacity: 0.4,
  },
  timestamp: {
    fontSize: 11,
    marginTop: 6,
    marginBottom: 2,
  },

  // Action buttons
  rowGap: { flexDirection: 'row', gap: 8, marginTop: 10 },
  actionBtn: {
    borderRadius: 8,
    paddingVertical: 7,
    alignItems: 'center',
  },
  actionBtnText: { color: '#fff', fontSize: 12, fontWeight: '700' },

  // Edit input
  editInput: {
    borderWidth: 1.5,
    borderRadius: 10,
    padding: 10,
    fontSize: 15,
    minHeight: 60,
    marginBottom: 10,
    textAlignVertical: 'top',
  },

  // Empty state
  emptyWrap:  { alignItems: 'center', paddingTop: 60, paddingHorizontal: 32 },
  emptyIcon:  { fontSize: 64, marginBottom: 14 },
  emptyTitle: { fontSize: 18, fontWeight: '800', textAlign: 'center', marginBottom: 8 },
  emptySub:   { fontSize: 13, textAlign: 'center', lineHeight: 20 },

  // Feature Badges
  badgeSection: {
    paddingTop: 20,
    paddingBottom: 30,
    alignItems: 'center',
    gap: 8,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 2,
  },
  badge: {
    borderWidth: 1.5,
    borderColor: '#00b894',
    borderRadius: 20,
    paddingVertical: 5,
    paddingHorizontal: 12,
    backgroundColor: 'transparent',
  },
  badgeText: {
    color: '#00b894',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
})