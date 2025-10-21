import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { EmailSyncManager } from './services/EmailSyncManager';
import emailRoutes from './routes/emails';
import categorizationRoutes from './routes/categorization';
import webhookRoutes from './routes/webhooks';
import accountRoutes from './routes/accounts';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const emailSyncManager = new EmailSyncManager();

app.use(express.json());

// Serve static files
app.use(express.static(path.join(__dirname, '../public')));

// API Routes
app.use('/api/accounts', accountRoutes);
app.use('/api/emails', emailRoutes);
app.use('/api/categorization', categorizationRoutes);
app.use('/api/webhooks', webhookRoutes);

// Serve frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'ReachInbox Onebox API is running',
    activeAccounts: emailSyncManager.getActiveAccounts().length
  });
});

app.post('/accounts', async (req, res) => {
  try {
    const { accountId, user, password, host, port } = req.body;
    await emailSyncManager.addAccount(accountId, { user, password, host, port });
    res.json({ message: `Account ${accountId} added successfully` });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add account' });
  }
});

app.delete('/accounts/:accountId', async (req, res) => {
  try {
    const { accountId } = req.params;
    await emailSyncManager.removeAccount(accountId);
    res.json({ message: `Account ${accountId} removed successfully` });
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove account' });
  }
});

// Initialize default accounts from environment
if (process.env.IMAP_USER && process.env.IMAP_PASSWORD) {
  emailSyncManager.addAccount('default', {
    user: process.env.IMAP_USER,
    password: process.env.IMAP_PASSWORD,
    host: process.env.IMAP_HOST || 'imap.gmail.com',
    port: parseInt(process.env.IMAP_PORT || '993')
  });
}

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log('Real-time IMAP IDLE synchronization active');
});

export default app;