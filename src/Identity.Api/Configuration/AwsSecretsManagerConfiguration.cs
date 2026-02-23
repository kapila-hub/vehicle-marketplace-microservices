using Amazon;
using Amazon.SecretsManager;
using Amazon.SecretsManager.Model;
using System.Text.Json;

namespace Identity.Api.Configuration;

/// <summary>
/// AWS Secrets Manager integration for secure configuration
/// </summary>
public class AwsSecretsManagerConfigurationProvider
{
    private readonly IAmazonSecretsManager _secretsManager;
    private readonly ILogger<AwsSecretsManagerConfigurationProvider> _logger;

    public AwsSecretsManagerConfigurationProvider(
        IAmazonSecretsManager secretsManager,
        ILogger<AwsSecretsManagerConfigurationProvider> logger)
    {
        _secretsManager = secretsManager;
        _logger = logger;
    }

    /// <summary>
    /// Retrieve secret from AWS Secrets Manager
    /// </summary>
    public async Task<string> GetSecretAsync(string secretName, CancellationToken cancellationToken = default)
    {
        try
        {
            var request = new GetSecretValueRequest
            {
                SecretId = secretName,
                VersionStage = "AWSCURRENT"
            };

            var response = await _secretsManager.GetSecretValueAsync(request, cancellationToken);
            
            return response.SecretString;
        }
        catch (ResourceNotFoundException)
        {
            _logger.LogError("Secret {SecretName} not found in AWS Secrets Manager", secretName);
            throw new InvalidOperationException($"Secret '{secretName}' not found");
        }
        catch (InvalidRequestException ex)
        {
            _logger.LogError(ex, "Invalid request for secret {SecretName}", secretName);
            throw;
        }
        catch (InvalidParameterException ex)
        {
            _logger.LogError(ex, "Invalid parameter for secret {SecretName}", secretName);
            throw;
        }
    }

    /// <summary>
    /// Retrieve and deserialize JSON secret from AWS Secrets Manager
    /// </summary>
    public async Task<T> GetSecretAsJsonAsync<T>(string secretName, CancellationToken cancellationToken = default)
    {
        var secretString = await GetSecretAsync(secretName, cancellationToken);
        return JsonSerializer.Deserialize<T>(secretString) 
            ?? throw new InvalidOperationException($"Failed to deserialize secret '{secretName}'");
    }
}

/// <summary>
/// Extension methods for AWS Secrets Manager configuration
/// </summary>
public static class AwsSecretsManagerExtensions
{
    /// <summary>
    /// Add AWS Secrets Manager configuration provider
    /// Usage: builder.Services.AddAwsSecretsManager(builder.Configuration);
    /// </summary>
    public static IServiceCollection AddAwsSecretsManager(
        this IServiceCollection services, 
        IConfiguration configuration)
    {
        var awsRegion = configuration["AWS:Region"] ?? RegionEndpoint.USEast1.SystemName;
        
        services.AddSingleton<IAmazonSecretsManager>(sp =>
        {
            var config = new AmazonSecretsManagerConfig
            {
                RegionEndpoint = RegionEndpoint.GetBySystemName(awsRegion)
            };
            
            return new AmazonSecretsManagerClient(config);
        });

        services.AddSingleton<AwsSecretsManagerConfigurationProvider>();

        return services;
    }

    /// <summary>
    /// Load configuration from AWS Secrets Manager
    /// Call this in Program.cs before building the app
    /// </summary>
    public static async Task<IConfigurationBuilder> AddAwsSecretsManagerAsync(
        this IConfigurationBuilder configurationBuilder,
        string secretName,
        string? awsRegion = null)
    {
        var region = RegionEndpoint.GetBySystemName(awsRegion ?? RegionEndpoint.USEast1.SystemName);
        
        using var client = new AmazonSecretsManagerClient(region);
        
        try
        {
            var request = new GetSecretValueRequest
            {
                SecretId = secretName,
                VersionStage = "AWSCURRENT"
            };

            var response = await client.GetSecretValueAsync(request);
            var secrets = JsonSerializer.Deserialize<Dictionary<string, string>>(response.SecretString);

            if (secrets != null)
            {
                configurationBuilder.AddInMemoryCollection(secrets);
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error loading secrets from AWS Secrets Manager: {ex.Message}");
            throw;
        }

        return configurationBuilder;
    }
}

/// <summary>
/// Model for database connection secrets
/// </summary>
public class DatabaseSecrets
{
    public string Host { get; set; } = string.Empty;
    public int Port { get; set; } = 5432;
    public string Database { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public bool SslMode { get; set; } = true;

    public string ToConnectionString()
    {
        var ssl = SslMode ? "SSL Mode=Require;Trust Server Certificate=false;" : "";
        return $"Host={Host};Port={Port};Database={Database};Username={Username};Password={Password};{ssl}";
    }
}

/// <summary>
/// Model for JWT secrets
/// </summary>
public class JwtSecrets
{
    public string SigningKey { get; set; } = string.Empty;
    public string Issuer { get; set; } = string.Empty;
    public string Audience { get; set; } = string.Empty;
    public int ExpirationMinutes { get; set; } = 60;
}

/// <summary>
/// Model for Redis connection secrets
/// </summary>
public class RedisSecrets
{
    public string Host { get; set; } = string.Empty;
    public int Port { get; set; } = 6379;
    public string? Password { get; set; }
    public bool UseSsl { get; set; } = false;

    public string ToConnectionString()
    {
        var password = !string.IsNullOrEmpty(Password) ? $",password={Password}" : "";
        var ssl = UseSsl ? ",ssl=true,abortConnect=false" : "";
        return $"{Host}:{Port}{password}{ssl}";
    }
}
