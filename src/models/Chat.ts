
export interface Message {
    name: string;
    message: string;
    timestamp?: number;
}

export interface Connection {
    socketId: string;
    userId: string;
    username: string;
}

export interface Result{
    success : boolean;
}

export type SocketEvent = 
'handshake' | 'typing' | 'pushRefresh' | 'refresh' | 'disconnect' | 'message' | 'error';




