import { ImapService } from './imap';
import { ElasticsearchService } from './elasticsearch';
import { GeminiService } from './geminiService';
import { WebhookService } from './webhookService';
import { EmailDocument } from '../models/EmailDocument';

interface AccountConfig {
  user: string;
  password: string;
  host: string;
  port: number;
}

export class EmailSyncManager {
  private imapServices: Map<string, ImapService> = new Map();
  private elasticsearchService: ElasticsearchService;
  private geminiService: GeminiService;
  private webhookService: WebhookService;

  constructor() {
    this.elasticsearchService = new ElasticsearchService();
    this.geminiService = new GeminiService();
    this.webhookService = new WebhookService();
    this.initializeIndex();
  }

  private async initializeIndex() {
    try {
      await this.elasticsearchService.createIndex('emails');
    } catch (error) {
      console.error('Failed to initialize Elasticsearch index:', error);
    }
  }

  async addAccount(accountId: string, config: AccountConfig) {
    const imapService = new ImapService(accountId, config);
    
    imapService.on('initialSync', async (emails: EmailDocument[]) => {
      console.log(`Initial sync: ${emails.length} emails for ${accountId}`);
      await this.indexEmails(emails);
    });

    imapService.on('newEmail', async (email: EmailDocument) => {
      console.log(`New email received for ${accountId}: ${email.subject}`);
      await this.indexEmails([email]);
    });

    imapService.on('error', (error) => {
      console.error(`IMAP error for ${accountId}:`, error);
    });

    this.imapServices.set(accountId, imapService);
    imapService.connect();
  }

  private async indexEmails(emails: EmailDocument[]) {
    for (const email of emails) {
      try {
        // Index email first
        await this.elasticsearchService.indexEmail('emails', email);
        
        // Categorize with AI in background
        this.categorizeEmailAsync(email);
      } catch (error) {
        console.error('Failed to index email:', error);
      }
    }
  }

  private async categorizeEmailAsync(email: EmailDocument) {
    try {
      const category = await this.geminiService.categorizeEmail(email);
      await this.elasticsearchService.updateEmailCategory('emails', email.id, category);
      
      // Trigger webhooks for interested leads
      if (category === 'Interested') {
        email.aiCategory = category; // Update local object
        await this.webhookService.triggerInterestedLeadWebhooks(email);
      }
    } catch (error) {
      console.error(`Failed to categorize email ${email.id}:`, error);
    }
  }

  async removeAccount(accountId: string) {
    const imapService = this.imapServices.get(accountId);
    if (imapService) {
      imapService.disconnect();
      this.imapServices.delete(accountId);
    }
  }

  getActiveAccounts(): string[] {
    return Array.from(this.imapServices.keys());
  }
}