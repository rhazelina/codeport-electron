import axios from "axios";

let baseURL = "http://localhost:8000/api"

const firstLoad = async () => {
  if(window.electronAPI) {
    const host = await window.electronAPI.readHostFile()
    if(host) {
      baseURL = String(host)
    }
  }
}
firstLoad()

export function api() {
  return axios.create({
    baseURL: baseURL,
    headers: {}
  })
}
export function apiAuth(token) {
  return axios.create({
    baseURL: baseURL,
    headers : {
      Authorization : `Bearer ${token}`,
    }
  })
}