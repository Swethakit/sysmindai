import { useEffect, useState } from "react";
import axios from "axios";

export default function SystemBars() {

  const [cpu, setCpu] = useState(0);
  const [ram, setRam] = useState(0);

  useEffect(() => {

    const interval = setInterval(async () => {

      const res = await axios.get("http://localhost:8000/system");

      setCpu(res.data.cpu);
      setRam(res.data.ram);

    }, 2000);

    return () => clearInterval(interval);

  }, []);

  return (
    <div style={{ width: "100%", maxWidth: "500px" }}>

      {/* CPU BAR */}
      <div style={{ marginBottom: "20px" }}>
        <h3>CPU Usage</h3>

        <div style={{
          width: "100%",
          height: "25px",
          background: "#222",
          borderRadius: "20px",
          overflow: "hidden"
        }}>
          <div style={{
            width: `${cpu}%`,
            height: "100%",
            background: cpu > 80 ? "red" : cpu > 50 ? "orange" : "green",
            transition: "width 0.5s ease-in-out"
          }} />
        </div>

        <p>{cpu}%</p>
      </div>

      {/* RAM BAR */}
      <div>
        <h3>RAM Usage</h3>

        <div style={{
          width: "100%",
          height: "25px",
          background: "#222",
          borderRadius: "20px",
          overflow: "hidden"
        }}>
          <div style={{
            width: `${ram}%`,
            height: "100%",
            background: ram > 80 ? "red" : ram > 50 ? "orange" : "blue",
            transition: "width 0.5s ease-in-out"
          }} />
        </div>

        <p>{ram}%</p>
      </div>

    </div>
  );
}
