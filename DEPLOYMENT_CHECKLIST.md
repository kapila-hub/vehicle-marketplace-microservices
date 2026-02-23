# 🚀 PRODUCTION DEPLOYMENT CHECKLIST

This is a comprehensive checklist for deploying the Vehicle Marketplace Microservices to production. Follow these steps in order to ensure a secure, reliable deployment.

---

## 📋 Pre-Deployment Checklist

### 1. ✅ **Code Review & Security Audit**
- [ ] All code reviewed by at least one other developer
- [ ] Security audit completed (see SECURITY_AUDIT.md)
- [ ] No hardcoded secrets in source code
- [ ] No sensitive data in logs or error messages
- [ ] Input validation implemented on all DTOs
- [ ] Rate limiting configured appropriately
- [ ] CORS configured with production domains only
- [ ] Security headers enabled (HSTS, CSP, X-Frame-Options)

### 2. ✅ **Secret Management Setup**
- [ ] Choose secret management solution (AWS/Azure/Vault)
- [ ] Create all required secrets in secret manager
- [ ] Test secret retrieval in staging environment
- [ ] Configure IAM roles/Managed Identity for secret access
- [ ] Remove all hardcoded secrets from configuration files
- [ ] Verify appsettings.json has NO secrets
- [ ] Set up secret rotation policies

**Required Secrets:**
- [ ] Database connection string (PostgreSQL)
- [ ] JWT signing key (minimum 256 bits)
- [ ] Redis connection string (if used)
- [ ] Third-party API keys (if any)
- [ ] SSL/TLS certificates

**See:** [SECRETS_MANAGEMENT.md](SECRETS_MANAGEMENT.md) for detailed setup

### 3. ✅ **Database Configuration**
- [ ] Production database provisioned (PostgreSQL 14+)
- [ ] Database encrypted at rest
- [ ] Database encrypted in transit (SSL/TLS)
- [ ] Database backups configured (automated daily)
- [ ] Point-in-time recovery enabled
- [ ] Database user has minimum required permissions
- [ ] Database password is strong (32+ characters, random)
- [ ] Database firewall rules configured (allow only app servers)
- [ ] Connection pooling configured appropriately
- [ ] Run all migrations in staging first
- [ ] Verify migration rollback procedures

### 4. ✅ **Application Configuration**
- [ ] Environment variable `ASPNETCORE_ENVIRONMENT` set to `Production`
- [ ] Appropriate logging level set (Warning/Error only)
- [ ] HTTPS enforcement enabled
- [ ] HTTP Strict Transport Security (HSTS) enabled
- [ ] Secure session cookies configured
- [ ] CORS origins restricted to production domains
- [ ] Request size limits configured
- [ ] Rate limiting thresholds set
- [ ] Health check endpoints configured
- [ ] Readiness and liveness probes configured

### 5. ✅ **Docker & Container Security**
- [ ] Docker images use official base images
- [ ] Docker images run as non-root user
- [ ] Docker images scanned for vulnerabilities
- [ ] Multi-stage builds used to minimize image size
- [ ] No secrets in Dockerfiles or images
- [ ] Container resource limits configured (CPU, memory)
- [ ] Container security scanning integrated in CI/CD
- [ ] Image tags use semantic versioning (not `latest`)

### 6. ✅ **Infrastructure Setup**
- [ ] Production infrastructure provisioned (VMs/Kubernetes/Serverless)
- [ ] Load balancer configured with health checks
- [ ] Auto-scaling policies configured
- [ ] Network security groups/firewall rules configured
- [ ] TLS certificates installed and valid
- [ ] Certificate auto-renewal configured
- [ ] DNS records configured correctly
- [ ] CDN configured (if applicable)
- [ ] DDoS protection enabled

### 7. ✅ **Monitoring & Observability**
- [ ] Application Performance Monitoring (APM) configured
- [ ] Centralized logging configured (Seq/ELK/CloudWatch)
- [ ] Error tracking configured (Sentry/AppInsights)
- [ ] Metrics collection configured (Prometheus/CloudWatch)
- [ ] Alerts configured for critical errors
- [ ] Alerts configured for high resource usage
- [ ] Alerts configured for long response times
- [ ] Dashboard created for key metrics
- [ ] On-call rotation established

