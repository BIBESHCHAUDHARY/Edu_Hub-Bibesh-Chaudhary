import router from "./routes/router";
import { Providers } from "./redux/provider";
import { RouterProvider } from "react-router-dom";

function App() {
  return (
    <Providers>
      <RouterProvider router={router} />
    </Providers>
  );
}

export default App;


