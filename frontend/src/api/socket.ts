// Socket.IO client wrapper
// Install socket.io-client for real-time features

interface SocketLike {
  on: (event: string, callback: (data: any) => void) => void;
  emit: (event: string, data: any) => void;
  connect: () => void;
  disconnect: () => void;
  id: string | undefined;
  connected: boolean;
}

function createStub(): SocketLike {
  return {
    on: () => {},
    emit: () => {},
    connect: () => {},
    disconnect: () => {},
    id: undefined,
    connected: false,
  };
}

export class SocketClient {
  socket: SocketLike = createStub();
  reconnectAttempts = 0;
  maxReconnectAttempts = 5;

  connect(token: string): void {
    void token;
    // Install socket.io-client and initialize here
    // this.socket = io(url, { auth: { token } });
  }

  disconnect(): void {
    this.socket.disconnect();
    this.socket = createStub();
  }

  on(event: string, callback: (data: any) => void): void {
    this.socket.on(event, callback);
  }

  off(event: string): void {
    this.socket.emit('off', event);
  }

  subscribe(room: string): void { this.socket.emit('subscribe', { room }); }
  unsubscribe(room: string): void { this.socket.emit('unsubscribe', { room }); }
  isConnected(): boolean { return this.socket.connected; }
}

export const socketClient = new SocketClient();
export default socketClient;
