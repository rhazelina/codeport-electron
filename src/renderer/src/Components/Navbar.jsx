import { useNavigate } from "react-router-dom";

export default function Navbar({ status }) {
  const navigate = useNavigate()
  return (
    <div className="container-navbar">
      <a
        onClick={() => { navigate(status == "guru" ? "/login-tamu" : "/login") }}
        ////href={status == "guru" ? "/login-tamu" : "login"}
        style={{ marginRight: "2rem" }}
      >
        {status == "guru" ? "Masuk sebagai Tamu" : "Masuk sebagai Guru"}
      </a>
    </div>
  );
}
