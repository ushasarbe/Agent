export type Secrets = Readonly<{
  readonly auth?: string;
  readonly authCert?: string;
  readonly secret?: string;
  readonly secretCert?: string;
}>;

export type Endpoint = Readonly<{
  uri: string;
  connect_timeout?: number;
  receive_timeout?: number;
}>;

export type Endpoints = Readonly<{
  bbufe: Endpoint;
  bpms: Endpoint;
  satfe: Endpoint;
}>;

export type Configuration = Readonly<{
  secrets: Secrets;
  endpoints: Endpoints;
}>;

export type Aggregators = {
  agent: {
    ip: string;
  };
  gateway_id: string;
  aggregators_ip_mac: Array<{
    id: string;
    ip: string;
    mac: string;
  }>;
};


export type InterfaceStatus = {
  interface_id: string;
  available?: boolean;
  connected?: boolean;
  synchronized?: boolean;
};

export type SystemCapabilities = {
  aggregator_index?: number;
  agent_software_version?: string;
  agent_mac_address?: string;
  qvt_port?: number;
  num_qv_channels?: number;
  container_bandwidths?: number[];
  container_multiplexing?: boolean;
  aggregator_hardware_type?: string[];
  aggregator_mac_addresses?: string[];
  aggregator_software_versions?: string[];
  aggregator_firmware_versions?: string[];
  interface_status?: InterfaceStatus[];
};
