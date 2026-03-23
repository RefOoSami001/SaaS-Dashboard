# WhatsApp AI SaaS - Complete Error & Troubleshooting Guide

## Error Code Reference (Alphabetical)

### A

**AGENT_NOT_FOUND** (404)

- When: Agent doesn't exist for session
- Endpoint: GET/PATCH/DELETE `/sessions/:id/ai-agent`
- Cause: Session exists but has no AI agent configured
- Solution: Create agent first with PUT endpoint

**AT_LEAST_ONE_FIELD_REQUIRED** (400)

- When: PATCH request body is empty
- Endpoint: PATCH `/sessions/:id/ai-agent`
- Cause: No fields provided in request
- Solution: Include at least one field to update

### C

**CONFLICT** (409)

- General conflict error in database state
- Usually: Resource duplicate/constraint violation

**CONTACT_NOT_FOUND** (404)

- When: Contact ID doesn't exist
- Endpoint: DELETE `/contacts/:id`
- Cause: Contact deleted or wrong ID
- Solution: Verify contact ID, sync contacts if needed

### E

**EMAIL_IN_USE** (409)

- When: Duplicate email during registration
- Endpoint: POST `/auth/register`
- Cause: Email already exists in database
- Solution: Use different email or login if existing account

**EMAIL_CANNOT_BE_EMPTY** (422)

- When: Email field is null/undefined
- Endpoint: POST `/auth/register`, POST `/auth/login`
- Cause: Missing email in request body
- Solution: Provide valid email address

### F

**FORBIDDEN** (403)

- When: User lacks permission
- Cause: Accessing resource from another user
- Solution: Ensure correct user token and resource IDs

### G

**GEMINI_KEY_REQUIRED** (400)

- When: Creating new agent without API key
- Endpoint: PUT `/sessions/:id/ai-agent` (first time)
- Cause: New agents require Gemini API key
- Solution: Provide valid `geminiApiKey` field

**GEMINI_KEY_INVALID** (400)

- When: API key doesn't work with Google Gemini
- Endpoint: PUT/PATCH `/sessions/:id/ai-agent`
- Cause: Expired, revoked, or malformed API key
- Solution: Generate new key from Gemini console

### I

**INTERNAL_ERROR** (500)

- When: Unexpected server error
- Cause: Various (database connection, external API, etc.)
- Solution: Retry request, contact support if persistent

**INVALID_CREDENTIALS** (401)

- When: Wrong email/password combination
- Endpoint: POST `/auth/login`
- Cause: User doesn't exist or password incorrect
- Solution: Verify credentials, register if no account

**INVALID_EMAIL_FORMAT** (400)

- When: Email doesn't match email regex
- Endpoint: POST `/auth/register`, POST `/auth/login`
- Cause: Invalid email (e.g., "notanemail", "user@", "@.com")
- Solution: Provide valid email like "user@example.com"

**INVALID_GEMINI_KEY** (400)

- When: API key is invalid/unauthorized
- Endpoint: PUT/PATCH `/sessions/:id/ai-agent`
- Cause: Key never works with Gemini API
- Solution: Create new key and test separately

**INVALID_ID** (400)

- When: ID format invalid
- Endpoint: DELETE `/contacts/:id`
- Cause: contactId not 24-character MongoDB ObjectId
- Solution: Verify ID format (hex strings only)

**INVALID_INPUT** (422)

- Generic validation error
- Usually: Empty required fields

**INVALID_PHONE_NUMBER** (400)

- When: Phone number format invalid
- Endpoint: POST `/sessions/:id/send`
- Cause: Phone doesn't match WhatsApp format rules
- Solution: Use format like "+201234567890" or "201234567890"

**INVALID_USER_ID** (400)

- When: userId in token is malformed
- Cause: Corrupted JWT or database issue
- Solution: Re-login to get fresh token

### M

**MEDIA_URL_INACCESSIBLE** (400)

- When: Media URL cannot be reached
- Endpoint: POST `/sessions/:id/send-bulk`
- Cause: URL broken, server down, or invalid
- Solution: Verify URL is accessible and format correct

### N

**NOT_FOUND** (404)

- Generic 404 error
- When: Any resource doesn't exist

### P

**PASSWORD_TOO_SHORT** (400)

- When: Password < 8 characters
- Endpoint: POST `/auth/register`
- Cause: Password doesn't meet minimum length
- Solution: Use password with 8+ characters

**PASSWORD_CANNOT_BE_EMPTY** (422)

- When: Password field is null/undefined
- Endpoint: POST `/auth/register`, POST `/auth/login`
- Cause: Missing password in request body
- Solution: Provide password in request

