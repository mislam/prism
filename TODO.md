# Lalbag API - Todo List

## ✅ **Completed Items**

- [x] **JWT Security & Typing** ✅ **COMPLETED**
  - Added `JWTPayload` interface for type safety
  - Explicit `alg: "HS256"` header in JWT
  - Added `iat` (issued at) claim
  - Proper JWT verification with typed return

- [x] **Token Rotation Security** ✅ **COMPLETED**
  - Implemented 5-minute cooldown for token rotation
  - Prevents rapid rotation abuse
  - Moved cooldown logic to utility functions

- [x] **Error Response Consistency** ✅ **COMPLETED**
  - Standardized error responses across all auth endpoints
  - Consistent error message format
  - Proper HTTP status codes

- [x] **Environment Variable Management** ✅ **COMPLETED**
  - Created `getEnv(c)` helper for safe environment access
  - Added `isDev(c)` and `isProd(c)` utilities
  - Centralized environment variable handling

- [x] **Code Organization Improvements** ✅ **COMPLETED**
  - Refactored token rotation cooldown logic
  - Better separation of concerns
  - Improved import organization

- [x] **SMS Service Integration** ✅ **COMPLETED**
  - Real HTTP calls to BulkSMSBD API
  - Proper response handling with `response_code === 202` check
  - Error logging and handling for SMS failures
  - Hardcoded base URL, environment variables for API key/sender ID
  - Development mode logging instead of actual SMS

## Authentication System Backlog

### High Priority

- [ ] **Database Cleanup Job** - Add scheduled job for expired tokens and OTPs
  - Remove expired tokens: `DELETE FROM tokens WHERE expires_at < NOW()`
  - Remove expired OTPs: `DELETE FROM otps WHERE expires_at < NOW()`
  - Consider using Cloudflare Cron Triggers

### Medium Priority

- [ ] **Security Monitoring** - Implement monitoring for failed authentication attempts
  - Track failed OTP attempts per IP/phone
  - Add alerts for suspicious patterns
  - Add IP-based rate limiting (Workers KV/DO or Cloudflare Rules)
  - Consider temporary phone lockouts after repeated failures

- [ ] **Session Management** - Add session management endpoints
  - `GET /auth/sessions` - List active sessions
  - `DELETE /auth/sessions/:id` - Revoke specific session
  - `DELETE /auth/sessions` - Logout from all devices

- [ ] **Refresh Token Security** - Add security features for long-lived refresh tokens
  - Activity-based expiry (expire after 30 days of inactivity)
  - Device-based session limits (max 5 devices per user)
  - Suspicious activity detection and auto-revocation
  - User-initiated token revocation from settings

### Low Priority

- [ ] **Enhanced Security** - Add device fingerprinting
  - Track device information more comprehensively
  - Detect suspicious login patterns
  - Add device-based notifications

- [ ] **Audit Logging** - Implement comprehensive audit logging
  - Log all authentication events
  - Add structured logging for security analysis
  - Consider log aggregation service

### Development & Observability

- [ ] **Structured Logging & Tracing**
  - Add `requestId/traceId` per request; include in error responses and logs
  - Log background task outcomes (SMS send, token updates)

- [ ] **Observability & Alerts**
  - Track KPIs (OTP success rate, rotate errors, 4xx/5xx) via Workers Analytics/Log sinks
  - Alerts on SMS failure spikes or unusual auth errors

## Marketplace Features (Future)

### User Management

- [ ] User profile creation endpoint (`POST /users/profile`)
- [ ] User profile update endpoint (`PUT /users/profile`)
- [ ] User profile retrieval endpoint (`GET /users/profile`)
- [ ] User preferences and settings
- [ ] Profile image upload with MinIO

### Product Management

- [ ] Product CRUD operations
- [ ] Category management
- [ ] Product search and filtering

### Order Management

- [ ] Shopping cart functionality
- [ ] Order processing
- [ ] Payment integration

## Development Improvements

### Code Quality

- [ ] Add comprehensive unit tests
- [ ] Add integration tests for auth flow
- [ ] Set up CI/CD pipeline
- [ ] Add API documentation (OpenAPI/Swagger)

### Performance

- [ ] Add caching layer (Redis/KV)
- [ ] Optimize database queries
- [ ] Add request/response compression
- [ ] Monitor and optimize cold start times
- [ ] Add index on `tokens.expires_at` to improve cleanup efficiency

## Notes for Next Sessions

### Recommended Next Steps

1. ~~**Start with SMS Integration**~~ ✅ **COMPLETED** - Authentication flow is now fully functional
2. **Add Database Cleanup** - Important for production deployment (simple Cloudflare Cron job)
3. **Add Basic Request Logging** - Simple middleware for debugging and monitoring
4. **Implement Basic User Management** - Foundation for marketplace features

### Technical Considerations

- Consider using Cloudflare Cron Triggers for scheduled cleanup
- Evaluate need for Redis/KV for caching frequently accessed data
- Plan for horizontal scaling as user base grows
- Consider implementing rate limiting at Cloudflare level

### Security Reminders

- Always use UTC timestamps
- Sanitize all user inputs
- Log security events without exposing sensitive data
- Regular security audits of authentication flow
