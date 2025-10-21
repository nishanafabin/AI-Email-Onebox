import { Router } from 'express';
import { ElasticsearchService } from '../services/elasticsearch';

const router = Router();
const elasticsearchService = new ElasticsearchService();

// Get all emails (paginated)
router.get('/', async (req, res) => {
  try {
    const {
      page = '1',
      limit = '20'
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const from = (pageNum - 1) * limitNum;

    const results = await elasticsearchService.searchEmails('emails', {
      from,
      size: limitNum
    });

    res.json({
      success: true,
      data: {
        emails: results.emails,
        pagination: {
          total: results.total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(results.total / limitNum)
        }
      }
    });
  } catch (error) {
    console.error('Get emails error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch emails'
    });
  }
});

// Search emails endpoint
router.get('/search', async (req, res) => {
  try {
    const {
      q: query,
      accountId,
      folder,
      aiCategory,
      page = '1',
      limit = '20',
      dateFrom,
      dateTo
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const from = (pageNum - 1) * limitNum;

    const searchParams = {
      query: query as string,
      accountId: accountId as string,
      folder: folder as string,
      aiCategory: aiCategory as string,
      from,
      size: limitNum,
      dateFrom: dateFrom as string,
      dateTo: dateTo as string
    };

    const results = await elasticsearchService.searchEmails('emails', searchParams);

    res.json({
      success: true,
      data: {
        emails: results.emails,
        pagination: {
          total: results.total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(results.total / limitNum)
        }
      }
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({
      success: false,
      error: 'Search failed'
    });
  }
});

// Get email by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const email = await elasticsearchService.getEmailById('emails', id);
    
    if (!email) {
      return res.status(404).json({
        success: false,
        error: 'Email not found'
      });
    }

    res.json({
      success: true,
      data: email
    });
  } catch (error) {
    console.error('Get email error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve email'
    });
  }
});

// Delete email
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await elasticsearchService.deleteEmail('emails', id);
    
    res.json({
      success: true,
      message: 'Email deleted successfully'
    });
  } catch (error) {
    console.error('Delete email error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete email'
    });
  }
});

// Get statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const stats = await elasticsearchService.getStats('emails');
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get statistics'
    });
  }
});

export default router;