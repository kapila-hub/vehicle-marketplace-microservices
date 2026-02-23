# 🎯 CONFIGURATION GUIDE

This guide explains how the Vehicle Marketplace Microservices project handles configuration and secrets across different environments.

---

## 📁 Configuration Files Overview

### Core Configuration Files

1. **appsettings.json** (Base Configuration)
   - Location: `src/{ServiceName}/appsettings.json`
   - Purpose: Base configuration for all environments
   - **CRITICAL:** Contains NO secrets (all values empty or placeholders)
   - Committed to Git: ✅ Yes

2. **appsettings.Development.json** (Local Development)
   - Location: `src/{ServiceName}/appsettings.Development.json`
   - Purpose: Development-specific overrides
   - Contains: Local connection strings (localhost, postgres/postgres)
   - Committed to Git: ✅ Yes (dev secrets only, not real secrets)

3. **appsettings.Production.json** (Production)
   - Location: `src/{ServiceName}/appsettings.Production.json`
   - Purpose: Production-specific settings (NOT secrets)
   - Contains: Logging levels, feature flags, non-sensitive settings
   - Committed to Git: ✅ Yes

4. **User Secrets** (Developer-Specific)
   - Location: `~/.microsoft/usersecrets/{user_secrets_id}/secrets.json`
   - Purpose: Personal developer secrets (not shared)
   - Contains: Personal API keys, local database passwords
   - Committed to Git: ❌ Never (stored outside project)

5. **.env** (Local Docker Development)
   - Location: Project root (same directory as docker-compose.yml)
   - Purpose: Environment variables for Docker Compose
   - Contains: Secrets for local Docker containers
   - Committed to Git: ❌ Never (in .gitignore)

---

## 🔐 Secret Management by Environment

### Local Development (3 Options)

#### Option A: User Secrets (Recommended for .NET)
```bash
# Initialize user secrets for Identity.Api
cd src/Identity.Api
dotnet user-secrets init

# Set secrets
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5432;Database=vehicle_marketplace;Username=postgres;Password=mydevpassword"
dotnet user-secrets set "JWT_SIGNING_KEY" "my-local-dev-key-at-least-32-characters-long"

# List all secrets
dotnet user-secrets list

# Clear all secrets
dotnet user-secrets clear
```

**Pros:**
- ✅ Encrypted storage on your machine
- ✅ Never committed to Git
- ✅ Per-project isolation
- ✅ Easy to use

**Cons:**
- ⚠️ Only works with .NET projects
- ⚠️ Doesn't work with Docker Compose

---

#### Option B: .env File (Recommended for Docker)
```bash
# Copy template
cp .env.example .env

# Edit .env (automatically loaded by docker-compose)
nano .env
```

**.env file content:**
```env
# Database
POSTGRES_PASSWORD=devpassword123
POSTGRES_USER=postgres
POSTGRES_DB=vehicle_marketplace

# JWT
JWT_SIGNING_KEY=dev-key-at-least-32-characters-long-for-local-development-only

# Redis
REDIS_PASSWORD=
```

**Pros:**
- ✅ Works with Docker Compose
- ✅ All services use same file
- ✅ Never committed to Git (.gitignore)

**Cons:**
- ⚠️ Plain text (but only on your local machine)
- ⚠️ Must be careful not to commit

---

#### Option C: appsettings.Development.json (Simplest)
The appsettings.Development.json file already contains sensible defaults for local development:
- Database: `postgres:postgres@localhost:5432`
- JWT: Development-only 32-char key

**Pros:**
- ✅ No setup required
- ✅ Works out of the box

**Cons:**
- ⚠️ Shared across all developers (same password)
- ⚠️ Less secure (but acceptable for local dev)

---

### Staging / UAT

**Architecture:**
```
Application → Secret Manager (AWS/Azure/Vault) → Database/Services
```

**Configuration:**
1. Secrets stored in AWS Secrets Manager or Azure Key Vault
2. Application reads secrets at startup or runtime
3. IAM Roles or Managed Identity for authentication (no credentials)

