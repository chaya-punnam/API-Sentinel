import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import MainLayout from "./layouts/MainLayout";

import Dashboard from "./pages/Dashboard";
import ApiRegistry from "./pages/ApiRegistry";
import Monitoring from "./pages/Monitoring";
import Incidents from "./pages/Incidents";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<MainLayout />}>

          <Route index element={<Dashboard />} />

          <Route path="apis" element={<ApiRegistry />} />

          <Route path="monitoring" element={<Monitoring />} />

          <Route path="incidents" element={<Incidents />} />

        </Route>

      </Routes>
    </BrowserRouter>
  );
}