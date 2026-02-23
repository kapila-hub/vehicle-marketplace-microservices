# 🔐 SECRETS MANAGEMENT BEST PRACTICES

## Overview

This document provides comprehensive guidance on implementing secure secrets management for the Vehicle Marketplace Microservices using industry-standard secret management solutions.

---

## 🚨 **NEVER** Store Secrets In:
- ❌ Source code (hardcoded strings)
- ❌ Configuration files committed to Git
- ❌ Environment variables in Dockerfiles
- ❌ docker-compose.yml (except for development with .env file)
- ❌ Kubernetes ConfigMaps (use Secrets instead)
- ❌ Build artifacts or logs

## ✅ **ALWAYS** Store Secrets In:
- ✅ AWS Secrets Manager
- ✅ Azure Key Vault
- ✅ HashiCorp Vault
- ✅ Google Cloud Secret Manager
- ✅ Kubernetes Secrets (encrypted at rest)
- ✅ Environment variables (injected at runtime from secret managers)

---

## 🏗️ Supported Secret Managers

This project includes native integration for:

1. **AWS Secrets Manager** - Best for AWS deployments (ECS, EKS, Lambda)
2. **Azure Key Vault** - Best for Azure deployments (App Service, AKS, Container Apps)
3. **HashiCorp Vault** - Platform-agnostic, self-hosted or cloud

---

## 📦 Required NuGet Packages

### AWS Secrets Manager
```xml
<PackageReference Include="AWSSDK.SecretsManager" Version="3.7.*" />
<PackageReference Include="AWSSDK.Extensions.NETCore.Setup" Version="3.7.*" />
```

### Azure Key Vault
```xml
<PackageReference Include="Azure.Security.KeyVault.Secrets" Version="4.5.*" />
<PackageReference Include="Azure.Identity" Version="1.10.*" />
<PackageReference Include="Azure.Extensions.AspNetCore.Configuration.Secrets" Version="1.3.*" />
```

### HashiCorp Vault
```xml
<PackageReference Include="VaultSharp" Version="1.13.*" />
```

### Install Commands
```bash
# Identity.Api
cd src/Identity.Api
dotnet add package AWSSDK.SecretsManager
dotnet add package Azure.Security.KeyVault.Secrets
dotnet add package Azure.Identity
dotnet add package Azure.Extensions.AspNetCore.Configuration.Secrets
dotnet add package VaultSharp

# Listings.Api
cd src/Listings.Api
dotnet add package AWSSDK.SecretsManager
dotnet add package Azure.Security.KeyVault.Secrets
dotnet add package Azure.Identity
dotnet add package Azure.Extensions.AspNetCore.Configuration.Secrets
dotnet add package VaultSharp

# Gateway (if needed)
cd src/Gateway
dotnet add package Azure.Security.KeyVault.Secrets
dotnet add package Azure.Identity
```

---

## 1️⃣ **AWS Secrets Manager** (Recommended for AWS)

### Setup in AWS Console

#### Step 1: Create Secrets

```bash
# Database Credentials
aws secretsmanager create-secret \
    --name vehicle-marketplace/database \
    --description "PostgreSQL database credentials" \
    --secret-string '{
        "Host": "your-rds-endpoint.rds.amazonaws.com",
        "Port": 5432,
        "Database": "vehicle_marketplace",
        "Username": "dbadmin",
        "Password": "STRONG_RANDOM_PASSWORD_HERE",
        "SslMode": true
    }'

# JWT Secrets
aws secretsmanager create-secret \
    --name vehicle-marketplace/jwt \
    --description "JWT authentication secrets" \
    --secret-string '{
        "SigningKey": "YOUR_CRYPTOGRAPHICALLY_SECURE_256_BIT_KEY_AT_LEAST_32_CHARS",
        "Issuer": "vehicle-marketplace",
        "Audience": "vehicle-marketplace-api",
        "ExpirationMinutes": 60
    }'

# Redis Connection
aws secretsmanager create-secret \
    --name vehicle-marketplace/redis \
    --description "Redis cache credentials" \
    --secret-string '{
        "Host": "your-elasticache-endpoint.cache.amazonaws.com",
        "Port": 6379,
        "Password": "REDIS_AUTH_TOKEN",
        "UseSsl": true
    }'
```

#### Step 2: Set IAM Permissions

