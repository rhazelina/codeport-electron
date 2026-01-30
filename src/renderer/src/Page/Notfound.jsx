import { useNavigate } from "react-router-dom"

export default function Notfound() {
  const navigate = useNavigate()
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 text-gray-800">
      <h1 className="text-6xl font-bold mb-4">404</h1>
      <p className="text-xl mb-6">Oops! Page not found.</p>
      <a onClick={() => { navigate("/") }} className="text-blue-500 hover:underline">Go Home</a>
    </div>
  );
}