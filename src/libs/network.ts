import { DNSResolve } from '#templates/network';
import dns from 'dns';

export class Network {
  public static isValidIP(address: string) {
    return /^(?:(?:^|\.)(?:2(?:5[0-5]|[0-4]\d)|1?\d?\d)){4}$/.test(address);
  }

  public static async resolve(address: string): Promise<DNSResolve> {
    if (this.isValidIP(address))
      return {
        ip: address,
        hostname: await Network.reverseLookup(address),
      };
    else
      return {
        ip: await Network.lookup(address),
        hostname: [address],
      };
  }

  public static reverseLookup(ip: string): Promise<string[]> {
    return new Promise((resolve) => {
      dns.reverse(ip, (err, domains) => {
        if (err !== null) {
          resolve([]);
        } else {
          resolve(domains);
        }
      });
    });
  }

  public static lookup(hostname: string): Promise<string> {
    return new Promise((resolve) => {
      dns.lookup(hostname, (err, address, family) => {
        if (err !== null) {
          resolve('');
        } else {
          resolve(address);
        }
      });
    });
  }
}
