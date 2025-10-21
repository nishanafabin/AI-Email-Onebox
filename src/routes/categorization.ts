import { Router } from 'express';
import { ElasticsearchService } from '../services/elasticsearch';
import { GeminiService } from '../services/geminiService';

const router = Router();
const elasticsearchService = new ElasticsearchService();
const geminiService = new GeminiService();

// Manually categorize a specific email
router.post('/categorize/:emailId', async (req, res) => {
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

    // Categorize with Gemini
    const category = await geminiService.categorizeEmail(email as any);
    
    // Update category in Elasticsearch
    await elasticsearchService.updateEmailCategory('emails', emailId, category);

    res.json({
      success: true,
      data: {
        emailId,
        category,
        message: 'Email categorized successfully'
      }
    });
  } catch (error) {
    console.error('Categorization error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to categorize email'
    });
  }
});

// Get categorization statistics
router.get('/stats', async (req, res) => {
  try {
    const response = await elasticsearchService.searchEmails('emails', {
      size: 0 // Only get aggregations
    });

    // This would need aggregation queries to get category counts
    // For now, return basic stats
    res.json({
      success: true,
      data: {
        message: 'Categorization stats endpoint - implement aggregations for detailed stats'
      }
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get categorization stats'
    });
  }
});

export default router;