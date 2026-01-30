import { useEffect, useState } from "react";
import { Auth } from "../../Context/AuthContext";
import { apiAuth } from "../../api/baseAPI";
import Loading from "../Loading";
import SidebarAdmin from "./SidebarAdmin";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function KalenderAdmin() {
  const { getToken } = Auth();
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [days, setDays] = useState([]);
  const [data, setData] = useState([]);
  const [showSidebar, setShowSidebar] = useState(false);

  useEffect(() => {
    generateCalendar(currentDate);
  }, [currentDate]);

  useEffect(() => {
    async function fetch() {
      try {
        const response = await apiAuth(getToken()).get("/janji");
        setData(response.data);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    }
    fetch();
  }, []);

  const generateCalendar = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();

    const firstDay = new Date(year, month, 1);
    const startDay = (firstDay.getDay() + 6) % 7;

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const tempDays = [];

    // Previous month days
    for (let i = startDay - 1; i >= 0; i--) {
      tempDays.push({
        day: daysInPrevMonth - i,
        currentMonth: false,
      });
    }

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      tempDays.push({
        day: i,
        currentMonth: true,
        isToday:
          i === new Date().getDate() &&
          month === new Date().getMonth() &&
          year === new Date().getFullYear(),
      });
    }

    // Next month days (padding to 6 weeks)
    const totalCells = tempDays.length;
    const nextPadding = 42 - totalCells;
    for (let i = 1; i <= nextPadding; i++) {
      tempDays.push({
        day: i,
        currentMonth: false,
      });
    }
    setDays(tempDays);
  };

  const formatToYMD = (date) => {
    if (!(date instanceof Date)) return "";
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handlePrev = () => {
    setCurrentDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1));
  };

  const handleNext = () => {
    const today = new Date();
    const maxDate = new Date(today.getFullYear(), today.getMonth() + 3); // 3 bulan ke depan

    const nextMonth = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() + 1
    );

    if (nextMonth <= maxDate) {
      setCurrentDate(nextMonth);
    }
  };

  const monthNames = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];

  function filterDataTamu() {
    const formattedDate = formatToYMD(selectedDate);
    const includeingAllData = [...data.jadwal_temu, ...data.janji, ...data.riwayat]
    return includeingAllData.filter((item) => {
      return item.tanggal?.split(" ")[0] === formattedDate;
    });
  }

  function checkDataTamuTanggal(day, month, year) {
    const includeingAllData = [...data.jadwal_temu, ...data.janji, ...data.riwayat]
    const formattedDate = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return includeingAllData.some((item) => 
      item.tanggal?.split(" ")[0] === formattedDate
    );
  }

  function checkStatus(d) {
    if (d.reschedule !== null) {
      if (d.reschedule === "Tunggu") return "Terlambat";
      if (d.reschedule === "Batalkan") return "Dibatalkan";
    }
    return d.status === "Telat" ? "Terlambat" : d.status;
  }

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-transparent bg-opacity-90 flex flex-col justify-between text-gray-900">
      <div className="relative p-4">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Kalender */}
          <div className="bg-white rounded-xl shadow p-4 w-full md:w-1/2">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <button onClick={handlePrev} className="p-2 rounded-full hover:bg-gray-100 transition">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <h2 className="text-xl font-semibold">
                  {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                </h2>
                <button onClick={handleNext} className="p-2 rounded-full hover:bg-gray-100 transition">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Hari */}
            <div className="grid grid-cols-7 gap-1 text-center text-gray-500 font-medium py-2">
              {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>

            {/* Tanggal */}
            <div className="grid grid-cols-7 gap-1">
              {days.map((d, index) => {
                const hasAppointment = checkDataTamuTanggal(
                  d.day,
                  currentDate.getMonth() + 1,
                  currentDate.getFullYear()
                );
                const isSelected =
                  selectedDate &&
                  selectedDate.getDate() === d.day &&
                  selectedDate.getMonth() === currentDate.getMonth() &&
                  selectedDate.getFullYear() === currentDate.getFullYear();

                return (
                  <button
                    key={index}
                    onClick={() => {
                      if (d.currentMonth) {
                        const selected = new Date(
                          currentDate.getFullYear(),
                          currentDate.getMonth(),
                          d.day
                        );
                        setSelectedDate(selected);
                      }
                    }}
                    className={`h-10 w-full rounded-md flex items-center justify-center
                      ${!d.currentMonth ? "text-gray-300" : "text-gray-800"}
                      ${d.isToday ? "border-2 border-blue-500" : ""}
                      ${hasAppointment && d.currentMonth ? "bg-blue-50" : ""}
                      ${isSelected ? "bg-blue-200 font-bold" : ""}
                      hover:bg-gray-100 transition-colors`}
                  >
                    {d.day}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tabel Janji Temu */}
          <div className="bg-white rounded-xl shadow p-6 w-full md:w-1/2 overflow-x-auto">
            <h2 className="text-xl font-semibold mb-4">
              Daftar Tamu - {formatDateTime(selectedDate)}
            </h2>

            {filterDataTamu().length > 0 ? (
              <table className="min-w-full text-sm border border-gray-200">
                <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                  <tr>
                    <th className="px-4 py-2 border">No</th>
                    <th className="px-4 py-2 border">Nama Guru</th>
                    <th className="px-4 py-2 border">Nama Tamu</th>
                    <th className="px-4 py-2 border">Tanggal Kunjungan</th>
                    <th className="px-4 py-2 border">Keperluan</th>
                    <th className="px-4 py-2 border">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filterDataTamu().map((v, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="px-4 py-2 border text-center">{i + 1}</td>
                      <td className="px-4 py-2 border">{v.guru?.name || "-"}</td>
                      <td className="px-4 py-2 border">{v.tamu?.nama || "-"}</td>
                      <td className="px-4 py-2 border">
                        {v.tanggal ? formatDateTime(v.tanggal) : "-"}
                      </td>
                      <td className="px-4 py-2 border">{v.keperluan || "-"}</td>
                      <td className="px-4 py-2 border">
                        <span
                          className={`px-2 py-1 text-xs font-semibold rounded-full
                            ${checkStatus(v) === "Selesai" ? "bg-green-200 text-green-800" : ""}
                            ${checkStatus(v) === "Terlambat" ? "bg-yellow-200 text-yellow-800" : ""}
                            ${checkStatus(v) === "Dibatalkan" ? "bg-red-200 text-red-800" : ""}
                            ${checkStatus(v) === "Menunggu" ? "bg-blue-200 text-blue-800" : ""}`}
                        >
                          {checkStatus(v)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="text-center text-gray-500 py-8">
                Tidak ada janji temu untuk tanggal ini
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}