import { Server as SocketServer, Socket } from "socket.io";
import { Server as HttpServer } from "http";
import { config } from "../config/config";
import Logging from "../library/Logging";
import user, { IUser } from "../models/user";
import { Connection, Message } from "../models/Chat";

//#region ConnectionList
let connectionList: Connection[] = [];
function addToList(socketId: string, userId: string, username: string): Connection {
  const cnx: Connection = { socketId: socketId, userId: userId , username: username};
  connectionList.push(cnx);
  return cnx;
}

function getUserId(socketId: string): Connection | undefined {
  return connectionList.filter((cnx) => cnx.socketId === socketId)[0];
}

function removeList(socketId: string) {
  connectionList = connectionList.filter((cnx) => cnx.socketId !== socketId);
}

//#endregion

export function setupWebChat(httpServer: HttpServer) {
  const io = new SocketServer(httpServer, {
    cors: { origin: config.corsOrigin || "*" },
  });
  Logging.info("Chat is online.");

  io.on("connection", (socket) => {
    var onChat: boolean = false;
    if (!onChat)
      socket.on("handshake", (user: Partial<IUser>) => {
        Logging.info(`User ${user.name} is connected.`);
        if (!user.name) {
          const error = "Name is empty!";
          Logging.error(error);
          socket.emit("error", error);
          return;
        }
        onChat = true;
        const cnx = addToList(socket.id, user._id as string, user.name);
        Logging.info(`User ${cnx.username} joined chat.`);
        io.emit("pushRefresh", connectionList);
      });

    socket.on("disconnect", () => {
      if (!onChat) return;
      Logging.info(`User ${getUserId(socket.id)?.username} has been disconnected.`);
      removeList(socket.id);
      onChat = false;
      io.emit("pushRefresh", connectionList);
    });

    socket.on("message", (message: Message) => {
      if (!onChat) return;

      Logging.info(
        `User ${message.name} said ${message.message} at ${message.timestamp}`,
      );
      io.emit("message", message);
    });

    socket.on("typing", (username: string) => {
      if (!onChat) return;
      const answer = `${username} is typing`;
      Logging.info(answer);
      io.emit("typing", answer);
    });

    socket.on("refresh", () => {
      if (!onChat) return;
      socket.emit("pushRefresh", connectionList);
    });
  });
}
