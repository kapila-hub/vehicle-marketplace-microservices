# Vehicle Marketplace Microservices

A production-ready, cloud-native vehicle marketplace platform built with .NET 8 microservices architecture. This project demonstrates enterprise-grade patterns including Clean Architecture, CQRS principles, distributed caching, API Gateway, observability, and DevSecOps practices.

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                           Client Applications                        │
└────────────────────────────────┬────────────────────────────────────┘
                                 │
                                 │ HTTPS
                                 ▼
                    ┌───────────────────────┐
                    │   API Gateway (YARP)  │
                    │   Port: 8080          │
                    │   - Routing           │
                    │   - Correlation IDs   │
                    │   - Logging           │
                    └──────────┬────────────┘
                               │
                 ┌─────────────┴──────────────┐
                 │                            │
                 ▼                            ▼
    ┌────────────────────┐      ┌────────────────────┐
    │  Identity Service  │      │  Listings Service  │
    │  Port: 5001        │      │  Port: 5002        │
    │  - Authentication  │      │  - CRUD Operations │
    │  - Authorization   │      │  - Search/Filter   │
    │  - JWT Issuing     │      │  - Owner Checks    │
    │  - Role Management │      │  - Caching Layer   │
    └──────────┬─────────┘      └──────────┬─────────┘
               │                           │
               │                           │
               ▼                           ▼
    ┌──────────────────┐        ┌─────────────────┐
    │   PostgreSQL     │        │     Redis       │
    │   Schema:        │        │   Cache Store   │
    │   - identity     │        │   - Listings    │
    │   - listings     │        │   - Search      │
    └──────────────────┘        └─────────────────┘
