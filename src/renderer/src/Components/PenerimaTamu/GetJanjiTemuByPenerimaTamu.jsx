import { useEffect, useRef, useState } from "react";
import { Auth } from "../../Context/AuthContext";
import { apiAuth } from "../../api/baseAPI";
import Loading from "../Loading";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import * as XLSX from "xlsx";
// import ButtonFiltering from "../ButtonFiltering";
// import Pagination from "./Pagination";
import FilterLayout from "../Layout/FilterLayout";
import { enqueueSnackbar } from "notistack";
import SelectLayout from "../Layout/SelectLayout";

export default function GetJanjiTemuByPenerimaTamu() {
  const { getToken } = Auth();
  const [loading, setLoading] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const [data, setData] = useState([]);
  const [dataGuru, setDataGuru] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState("bulan-ini");
  const [custom, setCustom] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [filtering, setFiltering] = useState({ guru: "semua" });
  const table = useRef();
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = data?.data?.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(data.length / itemsPerPage);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    async function fetch() {
      try {
        const response = await apiAuth(getToken()).get("/janji/laporan", {
          params: {
            date: selectedMonth,
            guru: filtering.guru,
          },
        });
        setData(response.data);
      } catch (error) {
        enqueueSnackbar("Tidak dapat mengambil permintaan", {
          variant: "error",
        });
        console.log(error.response);
      } finally {
        setLoading(false);
      }
    }
    fetch();
  }, [selectedMonth, filtering]);

  function formatDateIndo(date) {
    console.log(date);

    const bulan = [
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
    const jam = String(date.getHours()).padStart(2, "0"); // Menggunakan UTC Hours
    const menit = String(date.getUTCMinutes()).padStart(2, "0"); // Menggunakan UTC Minutes
    const hari = String(date.getUTCDate()).padStart(2, "0"); // Menggunakan UTC Date
    const bulanText = bulan[date.getUTCMonth()]; // Menggunakan UTC Month
    const tahun = date.getUTCFullYear(); // Menggunakan UTC Full Year

    return `${jam}:${menit} ${hari}-${bulanText}-${tahun}`;
  }

  // function setChange(e) {
  //   const { name, value } = e.target;
  //   if (name === "select-bulan") {
  //     setCustom(value === "custom");
  //     if (value !== "custom") setSelectedMonth(value);
  //   }
  //   if (name === "bulan") {
  //     setSelectedMonth(value);
  //   }
  // }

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

  const handleExportExcel = async () => {
    const worksheet = XLSX.utils.table_to_sheet(table.current);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

    const guru = dataGuru.find((item) => item.id === filtering.guru);
    const guruName =
      filtering.guru === "semua"
        ? "Semua Guru"
        : guru?.name || "Guru Tidak Dikenal";
    const monthText =
      selectedMonth === "bulan-ini"
        ? `${new Date().toLocaleString("id-ID", {
            month: "long",
          })} ${new Date().toLocaleString("id-ID", { year: "numeric" })}`
        : "p";

    XLSX.writeFile(workbook, `Laporan Bulan ${monthText} - ${guruName}.xlsx`);
    setDisabled(false);
  };

  const handleExportPDF = async () => {
    const canvas = await html2canvas(table.current);
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF();
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);

    const guru = dataGuru.find((item) => item.id === filtering.guru);
    const guruName =
      filtering.guru === "semua"
        ? "Semua Guru"
        : guru?.name || "Guru Tidak Dikenal";
    const monthText =
      selectedMonth === "bulan-ini"
        ? `${new Date().toLocaleString("id-ID", {
            month: "long",
          })} ${new Date().toLocaleString("id-ID", { year: "numeric" })}`
        : "p";

    pdf.save(`Laporan Bulan ${monthText} - ${guruName}.pdf`);
    setDisabled(false);
  };

  if (loading) return <Loading />;

  return (
    <div className="relative min-h-screen p-6 space-y-6">
      <div className="bg-white rounded-lg shadow p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Export */}
          <SelectLayout
            layout="left-top"
            label="Export Data"
            name="trigger"
            list={[
              { label: "Export To PDF", value: "pdf" },
              { label: "Export To Excel", value: "excel" },
            ]}
            onChange={(e) => {
              switch (e.trigger) {
                case "pdf":
                  {
                    console.log("Send Export To PDF...");
                    handleExportPDF();
                  }
                  break;
                case "excel":
                  {
                    console.log("Send Export To Excel...");
                    handleExportExcel();
                  }
                  break;
              }
            }}
          />
          {/* Title */}
          <h2 className="text-xl font-semibold text-center sm:text-left">
            Daftar Tamu
          </h2>

          {/* Filter Guru */}
          <FilterLayout
            onChange={(e) => {
              setFiltering({ ...filtering, ...e });
            }}
            list={[
              {
                label: "Saring Data Guru",
                name: "guru",
                select: [{ label: "Semua Guru", value: "semua" }],
              },
            ]}
          />
          {/* <ButtonFiltering
            setFiltering={setFiltering}
            filtering={filtering}
            filterBy={["guru"]}
            setDataGuru={setDataGuru}
          /> */}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table
            ref={table}
            style={{
              minWidth: "100%",
              border: "1px solid #d1d5db",
              fontSize: "0.875rem",
            }}
          >
            <thead
              style={{
                backgroundColor: "#f3f4f6",
                borderBottom: "1px solid #d1d5db",
              }}
            >
              <tr>
                <th style={{ padding: "8px", textAlign: "left" }}>No</th>
                <th style={{ padding: "8px", textAlign: "left" }}>Nama Guru</th>
                <th style={{ padding: "8px", textAlign: "left" }}>Nama Tamu</th>
                <th style={{ padding: "8px", textAlign: "left" }}>
                  No HP Tamu
                </th>
                <th style={{ padding: "8px", textAlign: "left" }}>
                  Keterangan
                </th>
                <th style={{ padding: "8px", textAlign: "left" }}>Status</th>
                <th style={{ padding: "8px", textAlign: "left" }}>
                  Waktu & Tanggal
                </th>
              </tr>
            </thead>
            <tbody>
              {currentItems.map((v, i) => (
                <tr
                  key={v.id || i}
                  style={{
                    borderTop: "1px solid #d1d5db",
                    backgroundColor: isHovered ? "#f9fafb" : "transparent",
                  }}
                  onMouseEnter={() => setIsHovered(true)}
                  onMouseLeave={() => setIsHovered(false)}
                >
                  <td
                    style={{
                      padding: "8px",
                      borderBottom: "1px solid #d1d5db",
                    }}
                  >
                    {indexOfFirstItem + i + 1}
                  </td>
                  <td
                    style={{
                      padding: "8px",
                      borderBottom: "1px solid #d1d5db",
                    }}
                  >
                    {v.guru?.name || "-"}
                  </td>
                  <td
                    style={{
                      padding: "8px",
                      borderBottom: "1px solid #d1d5db",
                    }}
                  >
                    {v.tamu?.name || "-"}
                  </td>
                  <td
                    style={{
                      padding: "8px",
                      borderBottom: "1px solid #d1d5db",
                    }}
                  >
                    {v.tamu?.telepon || "-"}
                  </td>
                  <td
                    style={{
                      padding: "8px",
                      borderBottom: "1px solid #d1d5db",
                    }}
                  >
                    {v.keterangan || "-"}
                  </td>
                  <td
                    style={{
                      padding: "8px",
                      borderBottom: "1px solid #d1d5db",
                    }}
                  >
                    <span
                      style={{
                        color: "white",
                        fontSize: "0.75rem",
                        fontWeight: "500",
                        padding: "4px 8px",
                        borderRadius: "4px",
                        backgroundColor:
                          checkStatus(v) === "Terlambat"
                            ? "#B5B806"
                            : checkStatus(v) === "Selesai"
                            ? "#008000"
                            : checkStatus(v) === "Menunggu"
                            ? "#007595"
                            : "#E7000B",
                      }}
                    >
                      {checkStatus(v)}
                    </span>
                  </td>
                  <td
                    style={{
                      padding: "8px",
                      borderBottom: "1px solid #d1d5db",
                    }}
                  >
                    {v.tanggal ? (
                      <div style={{ display: "flex", flexDirection: "column" }}>
                        <span style={{ fontWeight: "500" }}>
                          {formatDateIndo(
                            new Date(v.tanggal.replace(" ", "T"))
                          )}
                        </span>
                      </div>
                    ) : (
                      "-"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