**Example (Azure Key Vault):**
```json
// appsettings.Staging.json
{
  "Azure": {
    "KeyVaultUrl": "https://vehicle-marketplace-staging-kv.vault.azure.net/"
  },
  "Logging": {
    "LogLevel": {
      "Default": "Information"
    }
  }
}
```

The application automatically loads secrets from Key Vault at startup using Managed Identity.

---

### Production

**Architecture:**
```
Application → Secret Manager (AWS/Azure/Vault) → Secrets
             (Managed Identity / IAM Role)
                      ↓
             No credentials needed!
```

**Best Practices:**
1. ✅ Use AWS Secrets Manager, Azure Key Vault, or HashiCorp Vault
2. ✅ Authenticate with Managed Identity / IAM Roles (NOT access keys)
3. ✅ Enable secret rotation (90 days for passwords, 180 days for signing keys)
4. ✅ Enable audit logging (who accessed which secret and when)
5. ✅ Different secrets for each environment (dev/staging/prod)
6. ✅ Regularly review and rotate secrets

**See:** [SECRETS_MANAGEMENT.md](SECRETS_MANAGEMENT.md) for detailed production setup

---

## 🏗️ Configuration Architecture

### Configuration Loading Order (ASP.NET Core)

ASP.NET Core loads configuration in this order (later sources override earlier ones):

1. **appsettings.json** (base)
2. **appsettings.{Environment}.json** (environment-specific)
3. **User Secrets** (if Development environment)
4. **Environment Variables**
5. **Command Line Arguments**
6. **Secret Manager** (AWS/Azure/Vault) - added via custom configuration provider

**Example:**
```
appsettings.json:         JWT_SIGNING_KEY = ""
appsettings.Development:  JWT_SIGNING_KEY = "dev-key-..."
User Secrets:             JWT_SIGNING_KEY = "my-personal-dev-key"
Environment Variable:     JWT_SIGNING_KEY = "production-key-from-secret-manager"
                          
Final Value = "production-key-from-secret-manager"
```

---

## 🔧 Implementation Details

### Current Configuration in Program.cs

```csharp
// src/Identity.Api/Program.cs
var builder = WebApplication.CreateBuilder(args);

// Configuration is automatically loaded from:
// 1. appsettings.json
// 2. appsettings.{Environment}.json
// 3. User Secrets (if Development)
// 4. Environment variables

// Access configuration
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
var jwtKey = builder.Configuration["JWT_SIGNING_KEY"];
```

### Adding Secret Manager Integration

**AWS Secrets Manager:**
```csharp
// Add at the top of Program.cs (before WebApplication.CreateBuilder)
if (!builder.Environment.IsDevelopment())
{
    var awsRegion = builder.Configuration["AWS:Region"] ?? "us-east-1";
    
    await builder.Configuration.AddAwsSecretsManagerAsync(
        "vehicle-marketplace/database", 
        awsRegion);
    
    await builder.Configuration.AddAwsSecretsManagerAsync(
        "vehicle-marketplace/jwt", 
        awsRegion);
}
```

**Azure Key Vault:**
```csharp
// Add at the top of Program.cs
if (!builder.Environment.IsDevelopment())
{
    var keyVaultUrl = builder.Configuration["Azure:KeyVaultUrl"] 
        ?? throw new InvalidOperationException("Azure:KeyVaultUrl not configured");
    
    builder.Configuration.AddAzureKeyVaultConfiguration(keyVaultUrl);
}
```

**HashiCorp Vault:**
```csharp
// Add at the top of Program.cs
if (!builder.Environment.IsDevelopment())
{
    var vaultAddress = builder.Configuration["Vault:Address"];
    var roleId = builder.Configuration["Vault:RoleId"];
    
    builder.Services.AddHashiCorpVaultWithAppRole(builder.Configuration);
}
```

---

## 📝 Configuration Schema

### Required Configuration Keys

#### Identity.Api & Listings.Api

