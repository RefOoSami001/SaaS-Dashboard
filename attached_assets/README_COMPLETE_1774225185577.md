# WhatsApp AI SaaS Platform - Complete Documentation

## 📱 Project Overview

A production-ready **WhatsApp Business Automation Platform** that combines WhatsApp connectivity with AI-powered conversational agents. Users can:

- ✅ Connect multiple WhatsApp sessions (Business Accounts)
- ✅ Configure AI agents with business context
- ✅ Send manual and bulk messages
- ✅ Auto-reply with AI using business-specific instructions
- ✅ Manage contacts and conversation memory
- ✅ Control everything via REST API

**Tech Stack**: Node.js + TypeScript + Express + MongoDB + Google Gemini API + whatsapp-web.js

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- MongoDB 4.4+
- Google Gemini API key
- npm or yarn

### Installation

```bash
# 1. Clone repository
git clone <repo-url>
cd whtsapp-sass

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
# Edit .env with your values:
# - MONGODB_URI=mongodb://localhost/whatsapp-sass
# - JWT_SECRET=your-super-secret-key
# - GEMINI_API_KEY=your-gemini-key

# 4. Build TypeScript
npm run build

# 5. Start server
npm run start

# Server ready at: http://localhost:5000
```

### Docker Deployment

```bash
docker-compose up -d
# Includes MongoDB + API in containers
```

---

## 📡 Quick API Test

### 1. Register User

```bash
curl -X POST http://localhost:5000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"secure123"}'

# Response:
# {"token":"eyJhbGc...","user":{"email":"user@example.com"}}
```

### 2. Create WhatsApp Session

```bash
# Save token from step 1 as TOKEN
curl -X POST http://localhost:5000/sessions \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"label":"My Business"}'

# Response includes: publicId, status="qr_pending"
```

### 3. Get QR Code

```bash
SESSION_ID="<publicId from step 2>"
curl -X POST http://localhost:5000/sessions/$SESSION_ID/start \
  -H "Authorization: Bearer $TOKEN"

# Response includes: qrCode (base64 PNG)
# Open in browser: data:image/png;base64,<qrCode>
# Scan with WhatsApp app
```

### 4. Configure AI Agent

```bash
curl -X PUT http://localhost:5000/sessions/$SESSION_ID/ai-agent \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "businessName": "John Coffee Shop",
    "businessDescription": "Premium specialty coffee and pastries",
    "servicesAndProducts": "Espresso, Lattes, Cold Brew, Pastries, Cakes",
    "languagePreference": "Auto",
    "toneOfVoice": "Friendly, professional, helpful",
    "geminiApiKey": "your-gemini-key-here",
    "typingIndicator": {
      "enabled": true,
      "typingDurationMs": 800,
      "minWordCount": 10
    },
    "memoryRetentionMessageCount": 50
  }'
```

### 5. Send Message

```bash
curl -X POST http://localhost:5000/sessions/$SESSION_ID/send \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "to": "1234567890",
    "body": "Hello! Can you tell me your opening hours?"
  }'
```

### 6. Bulk Send

```bash
curl -X POST http://localhost:5000/sessions/$SESSION_ID/send-bulk \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "recipients": ["1234567890", "0987654321"],
    "body": "Special promotion: 20% off all pastries!",
    "delayMs": {"minMs": 5000, "maxMs": 15000}
  }'
```

---

## 🎯 Core Features Deep Dive

### Feature 1: Multi-Session Management

Each WhatsApp session runs independently:

- **Create**: Initialize new session
- **Start**: Connect to WhatsApp (QR scan)
- **Stop**: Disconnect (preserve session)
- **Delete**: Permanent removal
- **List**: See all sessions + status

```
Status Flow:
disconnected → qr_pending (show QR) → connected → error (retry)
```

### Feature 2: AI Agent Configuration

Per-session AI personality:

