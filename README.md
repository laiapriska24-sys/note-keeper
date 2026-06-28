# 📝 NoteKeeper — Misi 12: Build a Persistent App

Aplikasi catatan persisten berbasis **React Native + Expo** dengan penyimpanan lokal menggunakan **AsyncStorage**.
Data catatan **tetap tersimpan walau aplikasi ditutup total** dan dapat diakses kembali saat dibuka ulang.

---

## 📱 Screenshot

### 1. Tampilan Daftar Catatan
![Daftar Catatan](<img width="730" height="1600" alt="WhatsApp Image01 2026-06-28 at 21 58 01" src="https://github.com/user-attachments/assets/010a51c5-ae32-4eb5-b3a5-eef6476c06e7" />
)

### 2. Fitur Level 2 — Edit Catatan
![Fitur Edit](<img width="730" height="1600" alt="WhatsApp Image02 2026-06-28 at 22 02 34" src="https://github.com/user-attachments/assets/353c1699-1154-4a5a-9831-c5c1cc6915a9" />
)

### 3. Bukti Persistensi — Sebelum Tutup App
![Sebelum Tutup](<img width="730" height="1600" alt="WhatsApp Image03 2026-06-28 at 21 58 01" src="https://github.com/user-attachments/assets/6c0f0394-7b3b-4899-9999-135d318cd9ea" />
)

### 4. Bukti Persistensi — Setelah Buka Kembali
![Setelah Buka](<img width="730" height="1600" alt="WhatsApp Image04 2026-06-28 at 21 58 00" src="https://github.com/user-attachments/assets/ae39fe88-5c86-4abb-9b9d-1cbdf38117be" />
)

> ✅ **Bukti AsyncStorage bekerja:** catatan tetap ada setelah app di-force close dan dibuka kembali.

---



- **Expo Snack:**[(https://snack.expo.dev/@priskalaiacio/greedy-red-tea)]
  
- **GitHub Repo:** [https://github.com/laiapriska24-sys/note-keeper/new/master?filename=README.md]

---

## 📋 Commit History

```
feat: initial project setup with Expo SDK 54
feat: implement CREATE with input validation
feat: implement READ with useEffect and JSON.parse
feat: implement DELETE with alert confirmation
feat: add AsyncStorage persistence with JSON.stringify
feat: add FlatList with keyExtractor and empty state
feat: add UPDATE - toggle complete with strikethrough
feat: add UPDATE - edit note text inline
feat: add dark mode toggle persisted in AsyncStorage
feat: add search filter real-time
feat: add delete all button with confirmation
feat: add timestamp for each note (Level 3 bonus)
feat: add sorting newest/oldest/az persisted (Level 3 bonus)
feat: add feature badges UI
docs: add README with screenshots
```

---

## 👤 Informasi Mahasiswa

Nama: Priska laia
Nim:243303621230