### 8. ✅ **CI/CD Pipeline**
- [ ] Automated build pipeline configured
- [ ] Automated tests run on every commit
- [ ] Security scanning in pipeline (SAST, dependency scan)
- [ ] Docker image scanning in pipeline
- [ ] Automated deployment to staging
- [ ] Manual approval required for production
- [ ] Rollback procedure documented and tested
- [ ] Blue-green or canary deployment configured

### 9. ✅ **Testing & Validation**
- [ ] All unit tests passing
- [ ] Integration tests passing
- [ ] End-to-end tests passing
- [ ] Load testing completed
- [ ] Security testing completed (penetration test)
- [ ] Disaster recovery testing completed
- [ ] Staging environment identical to production
- [ ] Full deployment tested in staging

### 10. ✅ **Documentation**
- [ ] Architecture documentation complete
- [ ] API documentation complete (Swagger/OpenAPI)
- [ ] Deployment runbook created
- [ ] Incident response playbook created
- [ ] Disaster recovery plan documented
- [ ] Monitoring runbook created
- [ ] Secret management procedures documented
- [ ] Onboarding guide for new team members

---

## 🔧 Deployment Steps

### Step 1: Prepare Infrastructure

#### AWS Deployment
```bash
# 1. Create VPC and networking
# 2. Create RDS PostgreSQL instance
aws rds create-db-instance \
    --db-instance-identifier vehicle-marketplace-db \
    --db-instance-class db.t3.medium \
    --engine postgres \
    --master-username dbadmin \
    --master-user-password "STRONG_PASSWORD" \
    --allocated-storage 100 \
    --storage-encrypted \
    --backup-retention-period 7 \
    --multi-az

# 3. Create ElastiCache Redis
aws elasticache create-replication-group \
    --replication-group-id vehicle-marketplace-redis \
    --replication-group-description "Cache for vehicle marketplace" \
    --engine redis \
    --cache-node-type cache.t3.micro \
    --num-cache-clusters 2 \
    --automatic-failover-enabled \
    --at-rest-encryption-enabled \
    --transit-encryption-enabled

# 4. Create ECS cluster or EKS cluster
# 5. Create Application Load Balancer
# 6. Create target groups for each service
```

#### Azure Deployment
```bash
# 1. Create Resource Group
az group create --name vehicle-marketplace-rg --location eastus

# 2. Create Azure Database for PostgreSQL
az postgres flexible-server create \
    --resource-group vehicle-marketplace-rg \
    --name vehicle-marketplace-db \
    --location eastus \
    --admin-user dbadmin \
    --admin-password "STRONG_PASSWORD" \
    --sku-name Standard_D2s_v3 \
    --tier GeneralPurpose \
    --storage-size 128 \
    --version 14 \
    --high-availability Enabled \
    --backup-retention 7

# 3. Create Azure Cache for Redis
az redis create \
    --resource-group vehicle-marketplace-rg \
    --name vehicle-marketplace-redis \
    --location eastus \
    --sku Premium \
    --vm-size P1 \
    --enable-non-ssl-port false

# 4. Create Azure Container Registry or App Service
# 5. Create Application Gateway or Azure Front Door
```

### Step 2: Configure Secrets

**AWS Secrets Manager:**
```bash
# Create database secrets
aws secretsmanager create-secret \
    --name vehicle-marketplace/database \
    --secret-string file://database-secrets.json

# Create JWT secrets
aws secretsmanager create-secret \
    --name vehicle-marketplace/jwt \
    --secret-string file://jwt-secrets.json

# Grant ECS Task Role permission to read secrets
```

**Azure Key Vault:**
```bash
# Create Key Vault
az keyvault create \
    --name vehicle-marketplace-kv \
    --resource-group vehicle-marketplace-rg \
    --location eastus

# Add secrets
az keyvault secret set --vault-name vehicle-marketplace-kv \
    --name ConnectionStrings--DefaultConnection \
    --value "Host=...;Password=..."

az keyvault secret set --vault-name vehicle-marketplace-kv \
    --name JWT--SigningKey \
    --value "YOUR_256_BIT_KEY"

# Grant Managed Identity access
```

### Step 3: Build & Push Docker Images

