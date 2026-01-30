import { useEffect, useRef, useState } from "react";
import { Auth } from "../../Context/AuthContext";
import { useNavigate } from "react-router-dom";
import { apiAuth } from "../../api/baseAPI";
import { Mail } from "lucide-react";
import SidebarLayout from "../../Components/Layout/SidebarLayout";
import { activeLink } from "./_SidebarList";

export default function NotifikasiTamu() {
    const { getToken, user, removeToken } = Auth();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showLogout, setShowLogout] = useState(false);
  const dropdownRef = useRef(null);
  // const navigate = useNavigate()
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

      useEffect(()=> {
        async function fetch() {
            try {
                const res = await apiAuth(getToken()).get("/notification")
                console.log(res.data.data);
                setData(res.data.data)
            } catch (error) {
                console.log(error);
            }finally {
                setLoading(false)
            }
        }
        fetch()
      },[])

      // async function logout() {
      //   try {
      //     const response = await apiAuth(getToken()).post("/logout")
      //     removeToken()
      //     alert(response.data.message)
      //     navigate("/")
      //   } catch (error) {
      //     console.log(error.response);
      //   }
      // }

      function formatIndo(date) {
        return (
          date.getHours().toString().padStart(2, "0") +
          ":" +
          date.getMinutes().toString().padStart(2, "0") +
          ", " +
          date.getDate() +
          "-" +
          date.toLocaleString("id-ID", { month: "long" }) +
          "-" +
          date.getFullYear()
        );
      }

      if (loading) {
        return (
          <div className="px-6 py-10 bg-white min-h-screen flex items-center justify-center">
            <p>Loading...</p>
          </div>
        );
      }
      return (
        <SidebarLayout
        title="Notifikasi Tamu"
        showLogo={true}
        linklist={activeLink("/notifikasi-tamu")}
        style={{ backgroundImage: "url('./GlobalTamu.png')" }}
        >
          <div
          className="min-h-screen"
          style={{
            backgroundImage: "url(.'/DashboardGuru.png')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        >

          <main className="flex-1 p-3.5 pt-7 px-6 max-w-[1700px] m-auto">
      <h2 className="text-2xl font-bold mb-6 mt-3 text-gray-800 text-white text-center">Notifikasi Penerima Tamu</h2>
      {data.length === 0 ? (
        <p className="text-gray-500">Tidak ada notifikasi saat ini.</p>
      ):(
        <section className="space-y-4">
          {data.map((v, i) => (
            <div
              key={i}
              className="bg-white border-l-4 border-blue-500 shadow p-4 rounded-lg flex items-start gap-4"
            >
              <Mail className="w-6 h-6 text-blue-600 mt-1" />
              <div className="flex-1">
                <p className="text-gray-700 font-medium">
                  <span className="font-semibold text-blue-700">{v.guru.name}</span>{" "}
                  {v.reschedule === "Tunggu"
                    ? "Mengkonfirmasi untuk menunggu tamu di lobi."
                    : "Menjadwalkan ulang janji temu."}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  {formatIndo(new Date(v.updated_at))}
                </p>
              </div>
            </div>
          ))}
        </section>
      )}
          </main>
          </div>
        </SidebarLayout>
      );
    }      