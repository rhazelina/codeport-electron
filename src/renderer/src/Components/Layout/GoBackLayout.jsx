import { ChevronLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function GoBackLayout() {
  const navigate = useNavigate()
  return <div className="fixed top-0 left-0 w-[50px] h-[50px] flex items-center justify-center">
    <button className="w-[50px] h-[50px] flex items-center justify-center cursor-pointer" onClick={() => {
      // location.href = "/"
      navigate("/")
    }}>
      <ChevronLeft size={22}/>
    </button>
  </div>
}