```bash
# Login to container registry
docker login

# Build images with version tags
docker build -t vehicle-marketplace/identity-api:1.0.0 -f src/Identity.Api/Dockerfile .
docker build -t vehicle-marketplace/listings-api:1.0.0 -f src/Listings.Api/Dockerfile .
docker build -t vehicle-marketplace/gateway:1.0.0 -f src/Gateway/Dockerfile .

# Tag as latest
docker tag vehicle-marketplace/identity-api:1.0.0 vehicle-marketplace/identity-api:latest
docker tag vehicle-marketplace/listings-api:1.0.0 vehicle-marketplace/listings-api:latest
docker tag vehicle-marketplace/gateway:1.0.0 vehicle-marketplace/gateway:latest

# Push to registry
docker push vehicle-marketplace/identity-api:1.0.0
docker push vehicle-marketplace/listings-api:1.0.0
docker push vehicle-marketplace/gateway:1.0.0
docker push vehicle-marketplace/identity-api:latest
docker push vehicle-marketplace/listings-api:latest
docker push vehicle-marketplace/gateway:latest
```

### Step 4: Deploy to Production

#### Kubernetes Deployment
```bash
# Apply ConfigMaps
kubectl apply -f k8s/configmap.yaml

# Apply Secrets (managed by External Secrets Operator)
kubectl apply -f k8s/external-secrets.yaml

# Deploy applications
kubectl apply -f k8s/identity-api-deployment.yaml
kubectl apply -f k8s/listings-api-deployment.yaml
kubectl apply -f k8s/gateway-deployment.yaml

# Apply services
kubectl apply -f k8s/services.yaml

# Apply ingress
kubectl apply -f k8s/ingress.yaml

# Verify deployments
kubectl get pods
kubectl get services
kubectl get ingress
```

#### AWS ECS Deployment
```bash
# Register task definitions
aws ecs register-task-definition --cli-input-json file://task-definition-identity.json
aws ecs register-task-definition --cli-input-json file://task-definition-listings.json
aws ecs register-task-definition --cli-input-json file://task-definition-gateway.json

# Create services
aws ecs create-service --cli-input-json file://service-identity.json
aws ecs create-service --cli-input-json file://service-listings.json
aws ecs create-service --cli-input-json file://service-gateway.json

# Verify services
aws ecs list-services --cluster vehicle-marketplace
aws ecs describe-services --cluster vehicle-marketplace --services identity-api
```

#### Azure App Service Deployment
```bash
# Deploy Identity API
az webapp create \
    --resource-group vehicle-marketplace-rg \
    --plan vehicle-marketplace-plan \
    --name vehicle-marketplace-identity-api \
    --deployment-container-image-name vehicle-marketplace/identity-api:1.0.0

# Configure Managed Identity
az webapp identity assign \
    --resource-group vehicle-marketplace-rg \
    --name vehicle-marketplace-identity-api

# Grant Key Vault access
az keyvault set-policy \
    --name vehicle-marketplace-kv \
    --object-id <MANAGED_IDENTITY_ID> \
    --secret-permissions get list

# Set environment variables
az webapp config appsettings set \
    --resource-group vehicle-marketplace-rg \
    --name vehicle-marketplace-identity-api \
    --settings \
        ASPNETCORE_ENVIRONMENT=Production \
        Azure__KeyVaultUrl=https://vehicle-marketplace-kv.vault.azure.net/
```

### Step 5: Verify Deployment

```bash
# Check health endpoints
curl https://api.vehicle-marketplace.com/health
curl https://api.vehicle-marketplace.com/identity/health
curl https://api.vehicle-marketplace.com/listings/health

# Check application logs
# AWS: CloudWatch Logs
# Azure: App Service Logs
# Kubernetes: kubectl logs

# Run smoke tests
./scripts/smoke-test.sh production

# Monitor metrics for 15-30 minutes
# Watch for errors, high latency, resource issues
```

### Step 6: Post-Deployment

- [ ] Verify all services are healthy
- [ ] Verify database connectivity
- [ ] Verify cache connectivity
- [ ] Test critical user flows (register, login, create listing)
- [ ] Verify monitoring and alerts are working
- [ ] Verify logging is working
- [ ] Update DNS to point to new load balancer (if applicable)
- [ ] Monitor error rates and performance for 24 hours
- [ ] Schedule review meeting with team

---

## 📊 Environment-Specific Configuration

### Development
- **Purpose:** Local development on developer machines
- **Database:** Docker PostgreSQL container or local instance
- **Secrets:** User Secrets or .env file
- **Logging:** Debug level, console output
- **HTTPS:** Not required (optional)

### Staging/UAT
- **Purpose:** Pre-production testing, identical to production
- **Database:** Separate staging database (Azure/AWS)
- **Secrets:** Azure Key Vault / AWS Secrets Manager
- **Logging:** Information level, centralized logging
- **HTTPS:** Required with valid certificate
- **Monitoring:** Full monitoring enabled

