# ReachInbox API Documentation

## Base URL
`http://localhost:3000`

## Frontend Interface
**GET** `/` - Access the web interface at http://localhost:3000

## Account Management Endpoints

### 1. List Accounts
**GET** `/api/accounts`

Get all configured email accounts.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "accountId": "user@example.com",
      "user": "user@example.com",
      "host": "imap.gmail.com",
      "port": 993,
      "status": "active"
    }
  ]
}
```

## Email Search & Management Endpoints

### 2. Get All Emails
**GET** `/api/emails`

Get paginated list of all emails.

**Query Parameters:**
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Results per page (default: 20)

**Response:**
```json
{
  "success": true,
  "data": {
    "emails": [...],
    "pagination": {
      "total": 150,
      "page": 1,
      "limit": 20,
      "totalPages": 8
    }
  }
}
```

### 3. Search Emails
**GET** `/api/emails/search`

Search through indexed emails with full-text search and filtering capabilities.

**Query Parameters:**
- `q` (string, optional): Search query for subject and body
- `accountId` (string, optional): Filter by account ID
- `folder` (string, optional): Filter by folder (INBOX, Sent, etc.)
- `aiCategory` (string, optional): Filter by AI category (Interested, Meeting Booked, Not Interested, Spam, Out of Office)
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Results per page (default: 20)
- `dateFrom` (string, optional): Start date filter (ISO format)
- `dateTo` (string, optional): End date filter (ISO format)

**Example:**
```bash
GET /api/emails/search?q=meeting&accountId=user@example.com&folder=INBOX&page=1&limit=10
```

**Response:**
```json
{
  "success": true,
  "data": {
    "emails": [
      {
        "id": "12345",
        "accountId": "user@example.com",
        "folder": "INBOX",
        "subject": "Meeting Tomorrow",
        "body": "Let's discuss the project...",
        "from": "sender@example.com",
        "to": ["user@example.com"],
        "date": "2024-01-15T10:30:00Z",
        "aiCategory": "Meeting Booked",
        "indexedAt": "2024-01-15T10:31:00Z",
        "_score": 1.5,
        "highlight": {
          "subject": ["<em>Meeting</em> Tomorrow"],
          "body": ["Let's discuss the <em>meeting</em>..."]
        }
      }
    ],
    "pagination": {
      "total": 150,
      "page": 1,
      "limit": 10,
      "totalPages": 15
    }
  }
}
```

### 4. Get Email by ID
**GET** `/api/emails/:id`

Retrieve a specific email by its ID.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "12345",
    "accountId": "user@example.com",
    "subject": "Meeting Tomorrow",
    "body": "Full email content...",
    "from": "sender@example.com",
    "to": ["user@example.com"],
    "date": "2024-01-15T10:30:00Z",
    "aiCategory": "Meeting Booked"
  }
}
```

### 5. Delete Email
**DELETE** `/api/emails/:id`

Delete an email from the index.

**Response:**
```json
{
  "success": true,
  "message": "Email deleted successfully"
}
```

### 6. Get Statistics
**GET** `/api/emails/stats/overview`

Get email statistics.

**Response:**
```json
{
  "success": true,
  "data": {
    "totalEmails": 1250
  }
}
```

## Webhook Integration Endpoints

### 7. Trigger Webhooks Manually
**POST** `/api/webhooks/trigger/:emailId`

Manually trigger Slack and generic webhooks for a specific email.

**Response:**
```json
{
  "success": true,
  "data": {
    "emailId": "12345",
    "message": "Webhooks triggered successfully"
  }
}
```

### 8. Test Webhook Integration
**POST** `/api/webhooks/test/slack`

Send test webhooks to verify Slack and generic webhook integration.

**Response:**
```json
{
  "success": true,
  "message": "Test webhooks sent successfully"
}
```

## AI Categorization Endpoints

### 9. Manually Categorize Email
**POST** `/api/categorization/categorize/:id`

Manually trigger AI categorization for a specific email.

**Response:**
```json
{
  "success": true,
  "data": {
    "emailId": "12345",
    "category": "Meeting Booked",
    "message": "Email categorized successfully"
  }
}
```

### 10. Get Categorization Stats
**GET** `/api/categorization/stats`

Get AI categorization statistics.

## Account Management Endpoints

### 11. Add Email Account
**POST** `/api/accounts`

Add a new IMAP account for synchronization.

**Request Body:**
```json
{
  "accountId": "user2@example.com",
  "user": "user2@example.com",
  "password": "app-password",
  "host": "imap.gmail.com",
  "port": 993
}
```

### 12. Remove Email Account
**DELETE** `/api/accounts/:accountId`

Remove an IMAP account from synchronization.

### 13. Health Check
**GET** `/health`

Check API status and active accounts.

**Response:**
```json
{
  "status": "OK",
  "message": "ReachInbox Onebox API is running",
  "activeAccounts": 2
}
```

## Search Features

### Full-Text Search
- Searches across `subject` and `body` fields
- Subject field has 2x boost for relevance
- Supports fuzzy matching for typos
- Returns highlighted matches

### Filtering
- **Account ID**: Exact match filtering
- **Folder**: Filter by email folder
- **Date Range**: Filter emails by date range
- **AI Category**: Filter by AI-assigned categories

### Pagination
- Configurable page size (default: 20)
- Total count and page information included
- Sorted by date (newest first)

### Response Features
- **Relevance Scoring**: Search results include `_score`
- **Highlighting**: Matched terms highlighted in results
- **Fast Filtering**: Keyword fields for instant filtering

## Frontend Features

### Web Interface
Access the complete web interface at `http://localhost:3000`

### UI Components
- **Email List**: Displays paginated emails with subject, sender, date, and AI category
- **Search Bar**: Real-time search across email subject, body, and sender
- **Filter Dropdowns**: Filter by account, folder, and AI category
- **AI Category Tags**: Color-coded tags showing AI classification
- **Statistics Dashboard**: Shows total emails and active accounts
- **Pagination**: Navigate through large email collections

### Color-Coded Categories
- 🟢 **Interested**: Green background for potential leads
- 🔵 **Meeting Booked**: Blue background for scheduled meetings
- 🔴 **Not Interested**: Red background for declined opportunities
- 🟡 **Spam**: Yellow background for spam emails
- ⚫ **Out of Office**: Gray background for auto-replies
- ⚪ **Uncategorized**: Light gray for unprocessed emails

### Real-time Updates
- New emails appear automatically as they're synchronized
- AI categories update in real-time as emails are processed
- Search and filter results update instantly

## Webhook Integration

### Automatic Triggers
- **Interested Leads**: Automatically triggers when AI categorizes email as 'Interested'
- **Slack Notifications**: Rich formatted messages with email details
- **Generic Webhooks**: JSON payload for external automation systems

### Webhook Payloads

**Slack Notification Format:**
- Header with lead notification
- Email subject, sender, date, account
- Email preview (first 200 characters)
- Rich formatting with blocks and fields

**Generic Webhook Format:**
```json
{
  "event": "InterestedLead",
  "timestamp": "2024-01-15T10:30:00Z",
  "email": {
    "id": "12345",
    "subject": "Meeting Request",
    "from": "lead@company.com",
    "body": "Full email content...",
    "aiCategory": "Interested"
  },
  "metadata": {
    "source": "ReachInbox-Onebox",
    "version": "1.0.0"
  }
}
```