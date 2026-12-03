import { CONSENT_TEXT } from '../constants/consentText';

export type AiChoice = 'ask' | 'allowed' | 'declined';
export interface ConsentStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}
const isChoice = (value: unknown): value is AiChoice => value === 'ask' || value === 'allowed' || value === 'declined';

/** Only account-scoped preferences are stored. No images or network calls. */
export class LocalAiConsentRepository {
  constructor(private readonly storage: ConsentStorage) {}
  private key(account: string): string {
    const owner = account.trim().toLowerCase();
    if (!owner) throw new Error(CONSENT_TEXT.errors.account);
    return `@forgemind:local-ai-consent:v1:${encodeURIComponent(owner)}`;
  }
  async read(account: string): Promise<AiChoice> {
    const key = this.key(account);
    let raw: string | null;
    try { raw = await this.storage.getItem(key); }
    catch { throw new Error(CONSENT_TEXT.errors.read); }
    if (raw === null) return 'ask';
    if (!isChoice(raw)) throw new Error(CONSENT_TEXT.errors.invalid);
    return raw;
  }
  async write(account: string, choice: AiChoice): Promise<void> {
    const key = this.key(account);
    if (!isChoice(choice)) throw new Error(CONSENT_TEXT.errors.invalid);
    try { await this.storage.setItem(key, choice); }
    catch { throw new Error(CONSENT_TEXT.errors.save); }
  }
}

/** One screen attempt. Locks synchronously before storage awaits or uploads. */
export class LocalAiConsentSession {
  private closed = false;
  private started = false;
  private choosing = false;
  private sent = false;
  constructor(
    private readonly repository: LocalAiConsentRepository,
    private readonly account: string,
    private readonly actions: {
      ask: () => void;
      manual: () => void;
      upload: () => Promise<void>;
    },
  ) {}
  close(): void { this.closed = true; }
  async start(): Promise<void> {
    if (this.closed || this.started) return;
    this.started = true;
    const choice = await this.repository.read(this.account);
    if (this.closed) return;
    if (choice === 'ask') this.actions.ask();
    else if (choice === 'declined') this.actions.manual();
    else await this.sendOnce();
  }
  async choose(choice: 'allowed' | 'declined'): Promise<void> {
    if (this.closed || this.choosing || this.sent) return;
    this.choosing = true;
    try {
      await this.repository.write(this.account, choice);
      if (this.closed) return;
      if (choice === 'declined') this.actions.manual();
      else await this.sendOnce();
    } catch (error) {
      // Storage failure can be retried; no upload has occurred in that case.
      if (!this.sent) this.choosing = false;
      throw error;
    }
  }
  private async sendOnce(): Promise<void> {
    if (this.closed || this.sent) return;
    this.sent = true;
    await this.actions.upload();
  }
}
