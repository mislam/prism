# Lalbag API - Todo List

## Authentication System Backlog

### High Priority

- [ ] **Database Cleanup Job** - Add scheduled job for expired tokens and OTPs
  - Remove expired tokens: `DELETE FROM tokens WHERE expires_at < NOW()`
  - Remove expired OTPs: `DELETE FROM otps WHERE expires_at < NOW()`
  - Consider using Cloudflare Cron Triggers

- [x] **Input Validation & Error Handling** ✅ **COMPLETED** - Comprehensive input validation and error handling
  - Added minimum age validation (13 years) for signup birth year
  - Fixed malformed JSON requests returning 500 instead of 400 Bad Request
  - Added proper JSON parsing error handling middleware
  - Created centralized validation utilities with input sanitization
  - Merged validation utilities into single file for better organization
  - Added comprehensive validation patterns for all auth inputs (phone, OTP, name, gender, birth year, device info, email, refresh tokens)
  - Implemented input transformation and sanitization

### Medium Priority

- [ ] **Security Monitoring** - Implement monitoring for failed authentication attempts
  - Track failed OTP attempts per IP/phone
  - Add alerts for suspicious patterns
  - Add IP-based rate limiting (Workers KV/DO or Cloudflare Rules)
  - Consider temporary phone lockouts after repeated failures

- [ ] **Refresh Token Management** - Add token management endpoints
  - `GET /auth/tokens` - List active refresh tokens
  - `DELETE /auth/tokens/:id` - Revoke specific refresh token
  - `DELETE /auth/tokens` - Logout from all devices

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
  - Track KPIs (OTP success rate, refresh errors, 4xx/5xx) via Workers Analytics/Log sinks
  - Alerts on SMS failure spikes or unusual auth errors

## Marketplace Features (Future)

### User Management

- [ ] User profile creation endpoint (`POST /users/profile`)
- [ ] User profile update endpoint (`PUT /users/profile`)
- [ ] User profile retrieval endpoint (`GET /users/profile`)
- [ ] User preferences and settings
- [ ] Profile image upload with MinIO
- [ ] Email validation and management features
  - Email verification flow with confirmation emails
  - Email update endpoint with validation
  - Email change confirmation process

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

- [ ] **Test Suite Implementation** - Add comprehensive testing for authentication system
  - Unit tests for auth handlers and utilities using Vitest (Hono's recommended testing framework)
  - Integration tests for complete auth flows (send OTP, sign up, login, token refresh, logout)
  - Test SMS service mocking and error scenarios
  - Set up CI/CD pipeline with automated testing
- [ ] Add API documentation (OpenAPI/Swagger)

### Performance

- [ ] Add caching layer (Redis/KV)
- [ ] Optimize database queries
- [ ] Add request/response compression
- [ ] Monitor and optimize cold start times
- [x] **Database Indexing** ✅ **COMPLETED** - Added performance indexes for better query performance
  - Added composite index on `otps.phone + created_at` for rate limiting queries
  - Added index on `otps.expires_at` for cleanup job efficiency
  - Added index on `tokens.expires_at` for cleanup job efficiency
  - Added index on `tokens.revoked_at` for revoked token queries
  - Removed redundant `created_at` field from `auth` table

## Notes for Next Sessions

### Recommended Next Steps

1. **Add Database Cleanup** - Important for production deployment (simple Cloudflare Cron job)
2. **Add Basic Request Logging** - Simple middleware for debugging and monitoring
3. **Implement Test Suite** - Essential for maintaining code quality and preventing regressions
4. **Implement Basic User Management** - Foundation for marketplace features

### Technical Considerations

- Consider using Cloudflare Cron Triggers for scheduled cleanup
- Evaluate need for Redis/KV for caching frequently accessed data
- Plan for horizontal scaling as user base grows

### Security Reminders

- Always use UTC timestamps
- Sanitize all user inputs
- Log security events without exposing sensitive data
- Regular security audits of authentication flow

### Recent Improvements (Last Commit)

- **Centralized Validation**: Consolidated all validation logic into `validation.ts` with comprehensive schemas
- **Enhanced Error Handling**: Added proper JSON parsing error handling and structured error responses
- **Performance Optimization**: Added database indexes for better query performance
- **Code Organization**: Merged validation utilities and improved code structure
- **Input Sanitization**: Added input transformation and sanitization for all user inputs
