# Panduan Penggunaan Ulang & Porting Codebase

Dokumen ini berisi panduan teknis untuk dua skenario penggunaan codebase ini:
1.  **Porting ke Website**: Mengubah aplikasi Desktop ini menjadi Website biasa.
2.  **Template Project Baru**: Menggunakan struktur kode ini sebagai dasar untuk membuat Aplikasi Desktop (.exe) baru yang berbeda.

---

## 1. Porting ke Website (Web Application)

Jika Anda ingin menggabungkan Frontend (React) ini dengan Backend agar bisa diakses via browser (Chrome, Firefox, dll), lakukan perubahan berikut:

### A. Konfigurasi API (`src/renderer/src/api/baseAPI.js`)
Ini adalah langkah paling krusial. Aplikasi tidak bisa lagi membaca file host dari komputer user.

*   **Hapus**: Logika `window.electronAPI.readHostFile` dan `firstLoad`.
*   **Ganti**: Set `baseURL` secara statis atau menggunakan Environment Variable.

```javascript
// Contoh Perubahan
let baseURL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export function api() { ... }
```

### B. Routing (`src/renderer/src/App.jsx`)
Aplikasi Electron menggunakan `HashRouter` (URL dengan `#`), sedangkan website modern menggunakan `BrowserRouter`.

*   **Ubah Import**:
    ```javascript
    // Dari
    import { HashRouter as Router } from "react-router-dom";
    
    // Ke
    import { BrowserRouter as Router } from "react-router-dom";
    ```

### C. Hapus Fitur Khas Electron
Cari dan hapus kode yang memanggil `window.electronAPI` atau `ipcRenderer`.
*   **Context Menu di `App.jsx`**: Kode `onContextMenu` yang memanggil `showContextMenu` harus dihapus karena browser tidak mendukung fitur ini dengan cara yang sama.
*   **Preload Bridge**: Abaikan folder `src/preload` dan `src/main` karena tidak akan dipakai di web.

### D. Build Script (`package.json`)
Gunakan script standar Vite, bukan `electron-vite`.

*   **Ubah Scripts**:
    ```json
    "scripts": {
      "dev": "vite",
      "build": "vite build",
      "preview": "vite preview"
    }
    ```

---

## 2. Reuse sebagai Template Desktop App (.exe)

Jika Anda ingin membuat aplikasi desktop baru (misal: Aplikasi Kasir, Inventaris) menggunakan codebase ini sebagai kerangka dasar:

### A. Ganti Identitas Aplikasi (Wajib)
Agar aplikasi Anda dianggap sebagai aplikasi baru oleh sistem operasi.

1.  **`package.json`**:
    *   `name`: Nama teknis project (contoh: `app-kasir`).
    *   `productName`: Nama "cantik" aplikasi.
    *   `author`: Nama Anda/Tim.
    *   `version`: Reset ke `1.0.0`.
2.  **`electron-builder.yml`**:
    *   `appId`: ID Unik aplikasi (contoh: `com.perusahaan.appkasir`). **Penting** agar tidak bentrok saat install.
    *   `productName`: Nama yang muncul di Start Menu/Desktop.
    *   `win.executableName`: Nama file .exe (contoh: `kasir.exe`).

### B. Bersihkan & Sesuaikan Main Process (`src/main/index.js`)
Ini adalah "Otak" dari Electron. Sesuaikan dengan kebutuhan aplikasi baru.

*   **Hapus**: Logic `read-host-file` atau `hostsFilePath` jika aplikasi baru tidak butuh fitur ganti URL dinamis via file txt.
*   **Sesuaikan**: Ukuran window awal (`width`, `height`) di fungsi `createWindow`.

### C. Bersihkan Preload (`src/preload/index.js`)
Ini adalah "Jembatan" keamanan.

*   **Hapus**: API yang tidak relevan di dalam `contextBridge.exposeInMainWorld`, seperti `readHostFile` atau `fileMedia`.
*   **Tambah**: Jika aplikasi baru butuh akses hardware khusus (Printer, Scanner), tambahkan fungsinya di sini.

### D. Reset Frontend (`src/renderer/src/`)
Ini adalah tampilan aplikasi Anda.

*   **`api/baseAPI.js`**: Arahkan `baseURL` ke backend API proyek baru Anda.
*   **`App.jsx`**: Hapus semua routing lama (`DashboardGuru`, `Tamu`, dll).
*   **Hapus Halaman Lama**: Anda bisa menghapus isi folder `Page` dan `Components` (sisakan folder kosong/struktur dasar) dan mulai coding UI aplikasi baru dari nol.

### E. Ganti Icon
Ganti file logo aplikasi agar terlihat profesional.
*   `build/icon.ico`: Untuk icon file .exe.
*   `resources/icon.png`: Untuk icon di Taskbar/Window title.

### F. Langkah Cepat Memulai
1.  Copy seluruh folder project ini.
2.  Hapus folder tersembunyi `.git`.
3.  Lakukan perubahan poin A - E di atas.
4.  Jalankan `npm install` lalu `npm run dev-electron`.

---

## 3. Penting: Bersih-bersih (Cleanup)

Project ini siap pakai, TETAPI karena ini bekas project "Buku Tamu", maka banyak kode dan library yang tidak relevan untuk project baru Anda.

**⚠️ PERINGATAN**: Jika tidak dibersihkan, aplikasi baru Anda akan bengkak (size besar) dan penuh kode sampah.

### A. Daftar `npm uninstall`
Jalankan perintah ini di terminal untuk membuang library spesifik Buku Tamu:

```bash
npm uninstall chart.js react-chartjs-2 html2canvas html5-qrcode jspdf laravel-echo pusher-js qrcode-terminal xlsx
```

*   `chart.js` & `react-chartjs-2`: Kecuali aplikasi baru Anda butuh grafik.
*   `html5-qrcode` & `qrcode-terminal`: Kecuali aplikasi Anda butuh scan QR.
*   `laravel-echo` & `pusher-js`: Kecuali aplikasi Anda pakai Websocket/Realtime notif.
*   `jspdf` & `xlsx`: Kecuali aplikasi Anda butuh export PDF/Excel.

### B. Hapus Folder/File Spesifik
Hapus folder berikut agar project bersih:
*   `src/renderer/src/Page/Guru/`
*   `src/renderer/src/Page/Tamu/`
*   `src/renderer/src/Page/PenerimaTamu/`
*   `src/renderer/src/Page/Admin/`
*   `src/renderer/src/Components/` (Hapus isinya, tapi sisakan foldernya untuk komponen baru Anda)
*   `src/renderer/src/assets/` (Hapus gambar-gambar buku tamu)
