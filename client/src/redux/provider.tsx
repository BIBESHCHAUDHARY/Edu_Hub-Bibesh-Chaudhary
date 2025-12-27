import { Provider } from "react-redux";
import { persistor, store } from "./store";
import { Toaster } from "@/components/ui/sonner";
import Loader from "@/components/common/loader/loader";
import { PersistGate } from "redux-persist/integration/react";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <PersistGate loading={<Loader />} persistor={persistor}>
        {children}
      </PersistGate>
      <Toaster richColors />
    </Provider>
  );
}
