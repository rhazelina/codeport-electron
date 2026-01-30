import KalenderAdmin from "../../Components/Admin/KalenderAdmin";
import SidebarLayout from "../../Components/Layout/SidebarLayout";
import { activeLink } from "./_SidebarList";

export default function JadwalTemu() {
  return <SidebarLayout
    title="Dashboard Admin"
    showDate={false}
    showLogo={true}
    className="relative min-h-screen flex bg-gray-50"
    style={{
      backgroundImage: "url('./Admin.png')",
      backgroundAttachment: "fixed",
      backgroundRepeat: "no-repeat",
      backgroundSize: "cover",
      backgroundPosition: "center"
    }}
    linklist={activeLink("/jadwal-temu")}
  >
    <main className="w-full p-3.5 pt-6 px-6 max-w-[1700px] m-auto">
         <h1 className="text-2xl font-extrabold text-white text-center bg-[#FF894E] rounded-t-lg py-4">
        Selamat Datang
      </h1>
      {/* <Header /> */}
      <KalenderAdmin />
    </main>
  </SidebarLayout>
  // return (
  //   <div>
  //     <SidebarAdmin />
  //     <KalenderAdmin />
  //   </div>
  // );
}
