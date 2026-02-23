# SECURITY CONFIGURATION GUIDE

## 🔐 Production Environment Variables

**CRITICAL**: Never commit these values to source control. Use secure secret management systems.

### Identity Service

```bash
# Database Connection
export ConnectionStrings__DefaultConnection="Host=YOUR_DB_HOST;Port=5432;Database=vehicle_marketplace;Username=YOUR_DB_USER;Password=YOUR_SECURE_PASSWORD;SSL Mode=Require;Trust Server Certificate=false"

# JWT Configuration (MUST BE 32+ characters)
export JWT_SIGNING_KEY="YOUR_CRYPTOGRAPHICALLY_SECURE_256_BIT_KEY_HERE_MIN_32_CHARS"
export JWT_ISSUER="vehicle-marketplace"
export JWT_AUDIENCE="vehicle-marketplace-api"

# CORS (comma-separated origins)
export Cors__AllowedOrigins__0="https://yourdomain.com"
export Cors__AllowedOrigins__1="https://www.yourdomain.com"

# Environment
export ASPNETCORE_ENVIRONMENT="Production"
export ASPNETCORE_URLS="https://+:443;http://+:80"
```

### Listings Service

```bash
# Database Connection
export ConnectionStrings__DefaultConnection="Host=YOUR_DB_HOST;Port=5432;Database=vehicle_marketplace;Username=YOUR_DB_USER;Password=YOUR_SECURE_PASSWORD;SSL Mode=Require;Trust Server Certificate=false"

# Redis Connection (TLS recommended in production)
export ConnectionStrings__Redis="YOUR_REDIS_HOST:6380,password=YOUR_REDIS_PASSWORD,ssl=true,abortConnect=false"

# JWT Configuration (MUST match Identity service)
export JWT_SIGNING_KEY="YOUR_CRYPTOGRAPHICALLY_SECURE_256_BIT_KEY_HERE_MIN_32_CHARS"
export JWT_ISSUER="vehicle-marketplace"
export JWT_AUDIENCE="vehicle-marketplace-api"

# CORS
export Cors__AllowedOrigins__0="https://yourdomain.com"
export Cors__AllowedOrigins__1="https://www.yourdomain.com"

# Environment
export ASPNETCORE_ENVIRONMENT="Production"
export ASPNETCORE_URLS="https://+:443;http://+:80"
```

### Gateway

```bash
# Backend Service URLs (HTTPS in production)
export ReverseProxy__Clusters__identity-cluster__Destinations__identity-destination__Address="https://identity-api:443"
export ReverseProxy__Clusters__listings-cluster__Destinations__listings-destination__Address="https://listings-api:443"

# CORS
export Cors__AllowedOrigins__0="https://yourdomain.com"

# Environment
export ASPNETCORE_ENVIRONMENT="Production"
export ASPNETCORE_URLS="https://+:443;http://+:80"
```

## 🛡️ Security Features Implemented

### 1. Input Validation
- **Data Annotations**: All DTOs have comprehensive validation
- **Email Validation**: RFC-compliant email format checks
- **Password Requirements**: 8+ chars, uppercase, lowercase, number, special character
- **String Length Limits**: Prevent buffer overflow attacks
- **Range Validation**: Numeric fields have min/max constraints
- **Regex Patterns**: Sanitize text inputs (no SQL injection characters)

### 2. Authentication & Authorization
- **JWT Tokens**: Stateless, signed with HMAC-SHA256
- **Minimum Key Length**: 256-bit (32 characters) enforced
- **Token Expiration**: Configurable with default timeout
- **Clock Skew**: 5-minute tolerance for distributed systems
- **Role-Based Access**: Admin, Seller, Buyer roles with granular permissions
- **Claims-Based**: User ID and roles embedded in token

### 3. Rate Limiting
- **Authentication Endpoints**: 5 requests/minute (brute-force protection)
- **General API Endpoints**: 100 requests/minute per client
- **Public Endpoints**: 200 requests/minute for search/browse
- **Gateway**: 200 requests/minute global limit
- **Queue Management**: Fair queuing with oldest-first processing

### 4. Security Headers
- **X-Content-Type-Options**: nosniff (prevent MIME sniffing)
- **X-Frame-Options**: DENY (prevent clickjacking)
- **X-XSS-Protection**: Enabled (legacy XSS protection)
- **Content-Security-Policy**: Strict CSP to prevent XSS/injection
- **Strict-Transport-Security**: HSTS with 1-year max-age
- **Referrer-Policy**: Limit referrer information leakage
- **Permissions-Policy**: Disable unnecessary browser features
- **Server Header Removal**: Hide implementation details