Create an IAM policy for ECS Task Role or EC2 Instance Profile:

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "secretsmanager:GetSecretValue",
                "secretsmanager:DescribeSecret"
            ],
            "Resource": [
                "arn:aws:secretsmanager:us-east-1:ACCOUNT_ID:secret:vehicle-marketplace/*"
            ]
        }
    ]
}
```

#### Step 3: Update Program.cs

```csharp
using Identity.Api.Configuration;

var builder = WebApplication.CreateBuilder(args);

// Option A: Load all secrets at startup (recommended)
if (!builder.Environment.IsDevelopment())
{
    var awsRegion = builder.Configuration["AWS:Region"] ?? "us-east-1";
    
    // Load database secrets
    await builder.Configuration.AddAwsSecretsManagerAsync(
        "vehicle-marketplace/database", 
        awsRegion);
    
    // Load JWT secrets
    await builder.Configuration.AddAwsSecretsManagerAsync(
        "vehicle-marketplace/jwt", 
        awsRegion);
}

// Option B: Use provider for runtime secret retrieval
builder.Services.AddAwsSecretsManager(builder.Configuration);

// Now use Configuration normally
var connectionStringJson = builder.Configuration["database"];
var dbSecrets = JsonSerializer.Deserialize<DatabaseSecrets>(connectionStringJson);
builder.Services.AddDbContext<IdentityDbContext>(options =>
    options.UseNpgsql(dbSecrets.ToConnectionString()));

var jwtSecretsJson = builder.Configuration["jwt"];
var jwtSecrets = JsonSerializer.Deserialize<JwtSecrets>(jwtSecretsJson);
// Use jwtSecrets.SigningKey, etc.
```

### Environment Variables (Minimal)
```bash
export AWS_REGION=us-east-1
# AWS credentials automatically picked up from:
# 1. ECS Task Role (recommended for ECS)
# 2. EC2 Instance Profile (recommended for EC2)
# 3. ~/.aws/credentials (for local development)
```

---

## 2️⃣ **Azure Key Vault** (Recommended for Azure)

### Setup in Azure Portal

#### Step 1: Create Key Vault

```bash
# Create Resource Group
az group create --name vehicle-marketplace-rg --location eastus

# Create Key Vault
az keyvault create \
    --name vehicle-marketplace-kv \
    --resource-group vehicle-marketplace-rg \
    --location eastus \
    --enable-rbac-authorization false

# Or use Azure Portal: https://portal.azure.com
```

#### Step 2: Add Secrets

**Important:** Azure Key Vault secret names can only contain alphanumeric characters and hyphens. Use `--` to represent `:` in configuration keys.

```bash
# Database connection string
az keyvault secret set \
    --vault-name vehicle-marketplace-kv \
    --name ConnectionStrings--DefaultConnection \
    --value "Host=your-postgres.postgres.database.azure.com;Port=5432;Database=vehicle_marketplace;Username=dbadmin;Password=STRONG_PASSWORD;SSL Mode=Require"

# JWT Signing Key
az keyvault secret set \
    --vault-name vehicle-marketplace-kv \
    --name JWT--SigningKey \
    --value "YOUR_CRYPTOGRAPHICALLY_SECURE_256_BIT_KEY_AT_LEAST_32_CHARS"

# JWT Issuer
az keyvault secret set \
    --vault-name vehicle-marketplace-kv \
    --name JWT--Issuer \
    --value "vehicle-marketplace"

# JWT Audience
az keyvault secret set \
    --vault-name vehicle-marketplace-kv \
    --name JWT--Audience \
    --value "vehicle-marketplace-api"

# Redis connection string
az keyvault secret set \
    --vault-name vehicle-marketplace-kv \
    --name ConnectionStrings--Redis \
    --value "your-redis.redis.cache.windows.net:6380,password=REDIS_KEY,ssl=true,abortConnect=false"
```

#### Step 3: Configure Managed Identity

```bash
# For App Service / Container Apps
az webapp identity assign \
    --name vehicle-marketplace-identity-api \
    --resource-group vehicle-marketplace-rg

# Get the Principal ID from output, then grant access
az keyvault set-policy \
    --name vehicle-marketplace-kv \
    --object-id <PRINCIPAL_ID> \
    --secret-permissions get list

# For AKS, use Workload Identity or Pod Identity
```

#### Step 4: Update Program.cs

```csharp
using Identity.Api.Configuration;

var builder = WebApplication.CreateBuilder(args);

