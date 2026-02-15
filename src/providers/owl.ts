import type { ProviderClient, ProviderSession } from "../types.js";
import { requireEnv } from "../utils/env.js";

// Dynamic import to work around tsx CJS resolution with ESM-only package
let _OwlBrowser: any;
async function getOwlBrowser() {
  if (!_OwlBrowser) {
    const mod = await import("@olib-ai/owl-browser-sdk");
    _OwlBrowser = mod.OwlBrowser;
  }
  return _OwlBrowser;
}

export class OwlProvider implements ProviderClient {
  readonly name = "OWL" as const;
  private _client: any = null;

  private async client() {
    if (!this._client) {
      const OwlBrowser = await getOwlBrowser();
      const url = requireEnv("OWL_ENDPOINT");
      const token = requireEnv("OWL_HTTP_TOKEN");
      this._client = new OwlBrowser({ url, token });
      await this._client.connect();
    }
    return this._client;
  }

  async create(): Promise<ProviderSession> {
    const client = await this.client();
    const ctx = await client.createContext();
    const id = ctx.context_id;
    if (!id) throw new Error("Invalid Owl context response");
    return { id, cdpUrl: "" };
  }

  async navigate(id: string, url: string): Promise<void> {
    const client = await this.client();
    await client.navigate({ context_id: id, url, wait_until: "domcontentloaded" });
  }

  async release(id: string): Promise<void> {
    const client = await this.client();
    await client.closeContext({ context_id: id });
  }
}
