import { EmailDocument } from '../models/EmailDocument';

export class WebhookService {
  private slackWebhookUrl: string;
  private genericWebhookUrl: string;

  constructor() {
    this.slackWebhookUrl = process.env.SLACK_WEBHOOK_URL!;
    this.genericWebhookUrl = process.env.WEBHOOK_SITE_URL!;
  }

  async triggerInterestedLeadWebhooks(email: EmailDocument) {
    try {
      await Promise.all([
        this.sendSlackNotification(email),
        this.sendGenericWebhook(email)
      ]);
      console.log(`Webhooks triggered for interested lead: ${email.subject}`);
    } catch (error) {
      console.error('Webhook trigger failed:', error);
    }
  }

  private async sendSlackNotification(email: EmailDocument) {
    if (!this.slackWebhookUrl) return;

    const slackPayload = {
      text: "🎯 New Interested Lead Detected!",
      blocks: [
        {
          type: "header",
          text: {
            type: "plain_text",
            text: "🎯 New Interested Lead"
          }
        },
        {
          type: "section",
          fields: [
            {
              type: "mrkdwn",
              text: `*Subject:*\n${email.subject}`
            },
            {
              type: "mrkdwn",
              text: `*From:*\n${email.from}`
            },
            {
              type: "mrkdwn",
              text: `*Date:*\n${new Date(email.date).toLocaleString()}`
            },
            {
              type: "mrkdwn",
              text: `*Account:*\n${email.accountId}`
            }
          ]
        },
        {
          type: "section",
          text: {
            type: "mrkdwn",
            text: `*Preview:*\n${email.body.substring(0, 200)}...`
          }
        }
      ]
    };

    await fetch(this.slackWebhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(slackPayload)
    });
  }

  private async sendGenericWebhook(email: EmailDocument) {
    if (!this.genericWebhookUrl) return;

    const webhookPayload = {
      event: 'InterestedLead',
      timestamp: new Date().toISOString(),
      email: {
        id: email.id,
        subject: email.subject,
        from: email.from,
        to: email.to,
        date: email.date,
        body: email.body,
        accountId: email.accountId,
        folder: email.folder,
        aiCategory: email.aiCategory
      },
      metadata: {
        source: 'ReachInbox-Onebox',
        version: '1.0.0'
      }
    };

    await fetch(this.genericWebhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(webhookPayload)
    });
  }
}