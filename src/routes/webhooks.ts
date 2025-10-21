import { Router } from 'express';
import { ElasticsearchService } from '../services/elasticsearch';
import { WebhookService } from '../services/webhookService';

const router = Router();
const elasticsearchService = new ElasticsearchService();
const webhookService = new WebhookService();

// Manually trigger webhooks for an email
router.post('/trigger/:emailId', async (req, res) => {
  try {
    const { emailId } = req.params;
    
    // Get email from Elasticsearch
    const email = await elasticsearchService.getEmailById('emails', emailId);
    if (!email) {
      return res.status(404).json({
        success: false,
        error: 'Email not found'
      });
    }

    // Trigger webhooks regardless of category (for testing)
    await webhookService.triggerInterestedLeadWebhooks(email);

    res.json({
      success: true,
      data: {
        emailId,
        message: 'Webhooks triggered successfully'
      }
    });
  } catch (error) {
    console.error('Webhook trigger error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to trigger webhooks'
    });
  }
});

// Test webhook endpoints
router.post('/test/slack', async (req, res) => {
  try {
    const testEmail = {
      id: 'test-123',
      subject: 'Test Slack Notification',
      from: 'test@example.com',
      to: ['recipient@example.com'],
      body: 'This is a test email for Slack webhook integration.',
      date: new Date(),
      accountId: 'test-account',
      folder: 'INBOX',
      aiCategory: 'Interested' as const,
      indexedAt: new Date()
    };

    await webhookService.triggerInterestedLeadWebhooks(testEmail);

    res.json({
      success: true,
      message: 'Test webhooks sent successfully'
    });
  } catch (error) {
    console.error('Test webhook error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to send test webhooks'
    });
  }
});

export default router;