### R

**RATE_LIMIT_EXCEEDED** (429)

- When: Too many requests in time window
- Endpoints: Message sending, bulk operations
- Cause: Session exceeded rate limits:
  - Single message: 10/minute
  - Bulk operations: 3/minute
- Solution: Wait before sending more, use random delays

### S

**SESSION_ALREADY_CONNECTING** (400)

- When: Trying to start already-connecting session
- Endpoint: POST `/sessions/:id/start`
- Cause: Session status is "connecting" or "qr_pending"
- Solution: Wait for connection or stop and restart

**SESSION_NOT_CONNECTED** (400)

- When: Session not in "connected" state
- Endpoint: POST `/sessions/:id/send`, POST `/sessions/:id/send-bulk`, POST `/contacts/:id/sync`
- Cause: Session status is "disconnected", "error", etc.
- Solution: Start session first and wait for connection

**SESSION_NOT_FOUND** (404)

- When: Session doesn't exist
- Endpoint: Any session-based endpoint
- Cause: Invalid sessionId or user doesn't own session
- Solution: Verify sessionId, create new session if needed

**SYNC_FAILED** (500)

- When: Contact sync fails
- Endpoint: POST `/contacts/:id/sync`
- Cause: WhatsApp connection lost during sync
- Solution: Reconnect session and retry sync

### T

**TOO_MANY_RECIPIENTS** (400)

- When: Bulk recipients array > 500
- Endpoint: POST `/sessions/:id/send-bulk`
- Cause: Array has too many values
- Solution: Split into multiple batches

### U

**UNAUTHORIZED** (401)

- When: Missing or invalid JWT token
- Cause: No token, expired token, or invalid signature
- Solution: Login to get valid token, include in Authorization header

### V

**VALIDATION_ERROR** (400)

- Generic validation error
- Usually: Schema mismatch or invalid input

---

## Status Code Quick Reference

| Code | Name              | Meaning                             | Action                      |
| ---- | ----------------- | ----------------------------------- | --------------------------- |
| 200  | OK                | Success, use response data          | ✅ Done                     |
| 201  | Created           | Resource created successfully       | ✅ Done                     |
| 400  | Bad Request       | Invalid input/validation error      | 🔄 Fix request              |
| 401  | Unauthorized      | Missing/invalid token               | 🔑 Login again              |
| 403  | Forbidden         | No permission                       | ❌ Check permissions        |
| 404  | Not Found         | Resource doesn't exist              | 📍 Verify ID                |
| 409  | Conflict          | Resource conflict (e.g., duplicate) | 🔄 Use different value      |
| 422  | Unprocessable     | Invalid data type/format            | 📋 Check format             |
| 429  | Too Many Requests | Rate limited                        | ⏳ Wait and retry           |
| 500  | Server Error      | Internal error                      | 🔧 Retry or contact support |

---

## Troubleshooting by Scenario

### Scenario: Can't Login

**Symptoms**: 401 INVALID_CREDENTIALS
**Steps**:

1. ✅ Check email spelling
2. ✅ Check caps lock on password
3. ✅ Verify credentials are correct
4. ✅ If forgotten, register new account (different email)

### Scenario: Can't Send Message

**Symptoms**: 400 SESSION_NOT_CONNECTED
**Steps**:

1. ✅ Call GET `/sessions/:id` → check status
2. ✅ If "disconnected", call POST `/sessions/:id/start`
3. ✅ Scan QR code with WhatsApp on phone
4. ✅ Wait for status → "connected"
5. ✅ Retry send message

**Alternate**: 429 RATE_LIMIT_EXCEEDED

- Solution: Wait 60 seconds before sending next message

### Scenario: AI Agent Not Working

**Symptoms**: 404 AGENT_NOT_FOUND
**Steps**:

1. ✅ Call GET `/sessions/:id/ai-agent`
2. ✅ If 404, agent doesn't exist
3. ✅ Call PUT `/sessions/:id/ai-agent` with complete config
4. ✅ Must include `geminiApiKey`
5. ✅ Retry GET to verify creation

**Alternate**: Agent exists but not replying

- Solution: Check `enabled: true`, verify Gemini key valid

### Scenario: Contacts Not Syncing

**Symptoms**: 400 SESSION_NOT_CONNECTED
**Steps**:

1. ✅ Ensure session status is "connected"
2. ✅ If not, start session with QR code
3. ✅ Verify WhatsApp connection active on phone
4. ✅ Retry POST `/contacts/:id/sync`

### Scenario: Bulk Sending Too Slow

**Symptoms**: Taking too long, messages queued
**Steps**:

