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