### 5. Request Size Limits
- **Maximum Body Size**: 10 MB per request
- **Prevents**: Denial of Service (DoS) attacks via large payloads
- **Applies To**: All services and gateway

### 6. CORS Configuration
- **Strict Origin Control**: Whitelist-based allowed origins
- **Credentials Allowed**: Secure cookie/auth header handling
- **Exposed Headers**: Only X-Correlation-ID exposed
- **No Wildcard**: Never use "*" in production

### 7. HTTPS Enforcement
- **Redirect HTTP to HTTPS**: Automatic in all services
- **TLS 1.2+ Required**: Disable older, insecure protocols
- **Certificate Validation**: Trust chain verification

### 8. Database Security
- **Parameterized Queries**: EF Core prevents SQL injection
- **Separate Schemas**: Identity and Listings isolated
- **Connection Pooling**: Efficient resource usage
- **SSL/TLS Connections**: Encrypted database traffic in production
- **Least Privilege**: Database users have minimal permissions

### 9. Password Security
- **BCrypt Hashing**: Industry-standard with configurable work factor
- **No Plain-Text Storage**: Passwords never stored readable
- **Complexity Requirements**: Enforced with regex in DTO validation
- **No Password Logging**: Masked in all log outputs

### 10. Secrets Management
- **No Hardcoded Secrets**: All sensitive values from environment
- **Separate Config Files**: appsettings.Production.json with empty values
- **Environment-Specific**: Development has safe defaults, Production requires explicit config

### 11. Observability Security
- **Correlation IDs**: Request tracing without exposing sensitive data
- **Log Sanitization**: PII and credentials excluded from logs
- **Client IP Logging**: For security auditing
- **Structured Logging**: JSON format for SIEM integration

### 12. Error Handling
- **Generic Error Messages**: No stack traces in production
- **Exception Filtering**: Detailed errors only in Development
- **Graceful Degradation**: Proper HTTP status codes

## 🔍 Security Testing Checklist

### Before Production Deployment

- [ ] **Rotate all secrets**: Generate new JWT keys, DB passwords
- [ ] **Enable HTTPS**: Configure valid SSL/TLS certificates
- [ ] **Update CORS**: Set production domain origins
- [ ] **Scan for vulnerabilities**: Run `dotnet list package --vulnerable`
- [ ] **Container scanning**: Use Trivy or similar tool
- [ ] **Dependency updates**: Ensure all packages patched
- [ ] **Test rate limiting**: Verify brute-force protection
- [ ] **Review logs**: Ensure no sensitive data logged
- [ ] **Database backup**: Configure automated backups
- [ ] **Firewall rules**: Restrict database/Redis access
- [ ] **Network policies**: Implement pod-to-pod security (K8s)
- [ ] **Secrets management**: Use Azure Key Vault, AWS Secrets Manager, etc.

### Ongoing Security Practices

- [ ] **Regular security scans**: Automated in CI/CD pipeline
- [ ] **Dependency updates**: Weekly Dependabot checks
- [ ] **Log monitoring**: Set up alerts for suspicious activity
- [ ] **Penetration testing**: Annual third-party security audit
- [ ] **Incident response plan**: Document breach procedures
- [ ] **Access reviews**: Quarterly audit of permissions
- [ ] **Certificate rotation**: Automate SSL/TLS renewals

## 🚨 Common Vulnerabilities Prevented

1. **SQL Injection**: EF Core parameterized queries + input validation
2. **Cross-Site Scripting (XSS)**: CSP headers + input sanitization
3. **Cross-Site Request Forgery (CSRF)**: SameSite cookies + origin checks
4. **Brute Force Attacks**: Rate limiting on auth endpoints
5. **Clickjacking**: X-Frame-Options: DENY
6. **Man-in-the-Middle**: HTTPS enforcement + HSTS
7. **Information Disclosure**: Generic errors + server header removal
8. **Denial of Service**: Request size limits + rate limiting
9. **Insecure Direct Object References**: Owner checks + role validation
10. **Security Misconfiguration**: Environment-specific configs + defaults

## 📚 Additional Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP API Security Top 10](https://owasp.org/www-project-api-security/)
- [Microsoft Security Best Practices](https://learn.microsoft.com/en-us/aspnet/core/security/)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- [Docker Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html)

## 🔐 Generating Secure JWT Key

```bash
# Linux/macOS
openssl rand -base64 48

# PowerShell
[Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))

# Node.js
node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"
```

Use the generated key in your JWT_SIGNING_KEY environment variable.