1. ✅ Check minDelayMs/maxDelayMs values
2. ✅ Formula: Total time ≈ (recipients × avgDelay)
3. ✅ To speed up: Reduce maxDelayMs (minimum 1000ms)
4. ✅ For 500 recipients with 5000ms delay: ~40+ minutes

### Scenario: Token Always Returns 401

**Symptoms**: 401 UNAUTHORIZED on every request
**Steps**:

1. ✅ Verify Authorization header format: `Bearer {TOKEN}`
2. ✅ Not: `Bearer{TOKEN}` (missing space)
3. ✅ Not: `{TOKEN}` (missing "Bearer ")
4. ✅ Token length should be ~150+ characters
5. ✅ If still failing, re-login to get new token

### Scenario: Duplicate Email Error

**Symptoms**: 409 EMAIL_IN_USE
**Steps**:

1. ✅ Email already registered
2. ✅ Login with that email instead
3. ✅ OR use different email to register new account

---

## API Key Management (Gemini)

### Getting Gemini API Key

1. Go to: https://console.cloud.google.com/
2. Create project or select existing
3. Enable Generative Language API
4. Go to Credentials → Create API Key
5. Copy key (save securely!)

### Testing API Key

```bash
curl -X POST "https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=YOUR_KEY"
```

### Common API Key Issues

- **Key expired**: Generate new one
- **Key has no permissions**: Enable API in Google Cloud Console
- **Wrong key format**: Must be long alphanumeric string
- **Rate limited**: Check Google Cloud quotas

---

## Rate Limiting Rules

### Message Sending (Per Session)

- **Limit**: 10 messages/minute
- **Window**: Sliding (per minute)
- **Reset**: Automatic after 60 seconds
- **Error**: 429 RATE_LIMIT_EXCEEDED

**Example**:

- Minute 1: Send messages at 0s, 6s, 12s, 18s... (10 total) ✅
- Message 11 at 61s ✅ (first message dropped from window)

### Bulk Operations (Per Session)

- **Limit**: 3 bulk operations/minute
- **Window**: Sliding (per minute)
- **Per batch**: Can send 1-500 recipients per operation

**Example**:

- Operation 1: 500 recipients ✅
- Operation 2: 500 recipients ✅ (after 1s)
- Operation 3: 500 recipients ✅ (after 2s)
- Operation 4: 🚫 RATE_LIMIT (would be at 3s, limit exceeded)

---

## Database Constraints

### Unique Fields

- User.email: Case-insensitive, unique
- Session.publicId: Unique across all users
- Contact: Unique combination of (sessionId, waJid)
- AiAgent.sessionId: One agent per session (unique)

### Validation Rules

- Email: Must be valid email format
- Password: Min 8 characters, no length limit
- Phone: 5-64 characters
- Text messages: 1-4096 characters
- AI businessName: 1-500 characters
- AI description: 1-8000 characters
- Memory retention: 1-500 messages

---

## Common Patterns

### Pattern: Create Session → Start → Send Message

```
POST /sessions (create)
  ↓ (status: "disconnected")
POST /sessions/:id/start (get QR)
  ↓ (status: "qr_pending", scan QR)
Wait for connection
  ↓ (status: "connected")
POST /sessions/:id/send (send message)
  ✅ Success
```

### Pattern: Agent Setup → Enable AI Replies

```
PUT /sessions/:id/ai-agent (create agent)
  ✓ Set businessName, description, toneOfVoice
  ✓ Include geminiApiKey
  ↓
GET /sessions/:id/ai-agent (verify)
  ✓ hasGeminiKey: true
  ✓ enabled: true
  ↓
System now sends AI replies automatically
```

### Pattern: Bulk Send with Delays

```
POST /sessions/:id/send-bulk
  ✓ 500 recipients
  ✓ minDelayMs: 10000 (10 seconds)
  ✓ maxDelayMs: 30000 (30 seconds)
  ↓
Messages queue with random delays
  ✓ Message 1 at 0s
  ✓ Message 2 at 10-30s random
  ✓ Message 3 at 10-30s random (after prev)
  ✓ ...
  ✓ Message 500 at ~50+ minutes
```

---

## Version & Compatibility

- **API Version**: 1.0.0
- **Base URL**: https://api.example.com/api
- **JWT Lifetime**: 24 hours
- **Gemini Model**: gemini-2-flash-preview (static)
- **Node.js**: 18+
- **MongoDB**: 4.4+

---

## Support & Contact

For issues:

1. Check this troubleshooting guide
2. Review API_EXAMPLES.json for endpoint specs
3. Verify request format matches examples
4. Check error code and follow solution
5. Contact: support@example.com
