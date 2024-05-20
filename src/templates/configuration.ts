export type Secrets = Readonly<{
  readonly auth?: string;
  readonly authCert?: string;
  readonly secret?: string;
  readonly secretCert?: string;
}>;

export type Endpoints = Readonly<{
  bbufe: string;
  bpms: string;
  satfe: string;
}>;

export type Configuration = Readonly<{
  secrets: Secrets;
  endpoints: Endpoints;
}>;
