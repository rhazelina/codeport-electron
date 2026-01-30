import { useEffect, useState } from "react";
import { apiAuth } from "../../api/baseAPI";
import { Auth } from "../../Context/AuthContext";
import SidebarLayout from "../../Components/Layout/SidebarLayout";
import { activeLink } from "./_SidebarList";
import Loading from "../../Components/Loading";

export default function ProfileGuru() {
  const { getName, getToken } = Auth();
  const namaGuru = getName();
  const [profile, setProfile] = useState({
    nama: "Loading...",
    username: "Loading...",
    email: "Loading..."
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await apiAuth(getToken()).get("/profile");
        setProfile(res.data || {});
      } catch (err) {
        console.error("Gagal mengambil profil:", err.response || err.message);
        setError("Gagal memuat data profil");
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, [getToken]);

  if (loading) return <Loading />;

  return (
    <>
      <SidebarLayout
        title="Dashboard Guru"
        showLogo={true}
        linklist={activeLink("/profile-guru")}
      />
      <div
        className="min-h-screen flex items-center justify-center bg-cover bg-center p-6"
        style={{ backgroundImage: "url('./PageTamu.png')" }} // Better to use absolute paths
      >
        <div className="bg-[#444] w-full max-w-md rounded-2xl px-6 py-8 text-white shadow-xl relative">
          {/* Foto profil */}
          <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-24 h-24 rounded-full bg-white border-4 border-white overflow-hidden flex items-center justify-center shadow-lg">
            <img
              src="./Profil.png"
              alt={`Profil ${namaGuru}`} // More descriptive alt text
              className="w-full h-full object-contain"
              onError={(e) => {
                e.target.onerror = null; 
                e.target.src = "./Profile.png"; // Fallback image
              }}
            />
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4">
              {error}
            </div>
          )}

          <div className="mt-8 mb-4 text-center">
            <h2 className="text-2xl font-bold">
              {profile.name || "Guru"}
            </h2>
          </div>

          {/* Form profil */}
          <div className="mt-4 space-y-6">
            <div>
              <label className="block font-semibold text-lg mb-1">Nama</label>
              <input
                type="text"
                value={profile.name || "-"}
                disabled
                className="w-full px-4 py-2 bg-gray-100 text-gray-800 rounded-md border border-gray-300"
              />
            </div>

            <div>
              <label className="block font-semibold text-lg mb-1">Nama Pengguna</label>
              <input
                type="text"
                value={profile.username || "-"}
                disabled
                className="w-full px-4 py-2 bg-gray-100 text-gray-800 rounded-md border border-gray-300"
              />
            </div>

            <div>
              <label className="block font-semibold text-lg mb-1">Email</label>
              <input
                type="email"
                value={profile.email || "-"}
                disabled
                className="w-full px-4 py-2 bg-gray-100 text-gray-800 rounded-md border border-gray-300"
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// import { useEffect, useState } from "react";
// import { apiAuth } from "../../api/baseAPI";
// import { Auth } from "../../Context/AuthContext";
// import SidebarLayout from "../../Components/Layout/SidebarLayout";
// import { activeLink } from "./_SidebarList";

// export default function ProfileGuru() {
//   const { getName } = Auth();
//   const namaGuru = getName();
//   const { getToken } = Auth();
//   const [profile, setProfile] = useState({
//     nama: "",
//     username: "",
//     email: "",
//   });

//   useEffect(() => {
//     async function fetchProfile() {
//       try {
//         const res = await apiAuth(getToken()).get("/profile");
//         setProfile(res.data || {});
//       } catch (err) {
//         console.error("Gagal mengambil profil:", err.response || err.message);
//       }
//     }
//     fetchProfile();
//   }, [getToken]);

//   return (
//     <>
//       <SidebarLayout
//         title="Dashboard Guru"
//         showLogo={true}
//         linklist={activeLink("/profile-guru")}
//       />
//       <div
//         className="min-h-screen flex items-center justify-center bg-cover bg-center p-6"
//         style={{ backgroundImage: "url('./DashboardGuru.png')" }}
//       >
//         <div className="bg-[#444] w-full max-w-md rounded-2xl px-6 py-8 text-white shadow-xl relative">
//           {/* Foto profil */}
//           <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-24 h-24 rounded-full bg-white border-4 border-white overflow-hidden flex items-center justify-center shadow-lg">
//             <img
//               src="./Profil.png"
//               alt="Icon"
//               className="w-full h-full object-contain"
//             />
//           </div>

         
//           <div className="mt-8 mb-4 text-center">
//             <h2 className="text-2xl font-bold">
//                {namaGuru || "Guru"}!
//             </h2>
//           </div>

//           {/* Form profil */}
//           <div className="mt-4 space-y-6">
//             <div>
//               <label className="block font-semibold text-lg mb-1">Nama</label>
//               <input
//                 type="text"
//                 value={profile.nama}
//                 disabled
//                 className="w-full px-4 py-2 bg-white text-black rounded-md border border-black"
//               />
//             </div>

//             <div>
//               <label className="block font-semibold text-lg mb-1">Nama Pengguna</label>
//               <input
//                 type="text"
//                 value={profile.username}
//                 disabled
//                 className="w-full px-4 py-2 bg-white text-black rounded-md border border-black"
//               />
//             </div>

//             <div>
//               <label className="block font-semibold text-lg mb-1">Email</label>
//               <input
//                 type="email"
//                 value={profile.email}
//                 disabled
//                 className="w-full px-4 py-2 bg-white text-black rounded-md border border-black"
//               />
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }
