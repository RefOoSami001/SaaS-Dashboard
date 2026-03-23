# Integration Testing Guide - Complete Workflow

## Overview

Complete step-by-step testing guide to verify all features work correctly in an integrated environment.

---

## 📋 Test Environment Setup

### Prerequisites

- Node.js 18+ running
- MongoDB running
- Gemini API key available
- curl or Postman installed
- Real WhatsApp account for testing

### Starting Fresh

```bash
# Clear test data
npm run db:clear

# Start server
npm run dev

# In another terminal, run this guide's commands
```

---

## 🧪 Test Scenarios

### Test 1: User Registration & Authentication

#### 1.1 Register New User

```bash
curl -X POST https://refqoquizbot.onrender.com/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testuser@example.com",
    "password": "TestPassword123"
  }'
```

**Expected Response (201)**

```json
{
  "status": "success",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "email": "testuser@example.com"
    }
  }
}
```

**Save token**: `TOKEN=eyJhbGci...` (for next requests)

#### 1.2 Test Duplicate Email

```bash
curl -X POST https://refqoquizbot.onrender.com/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testuser@example.com",
    "password": "TestPassword123"
  }'
```

**Expected Response (409)**

```json
{
  "status": "error",
  "error": {
    "code": "EMAIL_IN_USE",
    "message": "Email already registered",
    "cause": "Email 'testuser@example.com' is already in use"
  }
}
```

#### 1.3 Test Invalid Password

```bash
curl -X POST https://refqoquizbot.onrender.com/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newuser@example.com",
    "password": "short"
  }'
```

**Expected Response (400)**

```json
{
  "status": "error",
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "cause": "Password must be at least 8 characters"
  }
}
```

#### 1.4 Login with Correct Credentials

```bash
curl -X POST https://refqoquizbot.onrender.com/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testuser@example.com",
    "password": "TestPassword123"
  }'
```

**Expected Response (200)**

```json
{
  "status": "success",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "email": "testuser@example.com"
    }
  }
}
```

#### 1.5 Login with Wrong Password

```bash
curl -X POST https://refqoquizbot.onrender.com/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testuser@example.com",
    "password": "WrongPassword"
  }'
```

**Expected Response (401)**

```json
{
  "status": "error",
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Invalid email or password",
    "cause": "Authentication failed for email testuser@example.com"
  }
}
```

### ✅ Auth Test Result: PASS/FAIL: \_\_\_

---

### Test 2: Session Management

#### 2.1 Create Session

```bash
export TOKEN="<token from 1.1>"

curl -X POST https://refqoquizbot.onrender.com/sessions \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "label": "Test WhatsApp Session"
  }'
```

**Expected Response (201)**

```json
{
  "status": "success",
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "publicId": "sess_abc123def456",
    "label": "Test WhatsApp Session",
    "status": "disconnected",
    "userId": "507f1f77bcf86cd799439011",
    "createdAt": "2024-03-22T10:30:00.000Z"
  }
}
```

**Save publicId**: `SESSION_ID=sess_abc123def456`

#### 2.2 List Sessions

```bash
curl -X GET https://refqoquizbot.onrender.com/sessions \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response (200)**

```json
{
  "status": "success",
  "data": {
    "sessions": [
      {
        "_id": "507f1f77bcf86cd799439012",
        "publicId": "sess_abc123def456",
        "label": "Test WhatsApp Session",
        "status": "disconnected",
        "createdAt": "2024-03-22T10:30:00.000Z"
      }
    ],
    "total": 1
  }
}
```

#### 2.3 Get Session Details

```bash
curl -X GET https://refqoquizbot.onrender.com/sessions/$SESSION_ID \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response (200)**

```json
{
  "status": "success",
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "publicId": "sess_abc123def456",
    "label": "Test WhatsApp Session",
    "status": "disconnected",
    "phoneNumber": null,
    "createdAt": "2024-03-22T10:30:00.000Z"
  }
}
```

#### 2.4 Start Session (Get QR Code)

```bash
curl -X POST https://refqoquizbot.onrender.com/sessions/$SESSION_ID/start \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response (200)**

```json
{
  "status": "success",
  "data": {
    "sessionId": "sess_abc123def456",
    "status": "qr_pending",
    "qrCode": "data:image/png;base64,iVBORw0KGgoAAAANS...",
    "expiresIn": 300
  }
}
```

**Action**:

1. Copy `qrCode` value
2. Paste in browser: `data:image/png;base64,iVBORw0KGgo...`
3. Use mobile WhatsApp to scan
4. Wait for "connected" status

#### 2.5 Poll for Connected Status

```bash
# Repeat every 5 seconds after scanning QR
curl -X GET https://refqoquizbot.onrender.com/sessions/$SESSION_ID \
  -H "Authorization: Bearer $TOKEN"

# After scanning, should show:
# "status": "connected"
# "phoneNumber": "1234567890@c.us"
```

**Expected Response (200) - After Scanning**

```json
{
  "status": "success",
  "data": {
    "publicId": "sess_abc123def456",
    "label": "Test WhatsApp Session",
    "status": "connected",
    "phoneNumber": "1234567890@c.us",
    "createdAt": "2024-03-22T10:30:00.000Z"
  }
}
```

#### 2.6 Stop Session

```bash
curl -X POST https://refqoquizbot.onrender.com/sessions/$SESSION_ID/stop \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response (200)**

```json
{
  "status": "success",
  "data": {
    "sessionId": "sess_abc123def456",
    "status": "disconnected",
    "message": "Session disconnected successfully"
  }
}
```

#### 2.7 Access Without Auth Token (Negative Test)

```bash
curl -X GET https://refqoquizbot.onrender.com/sessions/$SESSION_ID
```

**Expected Response (401)**

```json
{
  "status": "error",
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Authorization required",
    "cause": "Missing or invalid Bearer token"
  }
}
```

### ✅ Session Test Result: PASS/FAIL: \_\_\_

---

### Test 3: AI Agent Configuration

**Prerequisites**: Session must be connected (from Test 2.5)

#### 3.1 Create AI Agent

```bash
export GEMINI_KEY="<your-gemini-api-key>"

curl -X PUT https://refqoquizbot.onrender.com/sessions/$SESSION_ID/ai-agent \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "businessName": "Modern Coffee Shop",
    "businessDescription": "Premium specialty coffee house with comfortable seating for remote workers",
    "servicesAndProducts": "Espresso, Cappuccino, Latte, Cold Brew, Pastries, Sandwiches, Desserts",
    "languagePreference": "Auto",
    "toneOfVoice": "Friendly, professional, helpful, warm",
    "geminiApiKey": "'$GEMINI_KEY'",
    "enabled": true,
    "typingIndicator": {
      "enabled": true,
      "typingDurationMs": 1000,
      "minWordCount": 5
    },
    "memoryRetentionMessageCount": 50
  }'
```

**Expected Response (201)**

```json
{
  "status": "success",
  "data": {
    "_id": "507f1f77bcf86cd799439013",
    "sessionId": "sess_abc123def456",
    "businessName": "Modern Coffee Shop",
    "businessDescription": "Premium specialty coffee house...",
    "servicesAndProducts": "Espresso, Cappuccino, Latte...",
    "languagePreference": "Auto",
    "toneOfVoice": "Friendly, professional, helpful, warm",
    "enabled": true,
    "typingIndicator": {
      "enabled": true,
      "typingDurationMs": 1000,
      "minWordCount": 5
    },
    "memoryRetentionMessageCount": 50,
    "createdAt": "2024-03-22T10:35:00.000Z"
  }
}
```

#### 3.2 Get Agent Config

```bash
curl -X GET https://refqoquizbot.onrender.com/sessions/$SESSION_ID/ai-agent \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response (200)** - Same as 3.1 response

#### 3.3 Update Agent (Patch)

```bash
curl -X PATCH https://refqoquizbot.onrender.com/sessions/$SESSION_ID/ai-agent \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "businessName": "Modern Coffee Shop & Bakery",
    "toneOfVoice": "Warm, enthusiastic, helpful",
    "memoryRetentionMessageCount": 100
  }'
