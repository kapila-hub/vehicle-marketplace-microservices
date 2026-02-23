using System.Text;
using Listings.Api.Middleware;
using Listings.Application.Interfaces;
using Listings.Application.Services;
using Listings.Infrastructure.Data;
using Listings.Infrastructure.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.AspNetCore.RateLimiting;
using System.Threading.RateLimiting;
using Serilog;

// Configure Serilog
Log.Logger = new LoggerConfiguration()
    .ReadFrom.Configuration(new ConfigurationBuilder()
        .AddJsonFile("appsettings.json")
        .AddJsonFile($"appsettings.{Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") ?? "Production"}.json", optional: true)
        .AddEnvironmentVariables()
        .Build())
    .Enrich.FromLogContext()
    .Enrich.WithMachineName()
    .Enrich.WithEnvironmentName()
    .WriteTo.Console()
    .CreateLogger();

try
{
    Log.Information("Starting Listings service");

    var builder = WebApplication.CreateBuilder(args);

    // Add Serilog
    builder.Host.UseSerilog();

    // Database
    var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
        ?? throw new InvalidOperationException("DefaultConnection not configured");

    builder.Services.AddDbContext<ListingsDbContext>(options =>
        options.UseNpgsql(connectionString));
        // Removed MigrationsHistoryTable for development - using EnsureCreated instead

    builder.Services.AddScoped<IListingsDbContext>(provider => 
        provider.GetRequiredService<ListingsDbContext>());

    // Redis Cache
    var redisConnection = builder.Configuration.GetConnectionString("Redis")
        ?? throw new InvalidOperationException("Redis connection string not configured");

    builder.Services.AddStackExchangeRedisCache(options =>
    {
        options.Configuration = redisConnection;
        options.InstanceName = "listings:";
    });

    // Services
    builder.Services.AddScoped<IListingsService, ListingsService>();

    // CORS Configuration
    builder.Services.AddCors(options =>
    {
        options.AddPolicy("AllowedOrigins", policy =>
        {
            var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() 
                ?? new[] { "http://localhost:3000", "http://localhost:8080" };
            
            policy.WithOrigins(allowedOrigins)
                  .AllowAnyMethod()
                  .AllowAnyHeader()
                  .AllowCredentials()
                  .WithExposedHeaders("X-Correlation-ID");
        });
    });

    // Rate Limiting
    builder.Services.AddRateLimiter(options =>
    {
        options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
        
        // Sliding window for general API calls
        options.AddSlidingWindowLimiter("api", opt =>
        {
            opt.PermitLimit = 100;
            opt.Window = TimeSpan.FromMinutes(1);
            opt.SegmentsPerWindow = 6;
            opt.QueueProcessingOrder = QueueProcessingOrder.OldestFirst;
            opt.QueueLimit = 10;
        });

        // More permissive for public read operations
        options.AddSlidingWindowLimiter("public", opt =>
        {
            opt.PermitLimit = 200;
            opt.Window = TimeSpan.FromMinutes(1);
            opt.SegmentsPerWindow = 6;
            opt.QueueProcessingOrder = QueueProcessingOrder.OldestFirst;
            opt.QueueLimit = 20;
        });
    });

    // Authentication
    var jwtSigningKey = builder.Configuration["JWT_SIGNING_KEY"] 
        ?? throw new InvalidOperationException("JWT_SIGNING_KEY not configured");

    if (jwtSigningKey.Length < 32)
    {
        throw new InvalidOperationException("JWT_SIGNING_KEY must be at least 32 characters");
    }

    builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
        .AddJwtBearer(options =>
        {
            options.TokenValidationParameters = new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidateAudience = true,
                ValidateLifetime = true,
                ValidateIssuerSigningKey = true,
                ClockSkew = TimeSpan.FromMinutes(5),
                ValidIssuer = builder.Configuration["JWT_ISSUER"] ?? throw new InvalidOperationException("JWT_ISSUER not configured"),
                ValidAudience = builder.Configuration["JWT_AUDIENCE"] ?? throw new InvalidOperationException("JWT_AUDIENCE not configured"),
                IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSigningKey))
            };

            // Enhanced security: Don't include detailed error messages in production
            options.IncludeErrorDetails = builder.Environment.IsDevelopment();
        });

    builder.Services.AddAuthorization();

    // Health checks
    builder.Services.AddHealthChecks()
        .AddNpgSql(connectionString, name: "database", timeout: TimeSpan.FromSeconds(3))
        .AddRedis(redisConnection, name: "redis", timeout: TimeSpan.FromSeconds(3));

    // Request size limits
    builder.Services.Configure<Microsoft.AspNetCore.Http.Features.FormOptions>(options =>
    {
        options.MultipartBodyLengthLimit = 10485760; // 10 MB
    });

    builder.WebHost.ConfigureKestrel(options =>
    {
        options.Limits.MaxRequestBodySize = 10485760; // 10 MB
    });

    builder.Services.AddControllers();
    
    // API Explorer only in Development
    if (builder.Environment.IsDevelopment())
    {
        builder.Services.AddEndpointsApiExplorer();
        builder.Services.AddSwaggerGen();
    }

    var app = builder.Build();

    // Security headers (must be early in pipeline)
    app.UseMiddleware<SecurityHeadersMiddleware>();

    // Correlation ID middleware
    app.UseMiddleware<CorrelationIdMiddleware>();

    // Rate limiting
    app.UseRateLimiter();

    // Serilog request logging
    app.UseSerilogRequestLogging(options =>
    {
        options.EnrichDiagnosticContext = (diagnosticContext, httpContext) =>
        {
            diagnosticContext.Set("ClientIP", httpContext.Connection.RemoteIpAddress?.ToString());
            diagnosticContext.Set("UserAgent", httpContext.Request.Headers["User-Agent"].ToString());
        };
    });

    // Swagger only in Development
    if (app.Environment.IsDevelopment())
    {
        app.UseSwagger();
        app.UseSwaggerUI();
    }

    // HTTPS Redirection
    app.UseHttpsRedirection();

    // CORS
    app.UseCors("AllowedOrigins");

    // Authentication & Authorization
    app.UseAuthentication();
    app.UseAuthorization();

    app.MapControllers().RequireRateLimiting("api");
    
    app.MapGet("/", () => Results.Ok(new 
    { 
        service = "Listings API",
        version = "1.0.0",
        environment = app.Environment.EnvironmentName
    }));
    
    app.MapHealthChecks("/health");
    app.MapHealthChecks("/health/ready");

    // Apply database migrations in Development only
    if (app.Environment.IsDevelopment())
    {
        using var scope = app.Services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<ListingsDbContext>();
        // Use EnsureCreated for development - creates schema without migrations
        await dbContext.Database.EnsureCreatedAsync();
        Log.Information("Database schema created/verified");
    }

    app.Run();
}
catch (Exception ex)
{
    Log.Fatal(ex, "Listings service terminated unexpectedly: {Message}", ex.Message);
    throw;
}
finally
{
    Log.CloseAndFlush();
}
