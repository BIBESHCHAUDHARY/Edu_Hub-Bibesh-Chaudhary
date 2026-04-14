import { ArrowLeft } from "lucide-react";
import AuthImage from "@/assets/EduHubAuth.jpg";
import { Outlet, useNavigate } from "react-router-dom";

function AuthenticationLayout() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center md:grid lg:max-w-none lg:grid-cols-2 lg:px-0 bg-muted/20">
      <button
        type="button"
        className="absolute top-5 left-5 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background/80 shadow-sm transition-colors hover:bg-accent hover:border-primary/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onClick={() => navigate("/")}
        aria-label="Back to home"
      >
        <ArrowLeft className="h-5 w-5 text-foreground" />
      </button>
      <div className="relative p-8 md:p-12 h-full flex justify-center lg:rounded-r-[2rem] items-center bg-background shadow-xl">
        <div className="mx-auto w-full max-w-[420px] flex flex-col gap-10">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-primary">
              EduHub
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Learn without limits
            </p>
          </div>
          <div className="flex-1 flex flex-col items-stretch justify-center w-full">
            <Outlet />
          </div>
        </div>
      </div>
      <div className="hidden lg:block relative overflow-hidden">
        <img
          src={AuthImage}
          alt="Learning"
          className="h-screen w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
      </div>
    </div>
  );
}

export default AuthenticationLayout;