```

**Expected Response (200)**

```json
{
  "status": "success",
  "data": {
    "_id": "507f1f77bcf86cd799439013",
    "businessName": "Modern Coffee Shop & Bakery",
    "toneOfVoice": "Warm, enthusiastic, helpful",
    "memoryRetentionMessageCount": 100,
    "businessDescription": "Premium specialty coffee house...",
    "servicesAndProducts": "Espresso, Cappuccino, Latte...",
    "languagePreference": "Auto",
    "enabled": true
  }
}
```

#### 3.4 Create Without API Key (Negative Test)

```bash
curl -X PUT https://refqoquizbot.onrender.com/sessions/$SESSION_ID/ai-agent \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "businessName": "Test Business",
    "businessDescription": "Test description",
    "languagePreference": "Auto",
    "toneOfVoice": "Professional"
  }'
```

**Expected Response (422)**

```json
{
  "status": "error",
  "error": {
    "code": "GEMINI_KEY_REQUIRED",
    "message": "Gemini API key required for new agent",
    "cause": "Must provide geminiApiKey when creating AI agent"
  }
}
```

#### 3.5 Delete Agent

```bash
curl -X DELETE https://refqoquizbot.onrender.com/sessions/$SESSION_ID/ai-agent \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response (200)**

```json
{
  "status": "success",
  "data": {
    "message": "AI agent deleted successfully",
    "sessionId": "sess_abc123def456"
  }
}
```

#### 3.6 Get After Delete (Negative Test)

```bash
curl -X GET https://refqoquizbot.onrender.com/sessions/$SESSION_ID/ai-agent \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response (404)**

```json
{
  "status": "error",
  "error": {
    "code": "AI_AGENT_NOT_FOUND",
    "message": "AI agent not found for this session",
    "cause": "No agent configured for session sess_abc123def456"
  }
}
```

### ✅ AI Agent Test Result: PASS/FAIL: \_\_\_

---

### Test 4: Message Sending & Memory

**Prerequisites**:

- Session connected (Test 2.5)
- AI Agent configured (Test 3.1)
- Real contact to test with

#### 4.1 Send Manual Message

```bash
export TO_PHONE="1234567890"  # Your test WhatsApp number

curl -X POST https://refqoquizbot.onrender.com/sessions/$SESSION_ID/send \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "to": "'$TO_PHONE'",
    "body": "Hello! This is a test message from the API."
  }'
```

**Expected Response (200)**

```json
{
  "status": "success",
  "data": {
    "messageId": "wamid.XXX",
    "to": "1234567890",
    "body": "Hello! This is a test message from the API.",
    "sentAt": "2024-03-22T10:40:00.000Z"
  }
}
```

**Verify**: Message appears in WhatsApp chat

#### 4.2 Send Message with Emoji

```bash
curl -X POST https://refqoquizbot.onrender.com/sessions/$SESSION_ID/send \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "to": "'$TO_PHONE'",
    "body": "We are open! ☕📍 Come visit us soon! 😊"
  }'
```

**Expected Response (200)** - Emoji preserved in message

#### 4.3 Test Memory Retention

Wait for AI response if agent is enabled and autoReply is active.

```bash
# Send 5 messages to create conversation history
for i in {1..5}; do
  curl -X POST https://refqoquizbot.onrender.com/sessions/$SESSION_ID/send \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"to":"'$TO_PHONE'","body":"Test message '$i'"}'
  sleep 2
done
```

**Verify**:

1. All 5 messages sent successfully
2. Memory stores these messages
3. AI responses use conversation context

#### 4.4 Invalid Phone Number

```bash
curl -X POST https://refqoquizbot.onrender.com/sessions/$SESSION_ID/send \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "to": "invalid",
    "body": "Test message"
  }'
```

**Expected Response (400)**

```json
{
  "status": "error",
  "error": {
    "code": "INVALID_PHONE_NUMBER",
    "message": "Invalid phone number format",
    "cause": "Phone number must be 5-64 digits"
  }
}
```

### ✅ Message Test Result: PASS/FAIL: \_\_\_

---

### Test 5: Bulk Messaging

**Prerequisites**:

- Session connected
- At least 5 test phone numbers

#### 5.1 Bulk Send to Multiple Recipients

```bash
curl -X POST https://refqoquizbot.onrender.com/sessions/$SESSION_ID/send-bulk \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "recipients": ["1234567890", "0987654321", "5555555555"],
    "body": "Special offer: 20% off all pastries today! ☕",
    "delayMs": {
      "minMs": 5000,
      "maxMs": 15000
    }
  }'
```

**Expected Response (200)**

```json
{
  "status": "success",
  "data": {
    "batchId": "batch_xyz789",
    "recipients": 3,
    "delayRange": { "minMs": 5000, "maxMs": 15000 },
    "body": "Special offer: 20% off all pastries today! ☕",
    "status": "queued",
    "createdAt": "2024-03-22T10:45:00.000Z"
  }
}
```

**Verify**:

1. Immediately returns batchId
2. Messages sent in background with delays
3. Check WhatsApp: messages arrive 5-15s apart

#### 5.2 Bulk Send with 500 Recipients

```bash
# Generate 500 phone numbers
RECIPIENTS=$(node -e "
  let nums = [];
  for(let i = 1; i <= 500; i++) {
    nums.push((1000000000 + i).toString());
  }
  console.log(JSON.stringify(nums));
")

curl -X POST https://refqoquizbot.onrender.com/sessions/$SESSION_ID/send-bulk \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "recipients": '$RECIPIENTS',
    "body": "Announcement message",
    "delayMs": {"minMs": 3000, "maxMs": 8000}
  }'
```

**Expected Response (200)** - Batch created

#### 5.3 Too Many Recipients

```bash
# Generate 501 phone numbers
RECIPIENTS=$(node -e "
  let nums = [];
  for(let i = 1; i <= 501; i++) {
    nums.push((1000000000 + i).toString());
  }
  console.log(JSON.stringify(nums));
")

curl -X POST https://refqoquizbot.onrender.com/sessions/$SESSION_ID/send-bulk \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "recipients": '$RECIPIENTS',
    "body": "Test",
    "delayMs": {"minMs": 1000, "maxMs": 5000}
  }'
```

**Expected Response (422)**

```json
{
  "status": "error",
  "error": {
    "code": "TOO_MANY_RECIPIENTS",
    "message": "Too many recipients",
    "cause": "Maximum 500 recipients per bulk send, got 501"
  }
}
```

#### 5.4 Rate Limiting on Bulk

```bash
# Send 2 bulk messages
curl -X POST https://refqoquizbot.onrender.com/sessions/$SESSION_ID/send-bulk \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"recipients":["1234567890"],"body":"Msg1","delayMs":{"minMs":1000,"maxMs":5000}}'

curl -X POST https://refqoquizbot.onrender.com/sessions/$SESSION_ID/send-bulk \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"recipients":["0987654321"],"body":"Msg2","delayMs":{"minMs":1000,"maxMs":5000}}'

curl -X POST https://refqoquizbot.onrender.com/sessions/$SESSION_ID/send-bulk \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"recipients":["5555555555"],"body":"Msg3","delayMs":{"minMs":1000,"maxMs":5000}}'

# 4th should be blocked
curl -X POST https://refqoquizbot.onrender.com/sessions/$SESSION_ID/send-bulk \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"recipients":["1111111111"],"body":"Msg4","delayMs":{"minMs":1000,"maxMs":5000}}'
```

**Expected Response (429)**

```json
{
  "status": "error",
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Rate limit exceeded",
    "cause": "Bulk send limit: 3 per minute per session"
  }
}
```

**Expected Header**: `Retry-After: 60`

### ✅ Bulk Messaging Test Result: PASS/FAIL: \_\_\_

---

### Test 6: Contact Management

**Prerequisites**: Session connected with contacts in WhatsApp

#### 6.1 Sync Contacts

```bash
curl -X POST https://refqoquizbot.onrender.com/contacts/$SESSION_ID/sync \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response (200)**

```json
{
  "status": "success",
  "data": {
    "synced": 42,
    "totalContacts": 42,
    "message": "Contacts synced successfully"
  }
}
```

**Time**: Should complete in 3-5 seconds for typical contacts

#### 6.2 List Contacts