```

## 🚀 Features

### Identity Service
- **User Registration & Authentication**: Secure user registration with BCrypt password hashing
- **JWT Token Generation**: Stateless authentication with JWT tokens
- **Role-Based Access Control**: Admin, Seller, and Buyer roles
- **User Profile Management**: Retrieve current user information
- **Role Assignment**: Admin-only role management endpoints

### Listings Service
- **Vehicle Listings CRUD**: Create, read, update, and delete vehicle listings
- **Advanced Search & Filtering**: Filter by make, model, year, price range, location
- **Pagination & Sorting**: Efficient data browsing with configurable page sizes
- **Distributed Caching**: Redis-based caching for improved performance
  - Individual listing cache (10-minute TTL)
  - Search results cache (5-minute TTL)
- **Owner Authorization**: Users can only modify their own listings (except Admins)

### API Gateway
- **Reverse Proxy**: YARP-based routing to backend services
- **Path Transformation**: Clean URL structure (`/identity/*`, `/listings/*`)
- **Request Forwarding**: Seamless routing to microservices
- **Correlation ID Propagation**: Request tracing across services

### Cross-Cutting Concerns
- **Structured Logging**: Serilog with JSON formatting and correlation IDs
- **Health Checks**: Readiness and liveness probes for PostgreSQL and Redis
- **Correlation IDs**: Distributed tracing with X-Correlation-ID headers
- **Clean Architecture**: Domain-driven design with clear separation of concerns
- **Docker Support**: Multi-stage Dockerfiles with non-root user security
- **CI/CD Pipeline**: GitHub Actions with build, test, security scanning, and Docker validation

## 🛠️ Technology Stack

### Backend
- **.NET 8.0**: Latest LTS version with performance improvements
- **ASP.NET Core Web API**: RESTful API framework
- **Entity Framework Core 8.0**: ORM for PostgreSQL with code-first migrations
- **YARP 2.3.0**: High-performance reverse proxy library

### Infrastructure
- **PostgreSQL 16**: Relational database with separate schemas per service
- **Redis 7**: Distributed cache for performance optimization
- **Docker & Docker Compose**: Containerization and orchestration

### Security
- **JWT Bearer Authentication**: Stateless token-based authentication
- **BCrypt.Net**: Industry-standard password hashing
- **Role-Based Authorization**: Granular access control

### Observability
- **Serilog**: Structured logging with enrichers
- **Health Checks**: ASP.NET Core health check endpoints
- **Correlation IDs**: Request tracing middleware

### DevOps
- **GitHub Actions**: CI/CD pipeline
- **Trivy**: Container vulnerability scanning
- **XPlat Code Coverage**: Test coverage reporting
- **Docker Buildx**: Multi-platform builds with caching

## 📁 Project Structure

```
vehicle-marketplace-microservices/
├── .github/
│   └── workflows/
│       └── ci.yml                           # GitHub Actions pipeline
├── src/
│   ├── Directory.Build.props                # Common MSBuild properties
│   ├── VehicleMarketplaceMicroservices.sln  # Solution file
│   │
│   ├── Identity.Api/                        # Identity API layer
│   │   ├── Controllers/                     # REST endpoints
│   │   ├── Middleware/                      # Custom middleware
│   │   ├── Program.cs                       # Application entry point
│   │   ├── appsettings.json                 # Configuration
│   │   └── Dockerfile                       # Container definition
│   │
│   ├── Identity.Application/                # Identity business logic
│   │   ├── DTOs/                            # Data transfer objects
│   │   └── Interfaces/                      # Service contracts
│   │
│   ├── Identity.Domain/                     # Identity domain models
│   │   └── Entities/                        # User, Role, UserRole
│   │
│   ├── Identity.Infrastructure/             # Identity data access
│   │   ├── Data/                            # DbContext and configurations
│   │   └── Services/                        # Service implementations
│   │
│   ├── Identity.Tests/                      # Identity unit tests
│   │
│   ├── Listings.Api/                        # Listings API layer
│   │   ├── Controllers/                     # REST endpoints
│   │   ├── Middleware/                      # Custom middleware
│   │   ├── Program.cs                       # Application entry point
│   │   ├── appsettings.json                 # Configuration
│   │   └── Dockerfile                       # Container definition
│   │
│   ├── Listings.Application/                # Listings business logic
│   │   ├── DTOs/                            # Data transfer objects
│   │   └── Interfaces/                      # Service contracts
│   │
│   ├── Listings.Domain/                     # Listings domain models
│   │   └── Entities/                        # Listing entity
│   │
│   ├── Listings.Infrastructure/             # Listings data access
│   │   ├── Data/                            # DbContext and configurations
│   │   └── Services/                        # Service implementations with caching
│   │
│   ├── Listings.Tests/                      # Listings unit tests
│   │
│   └── Gateway/                             # API Gateway
│       ├── Middleware/                      # Custom middleware
│       ├── Program.cs                       # Application entry point
│       ├── appsettings.json                 # YARP configuration
│       └── Dockerfile                       # Container definition
│
└── docker-compose.yml                       # Local orchestration
```

## 🚦 Getting Started

### Prerequisites
- [.NET 8.0 SDK](https://dotnet.microsoft.com/download)
- [Docker Desktop](https://www.docker.com/products/docker-desktop)
- [PostgreSQL 16](https://www.postgresql.org/download/) (optional, can use Docker)
- [Redis](https://redis.io/download) (optional, can use Docker)

### Option 1: Run with Docker Compose (Recommended)

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/vehicle-marketplace-microservices.git
   cd vehicle-marketplace-microservices
   ```

2. **Start all services**
   ```bash
   docker-compose up -d
   ```

3. **Verify services are healthy**
   ```bash
   docker-compose ps
   curl http://localhost:8080/health
   curl http://localhost:5001/health
   curl http://localhost:5002/health
   ```

4. **View logs**
   ```bash
   docker-compose logs -f
   ```

5. **Stop services**
   ```bash
   docker-compose down
   ```

### Option 2: Run Locally with .NET CLI

1. **Start PostgreSQL and Redis** (if not using Docker)
   ```bash
   docker-compose up -d postgres redis
   ```

2. **Apply database migrations**
   ```bash
   cd src/Identity.Api
   dotnet ef database update
   
   cd ../Listings.Api
   dotnet ef database update
   ```

3. **Run services in separate terminals**
   ```bash
   # Terminal 1: Identity Service
   cd src/Identity.Api
   dotnet run
   
   # Terminal 2: Listings Service
   cd src/Listings.Api
   dotnet run
   
   # Terminal 3: Gateway
   cd src/Gateway
   dotnet run
   ```

## 📡 API Examples

### Access via Gateway (Port 8080)

#### 1. Register a User
```bash
curl -X POST http://localhost:8080/identity/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.seller@example.com",
    "password": "SecureP@ss123",
    "fullName": "John Seller"
  }'
```

**Response:**
```json
{
  "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "email": "john.seller@example.com",
  "fullName": "John Seller",
  "createdAt": "2024-01-15T10:30:00Z"
}
```

#### 2. Login
```bash
curl -X POST http://localhost:8080/identity/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.seller@example.com",
    "password": "SecureP@ss123"
  }'
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
    "email": "john.seller@example.com",
    "fullName": "John Seller",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

#### 3. Assign Seller Role (Admin Only)
```bash
# First, register and login as admin, then:
curl -X POST http://localhost:8080/identity/api/roles/assign \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_JWT_TOKEN" \
  -d '{
    "userId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
    "roleName": "Seller"
  }'
```

#### 4. Create a Vehicle Listing (Seller/Admin Only)
```bash
curl -X POST http://localhost:8080/listings/api/listings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "make": "Toyota",
    "model": "Camry",
    "year": 2022,
    "priceCents": 2500000,
    "mileageKm": 15000,
    "locationCity": "Seattle",
    "description": "Well-maintained 2022 Toyota Camry with low mileage"
  }'
```

**Response:**
```json
{
  "id": "8a92f74-6832-4674-a4dc-3d865f77bca2",
  "sellerUserId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "make": "Toyota",
  "model": "Camry",
  "year": 2022,
  "priceCents": 2500000,
  "mileageKm": 15000,
  "locationCity": "Seattle",
  "description": "Well-maintained 2022 Toyota Camry with low mileage",
  "createdAt": "2024-01-15T11:00:00Z",
  "updatedAt": "2024-01-15T11:00:00Z"
}
```

#### 5. Search Listings (Public)
```bash
# Search by make and model
curl "http://localhost:8080/listings/api/listings?make=Toyota&model=Camry&pageNumber=1&pageSize=10"

# Filter by year range and price
curl "http://localhost:8080/listings/api/listings?minYear=2020&maxYear=2023&minPrice=2000000&maxPrice=3000000"

# Filter by location and sort by price
curl "http://localhost:8080/listings/api/listings?locationCity=Seattle&sortBy=PriceCents&sortDescending=false"
```

**Response:**
```json
{
  "items": [
    {
      "id": "8a92f74-6832-4674-a4dc-3d865f77bca2",
      "sellerUserId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
      "make": "Toyota",
      "model": "Camry",
      "year": 2022,
      "priceCents": 2500000,
      "mileageKm": 15000,
      "locationCity": "Seattle",
      "description": "Well-maintained 2022 Toyota Camry with low mileage",
      "createdAt": "2024-01-15T11:00:00Z",
      "updatedAt": "2024-01-15T11:00:00Z"
    }
  ],
  "pageNumber": 1,
  "pageSize": 10,
  "totalCount": 1,
  "totalPages": 1
}
```

#### 6. Get Listing by ID (Public, Cached)
```bash
curl http://localhost:8080/listings/api/listings/8a92f74-6832-4674-a4dc-3d865f77bca2
```

#### 7. Update Listing (Owner or Admin Only)
```bash
curl -X PUT http://localhost:8080/listings/api/listings/8a92f74-6832-4674-a4dc-3d865f77bca2 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "make": "Toyota",
    "model": "Camry",
    "year": 2022,
    "priceCents": 2400000,
    "mileageKm": 16000,
    "locationCity": "Seattle",
    "description": "Price reduced! Well-maintained 2022 Toyota Camry"
  }'
```

#### 8. Delete Listing (Owner or Admin Only)
```bash
curl -X DELETE http://localhost:8080/listings/api/listings/8a92f74-6832-4674-a4dc-3d865f77bca2 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### 9. Get Current User Profile
```bash
curl http://localhost:8080/identity/api/users/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 🔐 Security Model

### Authentication
- **JWT Tokens**: Issued upon successful login, valid for configurable duration
- **Stateless**: No server-side session storage required
- **Claims-Based**: User ID and roles embedded in token

### Authorization
- **Public Endpoints**: Listing search, listing details, user registration/login
- **Authenticated Endpoints**: Create listing (Seller/Admin), update own listing, delete own listing
- **Admin-Only Endpoints**: Role assignment, any listing modification/deletion

### Password Security
- **BCrypt Hashing**: Industry-standard algorithm with work factor
- **No Plain-Text Storage**: Passwords never stored in readable format

### Role Hierarchy
1. **Admin**: Full system access, can manage all resources
2. **Seller**: Can create/manage own listings
3. **Buyer**: Can browse listings (future: purchase/bidding features)

## 📊 Caching Strategy

### Listing by ID Cache
- **Key Pattern**: `listing:{listingId}`
- **TTL**: 10 minutes
- **Invalidation**: On update or delete operations

### Search Results Cache
- **Key Pattern**: `search:{SHA256(queryParams)}`
- **TTL**: 5 minutes
- **Hash Function**: SHA256 of serialized query parameters
- **Invalidation**: Time-based expiration (no explicit invalidation)

### Cache-Aside Pattern
```csharp
// 1. Check cache
var cached = await _cache.GetStringAsync(key);
if (cached != null)
    return Deserialize(cached);

// 2. Query database
var data = await _db.Query();

// 3. Store in cache
await _cache.SetStringAsync(key, Serialize(data), new DistributedCacheEntryOptions
{
    AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(10)
});

return data;
```

## 🔍 Observability

### Structured Logging
- **Format**: JSON with timestamp, level, source context, correlation ID, message
- **Enrichers**: Machine name, environment name, log context
- **Sinks**: Console (production would add file, ELK, Application Insights)

### Correlation IDs
- **Header**: `X-Correlation-ID`
- **Generation**: Auto-generated GUID if not provided
- **Propagation**: Added to all downstream requests and log entries
- **Use Case**: Trace requests across all microservices

### Health Checks
- **/health**: Basic health endpoint (always returns 200 OK)
- **/health/ready**: Readiness probe checking database and cache connectivity
- **Dependencies**: PostgreSQL (NpgSql), Redis (StackExchange.Redis)

