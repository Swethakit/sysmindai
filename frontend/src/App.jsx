import { useState } from 'react'
import './App.css'

// components (we will create these next)
import SystemBars from './components/SystemBars'
import Chatbot from './components/Chatbot'
import ProcessPanel from "./components/ProcessPanel";

function App() {

  return (
    <>
      {/* HEADER */}
      <section id="center">
        <h1>🤖 SysMind AI</h1>
        <p>Real-time System Monitoring + AI Agent</p>
      </section>

      {/* SYSTEM MONITOR */}
      <section style={{ padding: "20px" }}>
        <SystemBars />
        <ProcessPanel />
      </section>

      {/* CHATBOT SECTION */}
      <section style={{ padding: "20px" }}>
        <h2>💬 AI Command Center</h2>
        <Chatbot />
      </section>

      {/* FOOTER SPACER */}
      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  )
}

export default App