// Add Azure Key Vault (auto-maps secrets to Configuration)
if (!builder.Environment.IsDevelopment())
{
    var keyVaultUrl = builder.Configuration["Azure:KeyVaultUrl"] 
        ?? "https://vehicle-marketplace-kv.vault.azure.net/";
    
    builder.Configuration.AddAzureKeyVaultConfiguration(keyVaultUrl);
}

// Now Configuration keys are automatically populated:
// - Configuration["ConnectionStrings:DefaultConnection"]
// - Configuration["JWT:SigningKey"]
// - Configuration["JWT:Issuer"]
// etc.

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException("DefaultConnection not configured");

builder.Services.AddDbContext<IdentityDbContext>(options =>
    options.UseNpgsql(connectionString));

var jwtSigningKey = builder.Configuration["JWT:SigningKey"] 
    ?? throw new InvalidOperationException("JWT:SigningKey not configured");
```

### Environment Variables (Minimal)
```bash
export Azure__KeyVaultUrl=https://vehicle-marketplace-kv.vault.azure.net/
# Managed Identity credentials automatically picked up from:
# 1. App Service Managed Identity (recommended)
# 2. AKS Workload Identity (recommended for AKS)
# 3. Azure CLI credentials (for local development)
```

---

## 3️⃣ **HashiCorp Vault** (Platform-Agnostic)

### Setup HashiCorp Vault

#### Step 1: Install and Initialize Vault

```bash
# Install Vault (or use Vault Cloud)
vault server -dev  # Development mode

# Initialize (production)
vault operator init

# Unseal (required after restart in production)
vault operator unseal <UNSEAL_KEY_1>
vault operator unseal <UNSEAL_KEY_2>
vault operator unseal <UNSEAL_KEY_3>

# Login
vault login <ROOT_TOKEN>
```

#### Step 2: Enable Secrets Engine

```bash
# Enable KV v2 secrets engine
vault secrets enable -path=secret kv-v2

# Create AppRole for authentication (recommended for apps)
vault auth enable approle

vault write auth/approle/role/vehicle-marketplace \
    token_policies="vehicle-marketplace-policy" \
    token_ttl=1h \
    token_max_ttl=4h

# Get Role ID and Secret ID
vault read auth/approle/role/vehicle-marketplace/role-id
vault write -f auth/approle/role/vehicle-marketplace/secret-id
```

#### Step 3: Write Secrets

```bash
# Write database secrets
vault kv put secret/vehicle-marketplace/database \
    Host="your-postgres-host.com" \
    Port=5432 \
    Database="vehicle_marketplace" \
    Username="dbadmin" \
    Password="STRONG_PASSWORD" \
    SslMode=true

# Write JWT secrets
vault kv put secret/vehicle-marketplace/jwt \
    SigningKey="YOUR_CRYPTOGRAPHICALLY_SECURE_256_BIT_KEY" \
    Issuer="vehicle-marketplace" \
    Audience="vehicle-marketplace-api" \
    ExpirationMinutes=60

# Write Redis secrets
vault kv put secret/vehicle-marketplace/redis \
    Host="your-redis-host.com" \
    Port=6379 \
    Password="REDIS_PASSWORD" \
    UseSsl=true
```

#### Step 4: Create Policy

```bash
vault policy write vehicle-marketplace-policy - <<EOF
path "secret/data/vehicle-marketplace/*" {
  capabilities = ["read", "list"]
}
EOF
```

#### Step 5: Update Program.cs

```csharp
using Identity.Api.Configuration;

var builder = WebApplication.CreateBuilder(args);

// Load secrets from Vault at startup
if (!builder.Environment.IsDevelopment())
{
    var vaultAddress = builder.Configuration["Vault:Address"] 
        ?? "http://vault.example.com:8200";
    var roleId = builder.Configuration["Vault:RoleId"] 
        ?? throw new InvalidOperationException("Vault:RoleId not configured");
    var secretId = builder.Configuration["Vault:SecretId"] 
        ?? throw new InvalidOperationException("Vault:SecretId not configured");
    
    // Using AppRole authentication (recommended)
    builder.Services.AddHashiCorpVaultWithAppRole(builder.Configuration);
    
    // Or load all secrets at startup
    await builder.Configuration.AddHashiCorpVaultAsync(
        vaultAddress,
        roleId,
        "vehicle-marketplace/database"
    );
}

