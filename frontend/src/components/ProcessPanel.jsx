import { useEffect, useState } from "react";
import axios from "axios";

export default function ProcessPanel() {

  const [processes, setProcesses] = useState([]);

  useEffect(() => {

    const interval = setInterval(async () => {

      const res = await axios.get("http://localhost:8000/processes");

      setProcesses(res.data.top_processes);

    }, 3000);

    return () => clearInterval(interval);

  }, []);

  return (
    <div style={{ marginTop: "20px" }}>

      <h3>🔥 Top Heavy Processes</h3>

      {processes.map((p, i) => (
        <div key={i} style={{
          padding: "10px",
          margin: "5px",
          background: "#111",
          color: "white",
          borderRadius: "8px"
        }}>
          <b>{p.name}</b>
          <div>CPU: {p.cpu}%</div>
          <div>RAM: {p.ram}%</div>
        </div>
      ))}

    </div>
  );
}