## 🔄 CI/CD Pipeline

### GitHub Actions Workflow

1. **Build and Test**
   - Restore NuGet packages
   - Build solution in Release mode
   - Run unit tests with code coverage
   - Upload coverage to Codecov

2. **Docker Build Validation**
   - Build Docker images for all services
   - Use BuildKit caching for faster builds
   - Matrix strategy for parallel builds

3. **Docker Compose Integration Test**
   - Build all services with docker-compose
   - Start orchestrated environment
   - Health check all endpoints
   - Tear down environment

4. **Security Scan**
   - Check for vulnerable NuGet packages
   - Run Trivy vulnerability scanner
   - Upload results to GitHub Security tab

### Pipeline Triggers
- **Push**: main, develop branches
- **Pull Request**: main, develop branches

## 🗄️ Database Schema

### Identity Schema
```sql
-- Users table
CREATE TABLE identity.users (
    id UUID PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL
);

-- Roles table (seeded)
CREATE TABLE identity.roles (
    id UUID PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL
);

-- User-Role junction table
CREATE TABLE identity.user_roles (
    user_id UUID REFERENCES identity.users(id),
    role_id UUID REFERENCES identity.roles(id),
    PRIMARY KEY (user_id, role_id)
);
```

### Listings Schema
```sql
CREATE TABLE listings.listings (
    id UUID PRIMARY KEY,
    seller_user_id UUID NOT NULL,
    make VARCHAR(100) NOT NULL,
    model VARCHAR(100) NOT NULL,
    year INT NOT NULL,
    price_cents BIGINT NOT NULL,
    mileage_km INT NOT NULL,
    location_city VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

-- Indexes for performance
CREATE INDEX idx_listings_make ON listings.listings(make);
CREATE INDEX idx_listings_model ON listings.listings(model);
CREATE INDEX idx_listings_year ON listings.listings(year);
CREATE INDEX idx_listings_price ON listings.listings(price_cents);
CREATE INDEX idx_listings_created ON listings.listings(created_at);
CREATE INDEX idx_listings_make_model ON listings.listings(make, model);
```