| Key | Type | Required | Description | Example |
|-----|------|----------|-------------|---------|
| `ConnectionStrings:DefaultConnection` | string | ✅ Yes | PostgreSQL connection string | `Host=localhost;Port=5432;Database=vehicle_marketplace;Username=postgres;Password=xxx` |
| `JWT_SIGNING_KEY` | string | ✅ Yes | JWT signing key (min 32 chars) | `your-256-bit-secret-key-here` |
| `JWT_ISSUER` | string | ✅ Yes | JWT issuer claim | `vehicle-marketplace` |
| `JWT_AUDIENCE` | string | ✅ Yes | JWT audience claim | `vehicle-marketplace-api` |
| `ConnectionStrings:Redis` | string | ⚠️ Listings only | Redis connection string | `localhost:6379` |

#### Gateway

| Key | Type | Required | Description | Example |
|-----|------|----------|-------------|---------|
| `DownstreamServices:IdentityApi` | string | ✅ Yes | Identity API base URL | `http://identity-api:8080` |
| `DownstreamServices:ListingsApi` | string | ✅ Yes | Listings API base URL | `http://listings-api:8081` |

### Optional Configuration Keys

| Key | Type | Description | Default |
|-----|------|-------------|---------|
| `AWS:Region` | string | AWS Region for Secrets Manager | `us-east-1` |
| `Azure:KeyVaultUrl` | string | Azure Key Vault URL | None |
| `Vault:Address` | string | HashiCorp Vault address | None |
| `Vault:RoleId` | string | Vault AppRole Role ID | None |
| `Vault:SecretId` | string | Vault AppRole Secret ID | None |

---

## 🚀 Quick Start Guides

### For New Developers (Local Setup)

#### Step 1: Clone Repository
```bash
git clone https://github.com/your-org/vehicle-marketplace-microservices.git
cd vehicle-marketplace-microservices
```

#### Step 2: Choose Your Approach

**Option A: Docker Compose (Easiest)**
```bash
# Copy .env template
cp .env.example .env

# Edit .env (optional - defaults work fine)
# nano .env

# Start all services
docker-compose up -d

# Check logs
docker-compose logs -f
```

**Option B: Run Locally (More Control)**
```bash
# Set up user secrets for Identity.Api
cd src/Identity.Api
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5432;Database=vehicle_marketplace;Username=postgres;Password=postgres"
dotnet user-secrets set "JWT_SIGNING_KEY" "dev-key-at-least-32-characters-long-for-local-development"

# Set up user secrets for Listings.Api
cd ../Listings.Api
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5432;Database=vehicle_marketplace;Username=postgres;Password=postgres"
dotnet user-secrets set "ConnectionStrings:Redis" "localhost:6379"
dotnet user-secrets set "JWT_SIGNING_KEY" "dev-key-at-least-32-characters-long-for-local-development"

# Start database (via Docker)
docker-compose up -d postgres redis

# Run Identity API
cd ../Identity.Api
dotnet run

# In another terminal, run Listings API
cd ../Listings.Api
dotnet run

# In another terminal, run Gateway
cd ../Gateway
dotnet run
```

#### Step 3: Verify
```bash
# Check health endpoints
curl http://localhost:8080/health
curl http://localhost:8081/health
curl http://localhost:5000/health

# Open Swagger UI
open http://localhost:8080/swagger
open http://localhost:8081/swagger
```

---

### For DevOps (Production Setup)

#### Step 1: Choose Secret Manager
- **AWS:** Use AWS Secrets Manager
- **Azure:** Use Azure Key Vault
- **Multi-cloud/On-prem:** Use HashiCorp Vault

#### Step 2: Create Secrets
Follow the guide in [SECRETS_MANAGEMENT.md](SECRETS_MANAGEMENT.md)

#### Step 3: Configure Application
Set environment variables to point to secret manager:

**AWS:**
```bash
export AWS_REGION=us-east-1
export ASPNETCORE_ENVIRONMENT=Production
# IAM Role attached to ECS Task / EC2 Instance
```