// Use configuration normally
var dbHosthost = builder.Configuration["Host"];
var dbPassword = builder.Configuration["Password"];
// etc.
```

### Environment Variables
```bash
export Vault__Address=https://vault.example.com:8200
export Vault__RoleId=<YOUR_ROLE_ID>
export Vault__SecretId=<YOUR_SECRET_ID>
export Vault__SecretPath=vehicle-marketplace
```

---

## 4️⃣ **Kubernetes Secrets** (For K8s Deployments)

### Create Kubernetes Secrets

```bash
# Create database secret
kubectl create secret generic postgres-credentials \
    --from-literal=host=postgres.default.svc.cluster.local \
    --from-literal=port=5432 \
    --from-literal=database=vehicle_marketplace \
    --from-literal=username=dbadmin \
    --from-literal=password=STRONG_PASSWORD

# Create JWT secret
kubectl create secret generic jwt-credentials \
    --from-literal=signing-key=YOUR_CRYPTOGRAPHICALLY_SECURE_256_BIT_KEY \
    --from-literal=issuer=vehicle-marketplace \
    --from-literal=audience=vehicle-marketplace-api

# Create Redis secret
kubectl create secret generic redis-credentials \
    --from-literal=host=redis.default.svc.cluster.local \
    --from-literal=port=6379 \
    --from-literal=password=REDIS_PASSWORD
```

### Update Deployment YAML

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: identity-api
spec:
  template:
    spec:
      containers:
      - name: identity-api
        image: vehicle-marketplace/identity-api:latest
        env:
        # Database configuration
        - name: ConnectionStrings__DefaultConnection
          valueFrom:
            secretKeyRef:
              name: postgres-credentials
              key: connection-string
        
        # JWT configuration
        - name: JWT_SIGNING_KEY
          valueFrom:
            secretKeyRef:
              name: jwt-credentials
              key: signing-key
        
        - name: JWT_ISSUER
          valueFrom:
            secretKeyRef:
              name: jwt-credentials
              key: issuer
        
        # Or use environment file
        envFrom:
        - secretRef:
            name: app-secrets
```

### Alternative: External Secrets Operator

