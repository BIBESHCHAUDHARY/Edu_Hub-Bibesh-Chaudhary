import { io, type Socket } from "socket.io-client";
import { getApiUrl } from "./api";

let socket: Socket | null = null;
let lastToken: string | null = null;

/** Clear the socket instance (e.g. on auth error or logout). Next getSocket() will create a new one. */
export const clearSocket = () => {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
  lastToken = null;
};

export const getSocket = (token: string | null): Socket | null => {
  if (!token || token.trim() === "") {
    return null;
  }

  if (socket?.connected && lastToken === token) {
    return socket;
  }

  if (socket || lastToken !== token) {
    clearSocket();
  }

  lastToken = token;
  const baseUrl = getApiUrl("/").replace(/\/+$/, "");

  socket = io(baseUrl, {
    withCredentials: true,
    auth: { token },
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });

  return socket;
};

