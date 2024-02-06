export interface Secrets {
  readonly auth?: string;
  readonly authCert?: string;
  readonly secret?: string;
  readonly secretCert?: string;
}

export interface Configuration {
  readonly secrets: Secrets;
}