**Azure:**
```bash
export Azure__KeyVaultUrl=https://vehicle-marketplace-kv.vault.azure.net/
export ASPNETCORE_ENVIRONMENT=Production
# Managed Identity enabled on App Service / AKS
```

**Vault:**
```bash
export Vault__Address=https://vault.example.com:8200
export Vault__RoleId=xxx
export Vault__SecretId=xxx
export ASPNETCORE_ENVIRONMENT=Production
```

#### Step 4: Deploy
Follow [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md)

---

## 🔍 Troubleshooting

### "Connection string not configured" Error

**Cause:** Configuration not loaded properly

**Solution:**
1. Check environment: `echo $ASPNETCORE_ENVIRONMENT`
2. Verify appsettings.{Environment}.json exists
3. Check user secrets: `dotnet user-secrets list`
4. Check environment variables: `printenv | grep ConnectionStrings`

### "Secret not found in Key Vault/Secrets Manager"

**Cause:** Secret doesn't exist or application doesn't have permission

**Solution:**
1. Verify secret exists in secret manager
2. Check secret name matches exactly (case-sensitive)
3. Verify IAM Role / Managed Identity has permission:
   - AWS: `secretsmanager:GetSecretValue`
   - Azure: Key Vault Secret User role
4. Check application logs for detailed error message

### "Managed Identity authentication failed"

**Cause:** Managed Identity not configured or not available

**Solution:**
1. **Azure App Service:** Enable Managed Identity in Azure Portal
2. **AWS ECS:** Attach IAM Role to Task Definition
3. **Local Development:** Use `az login` (Azure) or `aws configure` (AWS)
4. Verify environment variables:
   - AWS: Check `AWS_CONTAINER_CREDENTIALS_RELATIVE_URI`
   - Azure: Check `MSI_ENDPOINT` or `IDENTITY_ENDPOINT`

---

## 📚 Related Documentation

- [SECRETS_MANAGEMENT.md](SECRETS_MANAGEMENT.md) - Comprehensive secrets management guide
- [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md) - Production deployment checklist
- [SECURITY.md](SECURITY.md) - Security best practices
- [PRODUCTION_READY.md](PRODUCTION_READY.md) - Production readiness guide

---

## 🎓 Best Practices Summary

### ✅ DO:
- Store secrets in secret managers (AWS/Azure/Vault)
- Use Managed Identity / IAM Roles for authentication
- Use different secrets for each environment
- Rotate secrets regularly (90-180 days)
- Enable audit logging for secret access
- Validate configuration at startup (fail-fast)
- Use User Secrets for local development

### ❌ DON'T:
- Hardcode secrets in source code
- Commit secrets to Git (even in private repos)
- Share secrets via email/Slack/Teams
- Use the same secrets across environments
- Store secrets in plain text files
- Log secrets (mask sensitive values)
- Use weak passwords or short signing keys

---

## 💡 Pro Tips

1. **Fail Fast:** Validate all required configuration at startup. Throw exceptions if critical settings are missing.

2. **Configuration Validation:**
```csharp
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException("Database connection string not configured");

var jwtKey = builder.Configuration["JWT_SIGNING_KEY"]
    ?? throw new InvalidOperationException("JWT signing key not configured");

if (jwtKey.Length < 32)
    throw new InvalidOperationException("JWT signing key must be at least 32 characters");
```

3. **Environment Detection:**
```csharp
if (builder.Environment.IsDevelopment())
{
    // Use local secrets
}
else if (builder.Environment.IsStaging())
{
    // Use staging secret manager
}
else if (builder.Environment.IsProduction())
{
    // Use production secret manager with stricter validation
}
```

4. **Logging Security:**
```csharp
// ❌ DON'T: Log sensitive values
logger.LogInformation("Connection string: {ConnectionString}", connectionString);

// ✅ DO: Log without sensitive values
logger.LogInformation("Database: {Database}, Host: {Host}", 
    npgsqlConnectionStringBuilder.Database, 
    npgsqlConnectionStringBuilder.Host);
```

---

**Status:** ✅ Configuration Complete  
**Last Updated:** February 22, 2025