```bash
curl -X GET https://refqoquizbot.onrender.com/contacts/$SESSION_ID \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response (200)**

```json
{
  "status": "success",
  "data": {
    "contacts": [
      {
        "_id": "507f1f77bcf86cd799439014",
        "phoneNumber": "1234567890",
        "name": "John Doe",
        "isBusiness": false,
        "lastSeen": "2024-03-22T09:15:00.000Z",
        "createdAt": "2024-03-22T10:50:00.000Z"
      },
      {
        "_id": "507f1f77bcf86cd799439015",
        "phoneNumber": "0987654321",
        "name": "Business Account",
        "isBusiness": true,
        "lastSeen": "2024-03-22T08:30:00.000Z",
        "createdAt": "2024-03-22T10:50:00.000Z"
      }
    ],
    "total": 2,
    "page": 1,
    "limit": 50
  }
}
```

#### 6.3 Search Contacts

```bash
curl -X GET "https://refqoquizbot.onrender.com/contacts/$SESSION_ID?search=John" \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response (200)**

```json
{
  "status": "success",
  "data": {
    "contacts": [
      {
        "_id": "507f1f77bcf86cd799439014",
        "phoneNumber": "1234567890",
        "name": "John Doe",
        "isBusiness": false
      }
    ],
    "total": 1,
    "page": 1,
    "limit": 50
  }
}
```

#### 6.4 Pagination

```bash
curl -X GET "https://refqoquizbot.onrender.com/contacts/$SESSION_ID?page=1&limit=10" \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response (200)** - Only 10 contacts per page

#### 6.5 Delete Contact

```bash
export CONTACT_ID="507f1f77bcf86cd799439014"

curl -X DELETE https://refqoquizbot.onrender.com/contacts/$CONTACT_ID \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response (200)**

```json
{
  "status": "success",
  "data": {
    "message": "Contact deleted successfully",
    "contactId": "507f1f77bcf86cd799439014"
  }
}
```

#### 6.6 Get Deleted Contact (Negative)

```bash
curl -X GET https://refqoquizbot.onrender.com/contacts/$SESSION_ID?search=John \
  -H "Authorization: Bearer $TOKEN"
```

**Expected**: Contact no longer in list

### ✅ Contact Management Test Result: PASS/FAIL: \_\_\_

---

### Test 7: Rate Limiting

#### 7.1 Single Message Rate Limit

```bash
# Send 11 messages in rapid succession
for i in {1..11}; do
  RESPONSE=$(curl -s -X POST https://refqoquizbot.onrender.com/sessions/$SESSION_ID/send \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"to":"1234567890","body":"Message '$i'"}')

  if echo "$RESPONSE" | grep -q "RATE_LIMIT_EXCEEDED"; then
    echo "Message $i: RATE LIMITED (expected)"
  else
    echo "Message $i: Sent"
  fi
done
```

**Expected**:

- Messages 1-10: Success (200)
- Message 11+: Rate Limited (429)

#### 7.2 Wait & Retry

```bash
# Wait 60 seconds
sleep 60

# Should work again
curl -X POST https://refqoquizbot.onrender.com/sessions/$SESSION_ID/send \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"to":"1234567890","body":"Message after wait"}'
```

**Expected Response (200)** - Success

### ✅ Rate Limiting Test Result: PASS/FAIL: \_\_\_

---

### Test 8: Error Scenarios

#### 8.1 Session Not Found

```bash
curl -X GET https://refqoquizbot.onrender.com/sessions/invalid_id \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response (404)**

```json
{
  "status": "error",
  "error": {
    "code": "SESSION_NOT_FOUND",
    "message": "Session not found",
    "cause": "No session found with ID invalid_id"
  }
}
```

#### 8.2 Send to Disconnected Session

```bash
# Assume session is stopped (from Test 2.6)
curl -X POST https://refqoquizbot.onrender.com/sessions/$SESSION_ID/send \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"to":"1234567890","body":"Test"}'
```

**Expected Response (400)**

```json
{
  "status": "error",
  "error": {
    "code": "SESSION_NOT_CONNECTED",
    "message": "Session not connected",
    "cause": "Session must be in 'connected' state"
  }
}
```

#### 8.3 Invalid Authorization Header

```bash
curl -X GET https://refqoquizbot.onrender.com/sessions \
  -H "Authorization: InvalidToken"
```

**Expected Response (401)**

```json
{
  "status": "error",
  "error": {
    "code": "INVALID_TOKEN",
    "message": "Invalid token",
    "cause": "JWT verification failed"
  }
}
```

#### 8.4 Expired Token

```bash
# Wait 24 hours (or trigger token invalidation)
# Then use old token

