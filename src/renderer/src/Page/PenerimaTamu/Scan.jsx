import { useRef, useState } from "react";
import { ScanQrCode } from 'lucide-react';
import SidebarLayout from "../../Components/Layout/SidebarLayout";
import { activeLink } from "./_SidebarList";
import { Auth } from "../../Context/AuthContext";
import { apiAuth } from "../../api/baseAPI";
import { useNavigate } from "react-router-dom";
import { enqueueSnackbar } from "notistack";
import { useAlert } from "../../Components/AlertPopup";

export default function Scan() {
  const { getToken } = Auth();
  const navigate = useNavigate();
  const input = useRef();
  const alerts = useAlert();
  const [scanMode, setScanMode] = useState(false);
  const [loading, setLoading] = useState(false);

  async function updateData(dataToUpdate = null) {
    const janjiId = dataToUpdate || input.current.value;

    if (!janjiId) {
      alerts.show({
        title: "Kode kosong",
        text: "Mohon masukkan kode janji temu.",
      });
      return;
    }

    setLoading(true);
    try {
      const response = await apiAuth(getToken()).put(`/janji/${janjiId}`);
      enqueueSnackbar(response.data.message || "", { variant: "success" });
      navigate("/dashboard-penerima-tamu");
    } catch (error) {
      alerts.show({
        title: "Ada masalah!",
        text: error.response.data,
      });
      navigate("/dashboard-penerima-tamu");
    } finally {
      setLoading(false);
    }
  }

  const handleScannerInput = (scannedData) => {
    if (scannedData) {
      input.current.value = scannedData;
      setScanMode(false);
      updateData(scannedData);
    }
  };

  return (
    <SidebarLayout
      title="Dashboard Penerimaan Tamu"
      showLogo={true}
      linklist={activeLink("/scan")}
      style={{
        backgroundImage: "url('./NotifikasiPolosan.png')",
        backgroundRepeat: "no-repeat",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <main className="flex-1 p-3.5 pt-7 px-6 max-w-[1700px] m-auto">
        <div className="w-full h-screen flex items-center justify-center p-6">
          <div className="bg-white shadow-md rounded-lg p-8 max-w-md w-full text-center space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">
              Scan QR / Input Kode Janji Temu
            </h2>

            {!scanMode && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateData();
                }}
                className="space-y-6"
              >
                <div className="relative">
                  <input
                    type="text"
                    ref={input}
                    autoFocus
                    placeholder="Masukkan ID Janji Temu"
                    className="w-full border border-gray-300 rounded px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setScanMode(true)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-blue-600"
                    title="Gunakan Scanner Eksternal"
                  >
                    <ScanQrCode className="w-5 h-5" />
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition"
                >
                  {!loading ? "Konfirmasi Kehadiran" : "Tunggu..."}
                </button>
              </form>
            )}

            {scanMode && (
              <div className="space-y-6">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 flex flex-col items-center justify-center h-64">
                  <ScanQrCode className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">Sambungkan scanner eksternal</p>
                  <p className="text-sm text-gray-500 mt-2">
                    Data scan akan muncul otomatis di kolom input
                  </p>
                </div>

                <div className="relative">
                  <input
                    type="text"
                    ref={input}
                    autoFocus
                    placeholder="Hasil scan akan muncul di sini"
                    className="w-full border border-gray-300 rounded px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                    onChange={(e) => handleScannerInput(e.target.value)}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setScanMode(false)}
                  className="w-full bg-blue-700 hover:bg-[#183F55] text-white font-semibold py-3 rounded-lg transition"
                >
                  Kembali ke Input Manual
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </SidebarLayout>
  );
}
