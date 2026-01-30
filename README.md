# Dokumentasi Porting Project Buku Tamu (Electron + React)

Dokumen ini berisi penjelasan struktur inti project untuk memudahkan proses porting ke sistem lain.

## 📂 Struktur Utama

### 1. Main Process (`src/main/index.js`)
Ini adalah **Back-end** dari aplikasi Electron. File ini berjalan di Node.js environment.
**Fungsi Utama:**
*   **Window Creation**: Membuat jendela aplikasi (`BrowserWindow`).
*   **IPC Handlers**: Menangani request dari tampilan (Frontend) melalui `ipcMain`.
    *   `read-host-file`: Membaca konfigurasi API host dari file lokal user.
    *   `file-media`: Menyajikan file media (gambar/aset) dari folder `public`.
    *   `show-context-menu`: Menampilkan menu klik kanan (Copy/Paste, Ganti Host).
*   **Costum Protocol**: Menangani protocol `app://` untuk meload resource lokal dengan aman.

### 2. Preload Script (`src/preload/index.js`)
Ini adalah **Jembatan** (Bridge) antara Main Process dan Renderer Process. 
**Fungsi Utama:**
*   Memonitor keamanan dengan `contextIsolation`.
*   Mengekspos API tertentu ke frontend melalui objek `window.electronAPI`:
    *   `readHostFile()`
    *   `showContextMenu()`
    *   `fileMedia()`
*   *Catatan Porting:* Jika dipindah ke Web biasa, fungsi-fungsi ini harus diganti dengan API browser standar atau HTTP Request ke backend server.

### 3. Renderer Process (`src/renderer/`)
Ini adalah **Front-end** aplikasi (React).
*   **Entry Point**: `src/renderer/src/main.jsx`
    *   Titik awal React me-render aplikasi ke elemen HTML dengan ID `root`.
*   **Container Utama**: `src/renderer/src/App.jsx`
    *   Disini semua "logika global" berada.
    *   **Router**: Menggunakan `HashRouter` untuk navigasi halaman.
    *   **Providers**: `AuthProvider` (Login state), `SnackbarProvider` (Notifikasi), `AlertPopupProvider`.
    *   **Layout**: Menangani event global seperti Context Menu (klik kanan).

## 🧭 Peta Folder untuk Porting

| Path | Deskripsi | Catatan Porting |
| :--- | :--- | :--- |
| `src/renderer/src/Page/` | Halaman utama (Dashboard, Login, dll) | Bisa langsung dicopy ke project React web. |
| `src/renderer/src/Components/` | Komponen UI reusable | Bisa langsung dicopy. |
| `src/renderer/src/Context/` | Logic Auth & Global State | Perlu penyesuaian jika mekanisme login berubah (misal dari IPC ke REST API). |
| `src/main/` | Logic System (Electron) | **Hapus** jika porting ke Web. Ganti logic baca file/host dengan API Call. |

## 💡 Tips Porting

1.  **Routing**: Aplikasi ini menggunakan `HashRouter`. Jika dipindah ke Next.js atau Web biasa, pertimbangkan ganti ke `BrowserRouter` (React) atau File-system routing (Next.js).
2.  **Auth**: Cek `src/renderer/src/Context/AuthContext.jsx`. Di sini logic `HaveToken` dan `NoToken` mengatur proteksi halaman.
3.  **Media/Gambar**: Hati-hati dengan path gambar. Di Electron ini menggunakan custom protocol atau path relatif file system. Di web, pastikan aset ada di folder `public` dan diakses via URL biasa.