### Production
- **Purpose:** Live customer-facing environment
- **Database:** High-availability database with backups
- **Secrets:** Azure Key Vault / AWS Secrets Manager with rotation
- **Logging:** Warning/Error level only, centralized with retention
- **HTTPS:** Required with valid certificate and HSTS
- **Monitoring:** Full monitoring with alerting and on-call

---

## 🔄 Rollback Procedure

### Kubernetes
```bash
# Rollback to previous version
kubectl rollout undo deployment/identity-api
kubectl rollout undo deployment/listings-api
kubectl rollout undo deployment/gateway

# Rollback to specific revision
kubectl rollout undo deployment/identity-api --to-revision=2

# Check rollout status
kubectl rollout status deployment/identity-api
```

### AWS ECS
```bash
# Update service to previous task definition
aws ecs update-service \
    --cluster vehicle-marketplace \
    --service identity-api \
    --task-definition identity-api:3  # Previous version

# Force new deployment
aws ecs update-service \
    --cluster vehicle-marketplace \
    --service identity-api \
    --force-new-deployment
```

### Azure App Service
```bash
# Swap deployment slot (if using slots)
az webapp deployment slot swap \
    --resource-group vehicle-marketplace-rg \
    --name vehicle-marketplace-identity-api \
    --slot staging \
    --target-slot production

# Or redeploy previous image
az webapp config container set \
    --resource-group vehicle-marketplace-rg \
    --name vehicle-marketplace-identity-api \
    --docker-custom-image-name vehicle-marketplace/identity-api:0.9.0
```

### Database Rollback
```bash
# Restore from automated backup
# AWS RDS
aws rds restore-db-instance-to-point-in-time \
    --source-db-instance-identifier vehicle-marketplace-db \
    --target-db-instance-identifier vehicle-marketplace-db-restore \
    --restore-time 2024-02-22T10:00:00Z

# Azure PostgreSQL
az postgres flexible-server restore \
    --resource-group vehicle-marketplace-rg \
    --name vehicle-marketplace-db-restore \
    --source-server vehicle-marketplace-db \
    --restore-time "2024-02-22T10:00:00Z"
```

---

## 🚨 Incident Response

### High Error Rate
1. Check application logs for exceptions
2. Check database connectivity and performance
3. Check external service dependencies
4. Enable debug logging temporarily (if needed)
5. Scale up resources if under heavy load
6. Rollback if caused by recent deployment

### High Latency
1. Check database query performance
2. Check cache hit rate
3. Check network latency
4. Check resource utilization (CPU, memory)
5. Enable profiling to identify bottlenecks
6. Scale horizontally if needed

### Service Down
1. Check service health endpoints
2. Check container/pod logs
3. Check infrastructure status (ASG, load balancer)
4. Restart unhealthy instances
5. Check for OOM kills or crash loops
6. Rollback if caused by recent deployment

---

## 📈 Performance Recommendations

### Database
- Connection pooling: Min 10, Max 100
- Command timeout: 30 seconds
- Enable query plan caching
- Monitor slow queries (>1 second)
- Proper indexing on foreign keys and search fields

### API Services
- Response caching for GET requests
- Redis caching for frequently accessed data
- Compression enabled (gzip/brotli)
- Keep-alive connections enabled
- Request timeout: 60 seconds

### Infrastructure
- Minimum 2 instances per service (high availability)
- Auto-scaling based on CPU (target 70%)
- Load balancer health checks every 30 seconds
- Connection draining: 30 seconds

---

## ✅ Deployment Sign-Off

- [ ] **Lead Developer** - Code changes reviewed and approved
- [ ] **Security Team** - Security audit passed
- [ ] **DevOps** - Infrastructure ready and tested
- [ ] **QA Team** - All tests passed in staging
- [ ] **Product Owner** - Feature acceptance complete
- [ ] **Operations** - Monitoring and runbooks ready

**Deployment Date:** __________________  
**Deployed By:** __________________  
**Approved By:** __________________

---

## 📚 Additional Resources

- [SECURITY.md](SECURITY.md) - Security best practices
- [SECRETS_MANAGEMENT.md](SECRETS_MANAGEMENT.md) - Secret management guide
- [MONITORING.md](MONITORING.md) - Monitoring and alerting
- [RUNBOOK.md](RUNBOOK.md) - Operational procedures

---

**Status:** ✅ Production Deployment Checklist Ready  
**Last Updated:** February 22, 2025
