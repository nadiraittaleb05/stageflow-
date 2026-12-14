import { createBrowserRouter } from "react-router-dom";
import LoginPage from "../pages/login.jsx";
import InscriptionPage from "../pages/incription.jsx";
import Layout from "../pages/Layout.jsx";
import Home from "../pages/Home.jsx";
import Entreprise from "../pages/Entreprise.jsx";
import Admin from "../pages/Admin.jsx";
import Etudiant from "../pages/Etudiant.jsx";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/register",
    element: <InscriptionPage />,
  },
  {
    path: "/home",
    element: <Home />,
  },
  {
    path: "/entreprise",
    element: <Entreprise />,
  },
  {
    path: "/admin",
    element: <Admin />,
  },
  {
    path: "/etudiant",
    element: <Etudiant />,
  },
  {
    path: "/Home",
    element: <Home />,
  },
]);