curl -X GET https://refqoquizbot.onrender.com/sessions \
  -H "Authorization: Bearer $OLD_TOKEN"
```

**Expected Response (401)**

```json
{
  "status": "error",
  "error": {
    "code": "TOKEN_EXPIRED",
    "message": "Token expired",
    "cause": "JWT token has expired"
  }
}
```

### ✅ Error Scenarios Test Result: PASS/FAIL: \_\_\_

---

### Test 9: Data Isolation (Multi-User)

#### 9.1 Register Second User

```bash
curl -X POST https://refqoquizbot.onrender.com/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user2@example.com",
    "password": "SecurePassword123"
  }'
```

**Save**: `TOKEN2=<token>`

#### 9.2 User1 Cannot See User2's Sessions

```bash
# Login as User2, create a session
curl -X POST https://refqoquizbot.onrender.com/sessions \
  -H "Authorization: Bearer $TOKEN2" \
  -H "Content-Type: application/json" \
  -d '{"label":"User 2 Session"}'
```

**Save**: `SESSION_ID2=<publicId>`

#### 9.3 User1 Tries to Access User2's Session

```bash
# Use USER1's token ($TOKEN) to access USER2's session ($SESSION_ID2)
curl -X GET https://refqoquizbot.onrender.com/sessions/$SESSION_ID2 \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response (404)**

```json
{
  "status": "error",
  "error": {
    "code": "SESSION_NOT_FOUND",
    "message": "Session not found",
    "cause": "No session found with ID..."
  }
}
```

**Note**: Error intentionally doesn't say "unauthorized" (security)

#### 9.4 User1 Can Only See Own Sessions

```bash
curl -X GET https://refqoquizbot.onrender.com/sessions \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response (200)** - Only User1's sessions listed

### ✅ Data Isolation Test Result: PASS/FAIL: \_\_\_

---

## 📊 Test Summary

Create a checklist:

```
Authentication Tests:        [ ] PASS / [ ] FAIL
Session Management:           [ ] PASS / [ ] FAIL
AI Agent Configuration:       [ ] PASS / [ ] FAIL
Message Sending & Memory:     [ ] PASS / [ ] FAIL
Bulk Messaging:               [ ] PASS / [ ] FAIL
Contact Management:           [ ] PASS / [ ] FAIL
Rate Limiting:                [ ] PASS / [ ] FAIL
Error Scenarios:              [ ] PASS / [ ] FAIL
Data Isolation:               [ ] PASS / [ ] FAIL

Overall Status: [ ] ALL PASS / [ ] SOME FAILED
```

---

## 🐛 Debugging Tips

### Check Logs

```bash
# In server terminal, look for errors
npm run dev 2>&1 | grep -i error
```

### Database Inspection

```bash
# MongoDB shell
mongo localhost:27017/whatsapp-sass

# Check collections
show collections

# Find user
db.users.findOne({ email: "testuser@example.com" })

# Find sessions
db.sessions.find({ userId: ObjectId("...") })

# Find agents
db.aiagents.findOne({ sessionId: ObjectId("...") })
```

### Common Issues

| Issue              | Cause                                  | Solution                                  |
| ------------------ | -------------------------------------- | ----------------------------------------- |
| QR code expires    | Taking too long to scan                | Session auto-expires after 5 min, restart |
| AI not replying    | Agent not enabled or key invalid       | Check `enabled: true`, verify Gemini key  |
| Rate limit wrong   | Clock skew                             | Ensure server and client time synced      |
| Contact sync fails | Session not fully connected            | Wait 30s after connection, retry          |
| Memory fills up    | Didn't set memoryRetentionMessageCount | Check agent config, set count < 500       |

---

## ✅ Final Verification

After all tests pass:

- [ ] All 18 endpoints tested
- [ ] All 8+ error codes seen
- [ ] Multi-user isolation verified
- [ ] Rate limiting works correctly
- [ ] Message delivery confirmed in WhatsApp
- [ ] AI agent responds appropriately
- [ ] Bulk messaging with delays works
- [ ] Contact sync completes in <5s
- [ ] No console errors in server logs
- [ ] Database has proper indexes

**Status**: Ready for production deployment! 🚀