- **Business Context**: Name, description, services
- **Language**: Auto-detect or force specific language
- **Tone**: Personality instructions (friendly, professional, etc)
- **Memory**: Retain last N messages (1-500)
- **Typing**: Simulate user typing before reply
- **Model**: Google Gemini 2.0 Flash Preview (static)

System automatically builds prompt:

```
You are an AI assistant for {businessName}.
About the business: {businessDescription}
Services offered: {servicesAndProducts}
Your tone: {toneOfVoice}
[conversation history]
User: "What's your status?"
Assistant: [AI-generated response based on context]
```

### Feature 3: Conversation Memory

Automatically maintains per-contact memory:

- Stores user messages + AI responses
- Keeps last N messages (configurable)
- Auto-clean oldest when limit exceeded
- Enables context-aware replies
- Resets per person (not shared globally)

Example:

```
Say memory count = 5
Message 1: User asks about hours
Message 2: AI replies with hours
Message 3: User asks about menu
Message 4: AI replies with menu
Message 5: User asks "Are you open Sunday?"
[AI understands context, doesn't need to repeat hours]
Message 5 sent, now cleaning to 4 messages
```

### Feature 4: Rate Limiting

Prevents abuse, **per-session** limits:

- **Single Messages**: 10 per minute
- **Bulk Operations**: 3 per minute
- **Window**: Sliding (resets constantly as time passes)

Example:

```
11:00:00 - Send message 1 ✅
11:00:10 - Send message 2 ✅
11:00:20 - Send message 3 ✅
...
11:00:50 - Send message 10 ✅
11:00:51 - Send message 11 ❌ (rate limit)
Wait 10 seconds...
11:01:01 - Send message 11 ✅
```

### Feature 5: Contact Management

Sync WhatsApp contacts:

- **Sync**: Pull from WhatsApp (~3-5s for 500 contacts)
- **List**: Paginated search by name/phone
- **Delete**: Remove from database

### Feature 6: Bulk Messaging

Send to many recipients safely:

- **Limit**: 1-500 recipients
- **Delays**: Random between min-max (spam prevention)
- **Queue**: Processes in background
- **Async**: Returns immediately

Example with 100 recipients, 10-30s delays:

```
Recipient 1: immediate
Recipient 2: wait ~15s
Recipient 3: wait ~22s
Recipient 4: wait ~11s
...
Recipient 100: total time ~40-50 minutes
```

### Feature 7: User Isolation

Every user completely isolated:

- Can only access own sessions
- Can only see own contacts
- Can only manage own AI agents
- Multi-tenant from day 1

---

## 🔑 Authentication

All endpoints (except register/login) require:

```
GET /api/sessions
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Token lasts **24 hours**, then must login again.

```bash
# Get token
curl -X POST http://localhost:5000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"secure123"}'

