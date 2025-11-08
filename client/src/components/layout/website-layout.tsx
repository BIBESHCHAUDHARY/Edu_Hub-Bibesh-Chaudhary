import { Outlet } from "react-router-dom";

import Footer from "../common/footer/footer";
import Navbar from "../common/navbar/navbar";

const WebsiteLayout = () => {
  return (
    <main className="bg-white">
      <Navbar />
      <Outlet />
      <Footer />
    </main>
  );
};

export default WebsiteLayout;
