import { LayoutDashboard, PlusCircle, ScanLine, Bell } from "lucide-react"

const listLink = [
  { path: "/dashboard-tamu", label: "Riwayat Pertemuan"
    ,
     icon: <LayoutDashboard /> },
  { path: "/notifikasi-tamu", label: "Notifikasi", icon: <Bell /> },
]

function activeLink(pathNow = "/") {
  return listLink.map(a => ({ ...a, select: (a.path === pathNow) }))
}

export {
  listLink,
  activeLink
}