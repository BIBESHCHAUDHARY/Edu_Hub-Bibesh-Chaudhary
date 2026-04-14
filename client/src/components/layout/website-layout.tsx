import { Outlet } from "react-router-dom";

import Footer from "../common/footer/footer";
import Navbar from "../common/navbar/navbar";
import MobileFootbar from "./mobile-footbar";

const WebsiteLayout = () => {
  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <Outlet />
      <MobileFootbar />
      <Footer />
    </main>
  );
};

export default WebsiteLayout;
