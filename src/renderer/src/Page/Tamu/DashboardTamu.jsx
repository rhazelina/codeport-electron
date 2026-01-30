import { useEffect, useState, useRef } from "react";
import { Auth } from "../../Context/AuthContext";
import { apiAuth } from "../../api/baseAPI";
import { useNavigate } from "react-router-dom";
// import { BellRing } from "lucide-react";
import { useAlert } from "../../Components/AlertPopup";
import SidebarLayout from "../../Components/Layout/SidebarLayout";
import { activeLink } from "./_SidebarList";

export default function DashboardTamu() {
  const { getToken, user, removeToken } = Auth(); 
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showLogout, setShowLogout] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate()
  const alerts = useAlert()

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowLogout(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await apiAuth(getToken()).get("/janji");
        setData(response.data.riwayat);
      } catch (error) {
        console.error("Error fetching data:", error);
        setError(error.response?.data?.message || error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [getToken]);

  function formatDateIndo(date) {
    const bulan = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    const jam = String(date.getHours()).padStart(2, "0");
    const menit = String(date.getMinutes()).padStart(2, "0");
    const hari = String(date.getDate()).padStart(2, "0");
    const bulanText = bulan[date.getMonth()];
    const tahun = date.getFullYear();
    return `${jam}:${menit} ${hari}-${bulanText}-${tahun}`;
  }

  function checkStatus(d) {
    if (d.reschedule !== null) {
      if (d.reschedule === "Tunggu") return "Terlambat";
      if (d.reschedule === "Batalkan") return "Dijadwalkan Ulang";
    }
    if (d.status === "Terlambat") return "Terlambat";
    if (d.status === "Menunggu") return "Menunggu";
    if (d.status === "Selesai") return "Selesai";
    return "Dibatalkan";
  }

  function getStatusStyle(status) {
    switch (status) {
      case "Selesai":
        return "bg-[#008000] text-white";
      case "Menunggu":
        return "bg-[#007595] text-white";
      case "Dijadwalkan Ulang":
      case "Terlambat":
        return "bg-[#B5B806] text-white";
      case "Dibatalkan":
        return "bg-[#E7000B] text-white";
      default:
        return "bg-gray-400 text-white";
    }
  }

 async function logout() {
    try {
      const response = await apiAuth(getToken()).post("/logout")
      removeToken()
      // alert(response.data.message)
      alerts.show({
        title: (response.data.message)
      })
      navigate("/")
    } catch (error) {
      console.log(error.response);
    }
  }

  function checkStatus(d) {
    if (d.reschedule !== null) {
      if (d.reschedule === "Tunggu") return "Terlambat";
      if (d.reschedule === "Batalkan") return "Dijadwalkan Ulang";
    }
    if (d.status === "Terlambat") return "Terlambat";
    if (d.status === "Menunggu") return "Menunggu";
    if (d.status === "Selesai") return "Selesai";
    return "Dibatalkan";
  }
  const getBackgroundColor = (status) => {
    switch (status) {
      case "Terlambat":
        return "#B5B806";
      case "Selesai":
        return "#008000";
      case "Menunggu":
        return "#007595";
      default:
        return "#E7000B"; // Warna default jika status tidak dikenal
    }
  };

  if (loading) {
    return (
      <div className="px-6 py-10 bg-white min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  const dataNotif = data?.data? [...data.data.jadwal_temu, ...data.data.janji, ...data.data.riwayat] : Array.isArray(data)? data : []

  return (
    <SidebarLayout
    title="Dashboard Tamu"
  showLogo={true}
    linklist={activeLink("/dashboard-tamu")}
    style={{ backgroundImage: "url('./GlobalTamu.png')" }}
    >
       <div 
      className="min-h-screen" 
      style={{ 
        backgroundImage: "url('./DashboardGuru.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat"
      }}
    >
          <div className="bg-[#FF894E] border-b border-white/20 shadow-md">
            {/* <div className="container mx-auto px-6 py-4 flex justify-between items-center">
              <h1 className="text-2xl font-bold text-white">Dashboard Tamu</h1>
              <div className="flex items-center space-x-4" ref={dropdownRef}>
                <div className="bg-white/20 px-4 py-2 rounded-lg border border-white/30 flex items-center">
                  <p className="text-white font-medium">
                    Selamat Datang, {user?.name || "Tamu"}
                  </p>
                  <div className="w-8 h-8 rounded-full bg-white/30 flex items-center justify-center ml-2">
                    <a href="/notifikasi-tamu" className="text-white">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                      </svg>
                    </a>
                  </div>
      
                  <div 
                className="ml-3 relative cursor-pointer"
                onClick={() => setShowLogout(!showLogout)}
              >
                <div className="w-8 h-8 rounded-full bg-white/30 flex items-center justify-center">
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    className="h-5 w-5 text-white" 
                    viewBox="0 0 20 20" 
                    fill="currentColor"
                  >
                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                  </svg>
                </div>
                
                {showLogout && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50">
                    <div 
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer"
                      onClick={() => {
                        setShowLogout(false);
                        logout();
                      }}
                    >
                      Logoutt
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div> */}
          </div>

      <div className="container mx-auto px-6 py-8">
        <div className="mb-6">
          <h2 className="text-4xl font-semibold text-dark text-center">Riwayat Pertemuan</h2>
        </div>
        
        {data.length === 0 ? (
          <div className="backdrop-blur-sm bg-white/30 p-6 rounded-lg shadow-lg">
            <p className="text-dark text-center">Tidak ada riwayat pertemuan</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg shadow-lg backdrop-blur-sm bg-white/30">
            <table className="min-w-full border border-white/20">
              <thead>
                <tr className="bg-white/50 text-left text-sm font-semibold text-gray-700">
                  <th className="p-4 border-b border-white/20">No</th>
                  <th className="p-4 border-b border-white/20">Nama Tamu</th>
                  <th className="p-4 border-b border-white/20">Tanggal</th>
                  <th className="p-4 border-b border-white/20">Waktu</th>
                  <th className="p-4 border-b border-white/20">Kepada</th>
                  <th className="p-4 border-b border-white/20">Status</th>
                </tr>
              </thead>
              <tbody>
                {dataNotif.map((item, index) => {
                  const status = checkStatus(item);
                  return (
                    <tr key={index} className="text-sm text-dark hover:bg-white/20">
                      <td className="p-4 border-b border-white/20">{index + 1}</td>
                      <td className="p-4 border-b border-white/20">{item?.tamu?.name || "-"}</td>
                      <td className="p-4 border-b border-white/20">{item.guru.name}</td>
                      <td className="p-4 border-b border-white/20">{formatDateIndo(new Date(item.tanggal.replace(" ", "T")))}</td>
                      <td className="p-4 border-b border-white/20">{item.guru?.name || "-"}</td>
                      <td className="p-4 border-b border-white/20">
                      <span 
                        className="px-3 py-1 rounded-full text-xs font-semibold text-white" 
                        style={{ backgroundColor: getBackgroundColor(checkStatus(item))}}
                      >
                        {status}
                      </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
       </div>
    </SidebarLayout>
  );
}

// import { useEffect, useState } from "react";
// import { Auth } from "../../Context/AuthContext";
// import { apiAuth } from "../../api/baseAPI";

// export default function DashboardTamu() {
//   const { getToken } = Auth();
//   const [data, setData] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   //   useEffect(() => {
//   //   async function fetchData() {
//   //     try {
//   //       const token = getToken();
//   //       if (!token) {
//   //         throw new Error("No token found");
//   //       }

//   //       console.log("Fetching data with token:", token); // Debug log
//   //       const response = await apiAuth(token).get("/janji/tamu");
        
//   //       console.log("API Response:", response); // Debug log
//   //       setData(response.data);
//   //       setError(null);
//   //     } catch (error) {
//   //       console.error("API Error:", error); // Detailed error log
        
//   //       if (error.response) {
//   //         // Server responded with an error (4xx, 5xx)
//   //         setError(`Server Error: ${error.response.status} - ${error.response.data?.message || "No message"}`);
//   //       } else if (error.request) {
//   //         // Request was made but no response (network issue)
//   //         setError("Network Error: Could not connect to the server.");
//   //       } else {
//   //         // Other errors (e.g., no token)
//   //         setError(`Error: ${error.message}`);
//   //       }
//   //     } finally {
//   //       setLoading(false);
//   //     }
//   //   }

//   //   fetchData();
//   // }, [getToken]);

//   // // Formatting functions (unchanged)
//   // function formatDateIndo(dateString) { /* ... */ }
//   // function formatWaktu(dateString) { /* ... */ }
//   // function checkStatus(item) { /* ... */ }
//   // function getStatusStyle(status) { /* ... */ }
//   useEffect(() => {
//     async function fetchData() {
//       try {
//         const response = await apiAuth(getToken()).get("/janji/tamu");
//         setData(response.data);
//       } catch (error) {
//         console.error("Error fetching data:", error);
//         setError(error.response?.data || error.message);
//       } finally {
//         setLoading(false);
//       }
//     }

//     fetchData();
//   }, [getToken]);

//   function formatDateIndo(dateString) {
//     try {
//       const date = new Date(dateString.replace(" ", "T"));
//       if (isNaN(date.getTime())) return "Invalid Date";
      
//       const bulan = [
//         "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
//         "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
//       ];
//       const hari = String(date.getDate()).padStart(2, "0");
//       const bulanText = bulan[date.getMonth()];
//       const tahun = date.getFullYear();
//       return `${hari}/${String(date.getMonth() + 1).padStart(2, "0")}/${tahun}`;
//     } catch (e) {
//       console.error("Error formatting date:", e);
//       return "Invalid Date";
//     }
//   }

//   function formatWaktu(dateString) {
//     try {
//       const date = new Date(dateString.replace(" ", "T"));
//       if (isNaN(date.getTime())) return "Invalid Time";
      
//       const jam = String(date.getHours()).padStart(2, "0");
//       const menit = String(date.getMinutes()).padStart(2, "0");
//       return `${jam}.${menit} WIB`;
//     } catch (e) {
//       console.error("Error formatting time:", e);
//       return "Invalid Time";
//     }
//   }

//   function checkStatus(item) {
//     if (!item) return "Unknown";
    
//     if (item.reschedule !== null) {
//       if (item.reschedule === "Tunggu") return "Terlambat";
//       if (item.reschedule === "Batalkan") return "Dibatalkan";
//       return "Dijadwalkan Ulang";
//     } else if (item.status === "Telat") {
//       return "Terlambat";
//     }
//     return item.status || "Unknown";
//   }

//   function getStatusStyle(status) {
//     switch (status) {
//       case "Selesai":
//         return "bg-[#008000] text-white";
//       case "Menunggu":
//         return "bg-[#007595] text-white";
//       case "Dijadwalkan Ulang":
//       case "Terlambat":
//         return "bg-[#B5B806] text-black";
//       case "Dibatalkan":
//         return "bg-red-500 text-white";
//       default:
//         return "bg-gray-400 text-white";
//     }
//   }

//   if (loading) {
//     return (
//       <div className="px-6 py-10 bg-white min-h-screen flex items-center justify-center">
//         <p>Loading...</p>
//       </div>
//     );
//   }

//   // -- PLEASE ENABLE FOR THIS IN PRODUCTION
//   // if (error) {
//   //   return (
//   //     <div className="px-6 py-10 bg-white min-h-screen flex items-center justify-center">
//   //       <p className="text-red-500">Error: {error}</p>
//   //     </div>
//   //   );
//   // }

//   return (
//     <div className="px-6 py-10 bg-white min-h-screen" style={{ backgroundImage: "url('./DashboardGuru.png')" }}>
//       <h1 className="text-2xl font-bold mb-6">Riwayat Pertemuan </h1>
//       {data.length === 0 ? (
//         <p className="text-gray-500">Tidak ada riwayat pertemuan</p>
//       ) : (
//         <div className="overflow-x-auto rounded-lg shadow-lg">
//           <table className="min-w-full bg-white border border-gray-200">
//             <thead>
//               <tr className="bg-gray-100 text-left text-sm font-semibold text-gray-700">
//                 <th className="p-4 border-b">No</th>
//                 <th className="p-4 border-b">Nama Tamu</th>
//                 <th className="p-4 border-b">Tanggal</th>
//                 <th className="p-4 border-b">Waktu</th>
//                 <th className="p-4 border-b">Kepada</th>
//                 <th className="p-4 border-b">Status</th>
//               </tr>
//             </thead>
//             <tbody>
//               {data.map((item, index) => {
//                 const status = checkStatus(item);
//                 return (
//                   <tr key={index} className="text-sm text-gray-700 hover:bg-gray-50">
//                     <td className="p-4 border-b">{index + 1}</td>
//                     <td className="p-4 border-b">{item.namaTamu || "-"}</td>
//                     <td className="p-4 border-b">{formatDateIndo(item.tanggal)}</td>
//                     <td className="p-4 border-b">{formatWaktu(item.tanggal)}</td>
//                     <td className="p-4 border-b">{item.guru?.name || "-"}</td>
//                     <td className="p-4 border-b">
//                       <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(status)}`}>
//                         {status}
//                       </span>
//                     </td>
//                   </tr>
//                 );
//               })}
//             </tbody>
//           </table>
//         </div>
//       )}
//     </div>
//   );
// }