## 🧪 Testing

### Run All Tests
```bash
dotnet test src/VehicleMarketplaceMicroservices.sln
```

### Run with Coverage
```bash
dotnet test src/VehicleMarketplaceMicroservices.sln \
  --collect:"XPlat Code Coverage" \
  --results-directory ./coverage
```

### Test Structure
- **Identity.Tests**: Unit tests for authentication and authorization logic
- **Listings.Tests**: Unit tests for listing service and caching

## 🚀 Deployment Considerations

### Environment Variables
Update these in production:
- `JWT_SIGNING_KEY`: Use a cryptographically secure 256-bit key
- `ConnectionStrings__DefaultConnection`: Production PostgreSQL connection
- `ConnectionStrings__Redis`: Production Redis connection
- `ASPNETCORE_ENVIRONMENT`: Set to `Production`

### Kubernetes Deployment
Consider adding:
- ConfigMaps for non-sensitive configuration
- Secrets for sensitive data (JWT keys, connection strings)
- Persistent Volume Claims for database storage
- Horizontal Pod Autoscaler for dynamic scaling
- Ingress for external access
- NetworkPolicies for pod-to-pod security

### Cloud Services (AWS Example)
- **ECS/EKS**: Container orchestration
- **RDS PostgreSQL**: Managed database with automatic backups
- **ElastiCache Redis**: Managed cache cluster
- **ALB/NLB**: Load balancing
- **CloudWatch**: Centralized logging and metrics
- **Secrets Manager**: Secure credential storage
- **ECR**: Docker image registry

