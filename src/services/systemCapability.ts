import axios from "axios";
import { environment } from "#utils/environment";
import { Logger } from "#utils/logger";
import { config } from "#utils/config";
import { SystemCapabilities } from "#templates/configuration";

const logger = new Logger(__filename);

class SystemCapabilityService {
  private readonly port: number | string;
  private readonly path: string;

  constructor(
    port: number | string = environment.port,
    path: string = "/api/v1/config/system-capability"
  ) {
    this.port = port;
    this.path = path;
  }

  private makeUrl(ip: string): string {
    return `http://${ip}:${this.port}${this.path}`;
  }

  public async postOnce(): Promise<{
    combined: SystemCapabilities;
    errors: Array<{ ip: string; error: any }>;
  }> {
    const method = Logger.methodName();

    if (!config.Aggregators || !Array.isArray(config.Aggregators.aggregators_ip_mac)) {
      logger.warn(method, "No aggregators configured; skipping system capability fan-out.");
      return { combined: {}, errors: [] };
    }

    const targets = config.Aggregators.aggregators_ip_mac;
    if (targets.length === 0) {
      logger.warn(method, "aggregators_ip_mac is empty; nothing to call.");
      return { combined: {}, errors: [] };
    }

    const jobs = targets.map(async ({ ip }) => {
      const url = this.makeUrl(ip);
      try {
        const resp = await axios.post<SystemCapabilities>(url, {}, { headers: { "Content-Type": "application/json" } });
        return { ip, ok: true as const, data: resp.data };
      } catch (e: any) {
        const data = e?.response?.data ?? e?.message ?? "unknown error";
        return { ip, ok: false as const, error: data };
      }
    });

    const settled = await Promise.allSettled(jobs);

    const successes: SystemCapabilities[] = [];
    const errors: Array<{ ip: string; error: any }> = [];

    for (const s of settled) {
      if (s.status === "fulfilled") {
        if (s.value.ok) successes.push(s.value.data);
        else errors.push({ ip: s.value.ip, error: s.value.error });
      } else {
        errors.push({ ip: "unknown", error: s.reason });
      }
    }

    const combined: SystemCapabilities = {
      agent_software_version: process.env.AGENT_SOFTWARE_VERSION || "",
      agent_mac_address: process.env.AGENT_MAC_ADDRESS || "",
      qvt_port: successes.find(c => typeof c.qvt_port === "number")?.qvt_port,
      num_qv_channels: successes.reduce((sum, c) => sum + (c.num_qv_channels ?? 0), 0),
      container_bandwidths: successes.flatMap(c => c.container_bandwidths ?? []),
      container_multiplexing: (() => {
        let acc: boolean | undefined = undefined;
        for (const c of successes) {
          if (typeof c.container_multiplexing === "boolean") {
            acc = typeof acc === "boolean" ? acc && c.container_multiplexing : c.container_multiplexing;
          }
        }
        return acc;
      })(),
      aggregator_hardware_type: successes.flatMap(c => c.aggregator_hardware_type ?? []),
      aggregator_mac_addresses: successes.flatMap(c => c.aggregator_mac_addresses ?? []),
      aggregator_software_versions: successes.flatMap(c => c.aggregator_software_versions ?? []),
      aggregator_firmware_versions: successes.flatMap(c => c.aggregator_firmware_versions ?? []),
      interface_status: successes.flatMap(c => c.interface_status ?? []),
    };

    config.storeCapabilities(combined);

    logger.info(method, "System capability fan-out finished. ok=%d fail=%d", successes.length, errors.length);

    return { combined, errors };
  }
}


export const systemCapabilityService = new SystemCapabilityService();