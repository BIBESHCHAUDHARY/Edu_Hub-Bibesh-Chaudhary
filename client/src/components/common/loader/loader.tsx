import { Loader2 } from "lucide-react";

const Loader = () => {
  return (
    <div className="flex h-screen w-full items-center justify-center">
      <Loader2 className="animate-spin h-8 w-8 text-primary" />
    </div>
  );
};

export default Loader;