For better GitOps practices, use [External Secrets Operator](https://external-secrets.io/):

```yaml
apiVersion: external-secrets.io/v1beta1
kind: ExternalSecret
metadata:
  name: vehicle-marketplace-secrets
spec:
  refreshInterval: 1h
  secretStoreRef:
    name: aws-secrets-manager  # or azure-key-vault, vault
    kind: SecretStore
  target:
    name: app-secrets
    creationPolicy: Owner
  data:
  - secretKey: jwt-signing-key
    remoteRef:
      key: vehicle-marketplace/jwt
      property: SigningKey
  - secretKey: database-password
    remoteRef:
      key: vehicle-marketplace/database
      property: Password
```

---

## 5️⃣ **Local Development** (Secure Approach)

### Option A: User Secrets (Recommended for .NET)

```bash
# Initialize user secrets
cd src/Identity.Api
dotnet user-secrets init

# Set secrets (stored encrypted on your machine)
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5432;Database=vehicle_marketplace;Username=postgres;Password=devpassword"
dotnet user-secrets set "JWT_SIGNING_KEY" "dev-key-at-least-32-characters-long-for-development-only"
dotnet user-secrets set "ConnectionStrings:Redis" "localhost:6379"

# List secrets
dotnet user-secrets list

# Secrets are stored in:
# Windows: %APPDATA%\Microsoft\UserSecrets\<user_secrets_id>\secrets.json
# Linux/macOS: ~/.microsoft/usersecrets/<user_secrets_id>/secrets.json
```

### Option B: .env File (Already Implemented)

```bash
# Copy template
cp .env.example .env

# Edit .env with your LOCAL development secrets
# .env is in .gitignore and won't be committed

# docker-compose automatically loads .env file
docker-compose up -d
```

### Option C: direnv (Cross-Platform)

```bash
# Install direnv: https://direnv.net/

# Create .envrc file (also in .gitignore)
cat > .envrc <<EOF
export ConnectionStrings__DefaultConnection="Host=localhost;Port=5432;Database=vehicle_marketplace;Username=postgres;Password=devpassword"
export JWT_SIGNING_KEY="dev-key-at-least-32-characters-long"
export ConnectionStrings__Redis="localhost:6379"
EOF

# Allow direnv to load
direnv allow

# Variables auto-load when you cd into directory
```

---

## 🔄 Secret Rotation Best Practices

### Automated Rotation (AWS Example)

```bash
# Enable automatic rotation for database password
aws secretsmanager rotate-secret \
    --secret-id vehicle-marketplace/database \
    --rotation-lambda-arn arn:aws:lambda:us-east-1:ACCOUNT:function:SecretsManagerRotation \
    --rotation-rules AutomaticallyAfterDays=30
```

### Manual Rotation Checklist

1. Generate new secret value
2. Update secret in secret manager
3. Test application connectivity
4. Monitor logs for authentication errors
5. Roll back if issues detected
6. Document rotation in change log

### Rotation Schedule Recommendations

- **Database Passwords:** Every 90 days
- **JWT Signing Keys:** Every 180 days (implement key rotation strategy)
- **API Keys (third-party):** Per vendor recommendation
- **Certificates:** 30 days before expiration

---

## 🔍 Security Checklist

- [ ] All secrets stored in secret manager (not in code/config)
- [ ] Secret manager access controlled by IAM/RBAC
- [ ] Secrets encrypted at rest and in transit
- [ ] Application uses Managed Identity / IAM Roles (not access keys)
- [ ] Secrets have expiration/rotation policies
- [ ] Audit logging enabled for secret access
- [ ] Least privilege principle applied (app only reads, doesn't write)
- [ ] Secrets not logged or exposed in error messages
- [ ] .env and secrets.json in .gitignore
- [ ] Different secrets for each environment (dev/staging/prod)
- [ ] Secrets validated at application startup (fail-fast)
- [ ] No secrets in CI/CD logs or artifacts

---

## 📊 Comparison Matrix

| Feature | AWS Secrets Manager | Azure Key Vault | HashiCorp Vault | Kubernetes Secrets |
|---------|---------------------|-----------------|-----------------|-------------------|
| **Managed Service** | ✅ Yes | ✅ Yes | ⚠️ Optional | ✅ Yes (with cluster) |
| **Multi-Cloud** | ❌ AWS only | ❌ Azure only | ✅ Yes | ✅ Yes |
| **Auto Rotation** | ✅ Built-in | ✅ Built-in | ✅ Built-in | ❌ Manual |
| **Encryption** | ✅ KMS | ✅ AES-256 | ✅ Configurable | ⚠️ Base64 (enable encryption) |
| **Cost** | ~$0.40/secret/month | ~$0.03/10k operations | Free (self-hosted) | Free |
| **Learning Curve** | Low | Low | Medium | Low |
| **Best For** | AWS deployments | Azure deployments | Multi-cloud, on-prem | K8s-only |

---

## 🚀 Migration Path (From Hardcoded to Secure)

### Phase 1: Immediate (Low Effort)
1. Move secrets from appsettings.json to .env file
2. Add .env to .gitignore
3. Use dotnet user-secrets for local development
4. Update docker-compose to use .env variables

### Phase 2: Production Ready (Medium Effort)
1. Set up secret manager (AWS/Azure/Vault)
2. Migrate secrets to secret manager
3. Update Program.cs to read from secret manager
4. Configure IAM roles / Managed Identity
5. Test in staging environment

### Phase 3: Enterprise (High Maturity)
1. Implement automated secret rotation
2. Set up secret access auditing
3. Integrate External Secrets Operator (for K8s)
4. Document secret management procedures
5. Train team on secret management practices

---

## 📚 Additional Resources

- [AWS Secrets Manager Best Practices](https://docs.aws.amazon.com/secretsmanager/latest/userguide/best-practices.html)
- [Azure Key Vault Security](https://learn.microsoft.com/en-us/azure/key-vault/general/security-features)
- [HashiCorp Vault Documentation](https://developer.hashicorp.com/vault/docs)
- [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- [.NET Secret Manager](https://learn.microsoft.com/en-us/aspnet/core/security/app-secrets)

---

## 💡 Pro Tips

1. **Use different secrets for each environment** - Never share secrets between dev/staging/prod
2. **Fail fast on missing secrets** - Throw exceptions at startup if critical secrets missing
3. **Don't log secrets** - Configure logging to mask sensitive values
4. **Rotate regularly** - Set up automated rotation where possible
5. **Audit access** - Enable logging for all secret reads/writes
6. **Principle of least privilege** - Grant only necessary permissions
7. **Backup secrets** - Keep encrypted backups of secret manager data
8. **Use Managed Identities** - Avoid long-lived credentials when possible

---

**Status:** ✅ Enterprise-Grade Secrets Management Implemented  
**Last Updated:** February 22, 2026
