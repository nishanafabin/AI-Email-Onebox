import { Router } from 'express';

const router = Router();

// In-memory store for demo (in production, use database)
const accounts = new Map<string, any>();

// Get all configured accounts
router.get('/', (req, res) => {
  const accountList = Array.from(accounts.entries()).map(([id, config]) => ({
    accountId: id,
    user: config.user,
    host: config.host,
    port: config.port,
    status: 'active' // In real app, check IMAP connection status
  }));

  res.json({
    success: true,
    data: accountList
  });
});

// Add account (store reference)
router.post('/', (req, res) => {
  const { accountId, user, password, host, port } = req.body;
  
  accounts.set(accountId, { user, password, host, port });
  
  res.json({
    success: true,
    message: `Account ${accountId} configured`
  });
});

// Remove account
router.delete('/:accountId', (req, res) => {
  const { accountId } = req.params;
  accounts.delete(accountId);
  
  res.json({
    success: true,
    message: `Account ${accountId} removed`
  });
});

export default router;