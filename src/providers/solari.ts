import type { ProviderClient, ProviderSession } from "../types.js";
import { requireEnv } from "../utils/env.js";
import { Solari } from "@solaribrowser/sdk";

export class SolariProvider implements ProviderClient {
  readonly name = "SOLARI" as const;
  private _client: Solari | null = null;

  private client(): Solari {
    if (!this._client) {
      const apiKey = requireEnv("SOLARI_API_KEY");
      this._client = new Solari({ apiKey });
    }
    return this._client;
  }

  async create(): Promise<ProviderSession> {
    const session = await this.client().sessions.create();
    return { id: session.id, cdpUrl: session.cdpEndpoint };
  }

  async release(id: string): Promise<void> {
    await this.client().sessions.releaseAndWait(id);
  }
}
