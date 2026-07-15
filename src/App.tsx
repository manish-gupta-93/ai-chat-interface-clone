import { MemoryRouter as Router, Routes, Route } from "react-router-dom";
import { ChatApp } from "./pages/ChatApp";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<ChatApp />} />
        <Route path="/chat/:id" element={<ChatApp />} />
      </Routes>
    </Router>
  );
}