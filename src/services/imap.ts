const Imap = require('node-imap');
import { EventEmitter } from 'events';
import { EmailDocument } from '../models/EmailDocument';
import { TextProcessor } from '../utils/textProcessor';

export class ImapService extends EventEmitter {
  private imap: any;
  private accountId: string;
  private isIdle = false;
  private idleTimer?: NodeJS.Timeout;

  constructor(accountId: string, config: any) {
    super();
    this.accountId = accountId;
    this.imap = new (Imap as any)({
      user: config.user,
      password: config.password,
      host: config.host,
      port: config.port || 993,
      tls: true,
      tlsOptions: { rejectUnauthorized: false },
      keepalive: true
    });

    this.setupEventHandlers();
  }

  private setupEventHandlers() {
    this.imap.once('ready', async () => {
      console.log(`IMAP connection ready for ${this.accountId}`);
      await this.performInitialSync();
      this.startIdleMode();
    });

    this.imap.on('mail', (numNewMsgs: number) => {
      console.log(`${numNewMsgs} new messages for ${this.accountId}`);
      this.handleNewMail();
    });

    this.imap.on('expunge', (seqno: number) => {
      console.log(`Message ${seqno} deleted for ${this.accountId}`);
    });

    this.imap.once('error', (err: Error) => {
      console.error(`IMAP error for ${this.accountId}:`, err);
      this.emit('error', err);
    });

    this.imap.once('end', () => {
      console.log(`IMAP connection ended for ${this.accountId}`);
      this.stopIdleMode();
    });
  }

  connect() {
    this.imap.connect();
  }

  private async performInitialSync() {
    try {
      await this.openFolder('INBOX');
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const emails = await this.fetchEmails(['SINCE', thirtyDaysAgo.toISOString().split('T')[0]]);
      this.emit('initialSync', emails);
    } catch (error) {
      console.error('Initial sync failed:', error);
    }
  }

  private async openFolder(folderName: string) {
    return new Promise((resolve, reject) => {
      this.imap.openBox(folderName, false, (err: Error | null, box?: any) => {
        if (err) reject(err);
        else resolve(box);
      });
    });
  }

  private startIdleMode() {
    if (this.isIdle) return;
    
    this.imap.idle((err?: Error) => {
      if (err) {
        console.error('IDLE error:', err);
        return;
      }
      this.isIdle = true;
      console.log(`IDLE mode started for ${this.accountId}`);
      
      // Restart IDLE every 29 minutes to prevent timeout
      this.idleTimer = setTimeout(() => {
        this.restartIdle();
      }, 29 * 60 * 1000);
    });
  }

  private restartIdle() {
    if (this.isIdle) {
      this.imap.idle();
      this.isIdle = false;
      setTimeout(() => this.startIdleMode(), 1000);
    }
  }

  private stopIdleMode() {
    if (this.idleTimer) {
      clearTimeout(this.idleTimer);
    }
    this.isIdle = false;
  }

  private async handleNewMail() {
    try {
      const newEmails = await this.fetchEmails(['UNSEEN']);
      newEmails.forEach(email => {
        this.emit('newEmail', email);
      });
    } catch (error) {
      console.error('Error handling new mail:', error);
    }
  }

  private async fetchEmails(criteria: any[]): Promise<EmailDocument[]> {
    return new Promise((resolve, reject) => {
      this.imap.search(criteria, (err: Error | null, results: number[]) => {
        if (err) {
          reject(err);
          return;
        }

        if (results.length === 0) {
          resolve([]);
          return;
        }

        const fetch = this.imap.fetch(results, { 
          bodies: 'TEXT',
          envelope: true,
          struct: true
        });
        const emails: EmailDocument[] = [];

        fetch.on('message', (msg: any, seqno: number) => {
          let body = '';
          let envelope: any;
          let uid: string;

          msg.on('body', (stream: any) => {
            stream.on('data', (chunk: any) => {
              body += chunk.toString('utf8');
            });
          });

          msg.once('attributes', (attrs: any) => {
            envelope = attrs.envelope;
            uid = attrs.uid.toString();
          });

          msg.once('end', () => {
            const email: EmailDocument = {
              id: uid,
              accountId: this.accountId,
              folder: 'INBOX',
              subject: TextProcessor.cleanSubject(envelope.subject?.[0] || ''),
              body: TextProcessor.stripHtml(body),
              from: envelope.from?.[0]?.address || '',
              to: envelope.to?.map((addr: any) => addr.address) || [],
              date: new Date(envelope.date),
              aiCategory: 'Uncategorized',
              indexedAt: new Date()
            };
            emails.push(email);
          });
        });

        fetch.once('error', reject);
        fetch.once('end', () => resolve(emails));
      });
    });
  }

  disconnect() {
    this.stopIdleMode();
    this.imap.end();
  }
}