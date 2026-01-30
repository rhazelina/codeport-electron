import { useEffect, useState } from "react";
import Kalender from "../../Components/Guru/Kalender";
import { apiAuth } from "../../api/baseAPI";
import { useNavigate } from "react-router-dom";
import { Auth } from "../../Context/AuthContext";
import SidebarLayout from "../../Components/Layout/SidebarLayout";
import { activeLink } from "./_SidebarList";
import { DatabaseZap } from "lucide-react";

export default function TambahJanjiTemuPenerimaTamu() {
  const navigate = useNavigate();
  const { getToken } = Auth();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentDate] = useState(new Date()); // setCurrentDate
  const [waktu, setWaktu] = useState("-");
  const [dataTamu, setDataTamu] = useState([]);
  const [disabledSubmit, setDisabledSubmit] = useState(false)
  const [dataGuru, setDataGuru] = useState([]);
  const [selectGuru, setSelectGuru] = useState(1);

  const [data, setData] = useState({
    guru: "",
    nama_tamu: "",
    no_hp: "",
    tanggal: "",
    keterangan: "",
  });

  useEffect(() => {
    async function fetch() {
      try {
        const response = await apiAuth(getToken()).get("/users");
        setDataGuru(response.data.data);
        setSelectGuru(response.data.data[0].id)
        setData({
          ...data,
          guru: response.data.data[0].id ,
        });
      } catch (error) {
        console.log(error);
      }
    }
    fetch();
  }, []);

  useEffect(() => {
    async function fetch() {
      try {
        const response = await apiAuth(getToken()).get(`/janji/${selectGuru}`);
        setDataTamu(response.data.data);
      } catch (error) {
        console.log(error.response);
      }
    }
    fetch();
  }, [selectGuru]);

  function formatToYMD(date) {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, "0");
    const day = `${date.getDate()}`.padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function setChange(e) {
    const { name, value } = e.target;
    if (name === "guru") {
      setSelectGuru(value);
      setData({ ...data, guru: value });
    } else if (name === "waktu") {
      setWaktu(value);
      setData({ ...data, tanggal: formatToYMD(selectedDate) + " " + value });
    } else {
      setData({ ...data, [name]: value });
    }
  }

  async function submit() {
    try {
      if (waktu === "-") {
        alert("Pilih Waktu Pertemuan");
        return;
      }
      setDisabledSubmit(true)
      const response = await apiAuth(getToken()).post("/janji", data);
      alert(response.data.message);
      setSelectedDate(new Date());
      navigate("/dashboard-penerima-tamu");
    } catch (error) {
      console.log(error.response?.data);
    } finally {
      setDisabledSubmit(false)
    }
  }

  const checkWaktuTamu = (time) => {
    const ymd = formatToYMD(selectedDate)
    const occupied = dataTamu.filter((item) =>{ 
      return item.tanggal.split("T")[0]== ymd 
    })
    // console.log(occupied);
    
    const jam = parseInt(time.split(":")[0])
    if(currentDate.toDateString() === selectedDate.toDateString() &&jam <= currentDate.getHours()) {
      return true
    }
    
    return occupied.some((item) => {
      return formatDateIndo(new Date(item.tanggal.replace(" ", "T"))).split(" ")[0]+":00" == time
    })
  }

  function formatDateIndo(date) {
    const bulan = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    const jam = String(date.getHours()).padStart(2, "0"); 
    const menit = String(date.getMinutes()).padStart(2, "0"); // Menggunakan UTC Minutes
    const hari = String(date.getDate()).padStart(2, "0"); // Menggunakan UTC Date
    const bulanText = bulan[date.getMonth()]; // Menggunakan UTC Month
    const tahun = date.getFullYear(); // Menggunakan UTC Full Year

    return `${jam}:${menit} ${hari}-${bulanText}-${tahun}`;
  }
  return <SidebarLayout
    title="Dashboard Penerimaan Tamu"
    // showDate={true}
    showLogo={true}
    linklist={activeLink("/tambah-janji-tamu")}
  >
    <main className="flex-1 p-3.5 pt-7 px-6 max-w-[1700px] m-auto" style={{ backgroundImage: "url('./TambahJanjiTemu.png')", minHeight: "100vh" }}>
        <h2 className="text-2xl font-extrabold text-white text-center bg-[#004A76] rounded-t-lg py-4">Tambah Janji Temu</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Kalender
          setData={setData}
          setSelectedDate={setSelectedDate}
          selectedDate={selectedDate}
          dataTamu={dataTamu}
          waktu={waktu}
        />

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="bg-white p-6 rounded-lg shadow-md space-y-4"
        >
          <div>
            <label className="block font-medium mb-1">Pilih Guru</label>
            <select
              name="guru"
              value={selectGuru}
              onChange={setChange}
              className="w-full border border-gray-300 rounded px-4 py-2"
            >
              {dataGuru.map((v, i) => (
                <option value={v.id} key={i}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-medium mb-1">Nama Tamu</label>
            <input
              type="text"
              name="nama_tamu"
              placeholder="Masukan Nama Tamu"
              onChange={setChange}
              className="w-full border border-gray-300 rounded px-4 py-2"
              required
            />
          </div>
          <div>
            <label className="block font-medium mb-1">No Telepon</label>
            <input
              type="number"
              name="no_hp"
              placeholder="08123456789"
              onChange={setChange}
              className="w-full border border-gray-300 rounded px-4 py-2"
              required
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Tanggal</label>
            <input
              type="text"
              name="tanggal"
              value={new Intl.DateTimeFormat("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
              }).format(selectedDate)}
              className="w-full border border-gray-300 rounded px-4 py-2 bg-gray-100"
              readOnly
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Waktu Pertemuan</label>
            <select
              name="waktu"
              onChange={setChange}
              // value={}
              className="w-full border border-gray-300 rounded px-4 py-2"
            >
              <option value="-"  >-- Pilih Waktu Pertemuan --</option>
              {Array.from({ length: 10 }).map((_, i) => {
                      const dateTime = parseInt(i)
                      // const rangeBase = dateTime%2
                      const rangeConst = parseInt(dateTime)
                      const baseStart = rangeConst + 6
                      const setMinute = "00"
                      const setDate = `${String(baseStart).padStart(2, "0")}:${setMinute}:00`

                      // console.log(dateTime);
                    
                      return <option key={`index-${i}`} value={setDate} disabled={checkWaktuTamu(setDate)}>{setDate.slice(0, 5)}</option>
                    })}
              {/* {["08:00:00", "09:00:00", "10:00:00", "11:00:00", "12:00:00", "13:00:00", "14:00:00"].map((time) => (
                <option key={time} value={time} disabled={checkWaktuTamu(time)}>
                  {time.slice(0, 5)}
                </option>
              ))} */}
            </select>
          </div>
          <div>
            <label className="block font-medium mb-1">Keterangan</label>
            <textarea
              name="keterangan"
              onChange={setChange}
              required
              placeholder="Contoh: Keperluan dengan Bu Dian terkait LKS"
              className="w-full border border-gray-300 rounded px-4 py-2"
            />
          </div>
          <button
            type="submit"
            className={`w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded transition ${
              disabledSubmit
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-orange-500 hover:bg-orange-600"
            } `}
          >
            {disabledSubmit ? "Memproses..." : "Buat Janji Temu"}
          </button>
        </form>
      </div>
    </main>
  </SidebarLayout>
}