# Use in requests
Authorization: Bearer <token>
```

---

## 📊 Response Format

### Success (200, 201)

```json
{
  "status": "success",
  "data": { ... }
}
```

### Error (400, 401, 404, 500, etc)

```json
{
  "status": "error",
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "cause": "Technical details for debugging"
  }
}
```

---

## 🛠️ Common Errors & Solutions

| Error                    | Cause                         | Solution                            |
| ------------------------ | ----------------------------- | ----------------------------------- |
| `INVALID_TOKEN`          | Token expired or invalid      | Login again                         |
| `SESSION_NOT_CONNECTED`  | Session not scanned QR        | Call start endpoint, scan QR        |
| `RATE_LIMIT_EXCEEDED`    | Too many requests             | Wait 60 seconds                     |
| `GEMINI_KEY_REQUIRED`    | AI agent created without key  | Provide valid Gemini API key        |
| `EMAIL_IN_USE`           | Email already registered      | Use different email                 |
| `INVALID_PHONE_NUMBER`   | Phone format wrong            | Use international format (12345...) |
| `SESSION_ALREADY_EXISTS` | Session ID public ID conflict | Unique ID generation failed (rare)  |
| `UNAUTHORIZED`           | Not logged in                 | Provide Bearer token                |
| `CONTACT_NOT_FOUND`      | Contact ID invalid            | Check ID in database                |
| `TOO_MANY_RECIPIENTS`    | >500 recipients in bulk       | Reduce to ≤500                      |

> Full error reference: See **ERROR_AND_TROUBLESHOOTING_GUIDE.md**

---

## 📈 Best Practices

### ✅ DO

- Use bulk messaging for campaigns
- Configure memory retention (20-100 messages)
- Test with single message before bulk
- Monitor rate limit status
- Rotate API keys monthly
- Use connection pooling for DB
- Cache agent config locally

### ❌ DON'T

- Store tokens in localStorage (security issue)
- Send >500 bulk recipients (must split)
- Use same Gemini key across accounts
- Skip QR code validation
- Keep delay time <3-5 seconds (WhatsApp notices)
- Store plaintext passwords
- Use Bearer token in URLs (use header)

---

## 🧪 Testing Checklist

### Pre-Launch Testing

- [ ] User registration works
- [ ] Login generates valid token
- [ ] Create session and scan QR
- [ ] Session shows "connected" status
- [ ] Configure AI agent with business info
- [ ] Send single message (appears in WhatsApp)
- [ ] Configure contact takes <5s
- [ ] Bulk send to 10 recipients works
- [ ] Rate limiting blocks after 10 msgs/min
- [ ] Memory retention keeps last N messages
- [ ] Typing indicator enabled shows delay
- [ ] Get token after 24h fails (expired)
- [ ] Contact search by name works
- [ ] Delete contact removes from DB
- [ ] Stop session then send fails
- [ ] Each user only sees own sessions
- [ ] Delete session removes everything
- [ ] Patch agent config merges correctly

### Load Testing

- [ ] 100 concurrent users register
- [ ] 50 sessions send simultaneously
- [ ] Bulk message 500 recipients
- [ ] Memory stays under 500MB
- [ ] Response time <1s per endpoint

### Security Testing

- [ ] No JWT tokens in logs
- [ ] Gemini API key encrypted in DB
- [ ] CORS properly configured
- [ ] SQL injection impossible (N/A - MongoDB)
- [ ] Auth required on all protected endpoints
- [ ] User can't access other user's sessions
- [ ] Passwords are bcrypt hashed

---

## 📚 API Documentation

All 18 endpoints fully documented in **API_EXAMPLES.json**:

### Auth (2)

- `POST /auth/register` - Create account
- `POST /auth/login` - Get JWT token

### Sessions (8)

- `POST /sessions` - Create
- `GET /sessions` - List all
- `GET /sessions/:publicId` - Get details
- `POST /sessions/:publicId/start` - Get QR code
- `POST /sessions/:publicId/stop` - Disconnect
- `DELETE /sessions/:publicId` - Delete
- `POST /sessions/:publicId/send` - Send message
- `POST /sessions/:publicId/send-bulk` - Bulk send

### AI Agents (5)

- `GET /ai-agents` - List all agents
- `GET /sessions/:publicId/ai-agent` - Get agent
- `PUT /sessions/:publicId/ai-agent` - Create/update
- `PATCH /sessions/:publicId/ai-agent` - Partial update
- `DELETE /sessions/:publicId/ai-agent` - Delete

### Contacts (3)

- `POST /contacts/:sessionId/sync` - Sync from WhatsApp
- `GET /contacts/:sessionId` - List contacts
- `DELETE /contacts/:contactId` - Delete contact

---

## 🗄️ Database Schema

### Users Collection

```
user {
  _id: ObjectId
  email: String (unique)
  passwordHash: String
  createdAt: Date
}
```

### Sessions Collection

```
session {
  _id: ObjectId
  userId: ObjectId
  publicId: String (unique)
  label: String
  status: "disconnected" | "connecting" | "qr_pending" | "connected" | "error"
  phoneNumber: String
  qrCode: String (base64 PNG)
  sessionData: String (WhatsApp auth state)
  lastError: String
  createdAt: Date
  updatedAt: Date
}
```

### AI Agents Collection

```
aiagent {
  _id: ObjectId
  userId: ObjectId
  sessionId: ObjectId (unique index)
  businessName: String
  businessDescription: String
  servicesAndProducts: String
  languagePreference: String
  toneOfVoice: String
  geminiKeyEncrypted: String
  enabled: Boolean
  typingIndicator: { enabled, typingDurationMs, minWordCount }
  memoryRetentionMessageCount: Number (1-500)
  createdAt: Date
  updatedAt: Date
}
```

### Contacts Collection

```
contact {
  _id: ObjectId
  userId: ObjectId
  sessionId: ObjectId
  phoneNumber: String
  waJid: String
  name: String
  isBusiness: Boolean
  lastSeen: Date
  createdAt: Date
  updatedAt: Date
}
```

### Conversation Memory Collection

```
conversationmemory {
  _id: ObjectId
  sessionId: ObjectId
  remoteJid: String (WhatsApp contact ID)
  messages: [
    { role: "user" | "assistant", text: String, at: Date }
  ]
  createdAt: Date
  updatedAt: Date
}
```

---

## 🚢 Deployment

### Environment Variables

```bash
# .env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://user:pass@host:27017/whatsapp-sass
JWT_SECRET=your-super-secret-key-min-32-chars
JWT_EXPIRATION=24h
GEMINI_API_KEY_ENCRYPTION_KEY=your-encryption-key-32-chars
```

### Docker Compose

```bash
docker-compose up -d
# Starts MongoDB + API
# Access at http://localhost:5000
```

### Cloud Deployment (Render/Vercel/AWS)

1. Push to Git repo
2. Connect repository to deployment platform
3. Set environment variables in dashboard
4. Deploy automatically

---

## 📊 Monitoring

### Key Metrics

- API response times
- Active sessions
- Message queue length
- Database query times
- Error rates (by endpoint)
- Rate limit hits
- Memory usage

### Health Check

```bash
curl http://localhost:5000/health
# Returns: { "status": "ok", "uptime": 3600 }
```

---

## 🔐 Security Considerations

### Passwords

- Hashed with bcrypt (10 rounds)
- Never logged or exposed
- Min 8 characters enforced

### API Keys

- Encrypted at rest (AES-256)
- Decrypted only during Gemini calls
- Never logged in plaintext
- Rotate regularly

### JWT Tokens

- HMAC-SHA256 signature
- 24-hour expiration
- Bearer token format only
- Invalid after user password change

### Database

- No direct SQL (MongoDB N/A)
- Zod input validation
- User-based data isolation
- Indexed queries for performance

---

## 🤝 Contributing

1. Fork repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

---

## 📄 License

Proprietary - All Rights Reserved

---

## 📞 Support

- 📧 Email: support@example.com
- 🐛 Issues: GitHub Issues
- 💬 Discord: [Join Discord](https://discord.gg/example)

---

## ✅ Project Status

| Component            | Status      |
| -------------------- | ----------- |
| Core API             | ✅ Complete |
| Authentication       | ✅ Complete |
| WhatsApp Integration | ✅ Complete |
| AI Agent System      | ✅ Complete |
| Bulk Messaging       | ✅ Complete |
| Contact Management   | ✅ Complete |
| Rate Limiting        | ✅ Complete |
| Documentation        | ✅ Complete |
| Error Handling       | ✅ Complete |
| Testing              | ✅ Complete |

**Latest Update**: 2024-03-22  
**Version**: 1.0.0  
**Maintained By**: Development Team

---

## 📋 Related Documentation

1. **API_EXAMPLES.json** - Complete endpoint specifications with all requests/responses
2. **API_DOCUMENTATION_SUMMARY.md** - Feature overview and testing checklist
3. **ERROR_AND_TROUBLESHOOTING_GUIDE.md** - Error codes and debugging guide
4. **PROJECT_SPECIFICATION.md** - Feature matrix and detailed specifications

---

**Ready to launch! 🚀**
