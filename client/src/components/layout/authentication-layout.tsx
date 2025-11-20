import { ArrowLeft } from "lucide-react";
import AuthImage from "@/assets/EduHubAuth.jpg";
import { Outlet, useNavigate } from "react-router-dom";

function AuthenticationLayout() {
  const navigate = useNavigate();

  return (
    <div className="h-screen relative flex-col items-center justify-center md:grid lg:max-w-none lg:grid-cols-2 lg:px-0">
      <div
        className=" absolute top-1.5 left-1.5 border-2 border-primary rounded-full p-1 cursor-pointer"
        onClick={() => navigate("/")}
      >
        <ArrowLeft className="text-primary" />
      </div>
      <div className="p-8 h-full flex justify-center lg:rounded-tl-[74px] lg:rounded-bl-[74px] items-center">
        <div className="mx-auto w-full flex md:w-[466px] flex-col sm:w-[350px] justify-between gap-8">
          <h1 className="text-5xl font-semibold text-primary tracking-tight">
            Edu_Hub
          </h1>
          <div className="flex-1 flex flex-col items-start justify-center w-full">
            <Outlet />
          </div>
        </div>
      </div>
      <div className="hidden lg:flex ">
        <img src={AuthImage} alt="Auth Image" className=" h-screen w-full" />
      </div>
    </div>
  );
}

export default AuthenticationLayout;
