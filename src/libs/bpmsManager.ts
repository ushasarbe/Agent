import { Request } from "zeromq";

export class ZeroMQRequester {
  private static instance: ZeroMQRequester;
   // Define a constant for the address and port
   private static readonly SERVER_ADDRESS = "tcp://localhost";
   private static readonly SERVER_PORT = "5556";


  private constructor() {
  }

  public static getInstance(): ZeroMQRequester {
    if (!ZeroMQRequester.instance) {
      ZeroMQRequester.instance = new ZeroMQRequester();
    }

    return ZeroMQRequester.instance;
  }

public async request(message: string): Promise<void> {
    try {
      console.log("inside request");
      const socket = new Request();
      const serverUrl = `${ZeroMQRequester.SERVER_ADDRESS}:${ZeroMQRequester.SERVER_PORT}`;
      socket.connect(serverUrl);
      console.log(`client is connected to ${serverUrl}`);

      await socket.send(message);
      const [result] = await socket.receive();
      const resultString = result.toString('utf-8');  // Assuming utf-8 encoding, adjust if needed
      console.log(resultString);  
      //console.log(result);
    //   return result.toString();
    } catch (error) {
      console.error(error);
    }
  }

  

}