## 🛣️ Roadmap

### Phase 2: Enhanced Features
- [ ] Refresh token implementation
- [ ] Email verification
- [ ] Password reset flow
- [ ] Image upload for listings (S3/Azure Blob)
- [ ] Advanced search (full-text search with Elasticsearch)
- [ ] Favorites/Watchlist functionality

### Phase 3: Messaging & Events
- [ ] Event-driven architecture with RabbitMQ/Kafka
- [ ] Notifications service (email, SMS)
- [ ] Audit log service
- [ ] Analytics service

### Phase 4: Advanced Capabilities
- [ ] GraphQL API (Hot Chocolate)
- [ ] Rate limiting and throttling
- [ ] API versioning
- [ ] Multi-tenancy support
- [ ] Bidding/Auction system

### Phase 5: Observability & Monitoring
- [ ] Distributed tracing (OpenTelemetry)
- [ ] Metrics export (Prometheus)
- [ ] Application Performance Monitoring (APM)
- [ ] Centralized logging (ELK Stack)
- [ ] Dashboards (Grafana)

### Phase 6: DevSecOps
- [ ] Automated dependency updates (Dependabot)
- [ ] SAST (Static Application Security Testing)
- [ ] DAST (Dynamic Application Security Testing)
- [ ] Container image signing
- [ ] Policy-as-Code (OPA)

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Contact

For questions or feedback, please open an issue on GitHub.

---

**Built with ❤️ using .NET 8 and Clean Architecture principles**
