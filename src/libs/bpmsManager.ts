import { Request } from 'zeromq';

export class ZeroMQRequester {
  private static instance: ZeroMQRequester;
  // Define a constant for the address and port
  private static readonly SERVER_ADDRESS = 'tcp://localhost';
  //private static readonly SERVER_PORT = '6000';

  private constructor() {}

  public static getInstance(): ZeroMQRequester {
    if (!ZeroMQRequester.instance) {
      ZeroMQRequester.instance = new ZeroMQRequester();
    }

    return ZeroMQRequester.instance;
  }

  public async request(message: string, module: string): Promise<void> {
    try {
      console.log('inside request');
      const portMap: Record<string, string> = {
        satfe: '6000', // Replace '6000' with the actual port for 'satfe'
        // Add other module-port mappings as needed
      };
      const port = portMap[module];
      if (!port) {
        console.error(`Module is not present in the map: ${module}`);
        return;
      }
      const socket = new Request();
      //const serverUrl = `${ZeroMQRequester.SERVER_ADDRESS}:${ZeroMQRequester.SERVER_PORT}`;
      const serverUrl = `${ZeroMQRequester.SERVER_ADDRESS}:${port}`;
      socket.connect(serverUrl);
      console.log(`client is connected to ${serverUrl}`);

      await socket.send(message);
      const [result] = await socket.receive();
      const resultString = result.toString('utf-8'); // Assuming utf-8 encoding, adjust if needed
      console.log(resultString);
      //console.log(result);
      //   return result.toString();
    } catch (error) {
      console.error(error);
    }
  }
}
