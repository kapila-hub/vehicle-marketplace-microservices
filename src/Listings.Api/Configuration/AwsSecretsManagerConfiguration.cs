using Amazon;
using Amazon.SecretsManager;
using Amazon.SecretsManager.Model;
using System.Text.Json;

namespace Listings.Api.Configuration;

/// <summary>
/// Provides configuration from AWS Secrets Manager.
/// Use this for production deployments on AWS (ECS, EKS, Lambda).
/// </summary>
public class AwsSecretsManagerConfigurationProvider
{
    private readonly IAmazonSecretsManager _secretsManagerClient;
    private readonly ILogger<AwsSecretsManagerConfigurationProvider> _logger;

    public AwsSecretsManagerConfigurationProvider(
        IAmazonSecretsManager secretsManagerClient,
        ILogger<AwsSecretsManagerConfigurationProvider> logger)
    {
        _secretsManagerClient = secretsManagerClient;
        _logger = logger;
    }

    /// <summary>
    /// Retrieves a secret value from AWS Secrets Manager.
    /// </summary>
    /// <param name="secretName">The name or ARN of the secret</param>
    /// <returns>The secret value as a string</returns>
    /// <exception cref="InvalidOperationException">If the secret cannot be retrieved</exception>
    public async Task<string> GetSecretAsync(string secretName)
    {
        try
        {
            var request = new GetSecretValueRequest
            {
                SecretId = secretName
            };

            var response = await _secretsManagerClient.GetSecretValueAsync(request);
            
            if (!string.IsNullOrEmpty(response.SecretString))
            {
                _logger.LogInformation("Successfully retrieved secret: {SecretName}", secretName);
                return response.SecretString;
            }

            throw new InvalidOperationException($"Secret {secretName} has no string value");
        }
        catch (ResourceNotFoundException)
        {
            _logger.LogError("Secret {SecretName} not found in AWS Secrets Manager", secretName);
            throw new InvalidOperationException($"Secret {secretName} not found");
        }
        catch (InvalidRequestException ex)
        {
            _logger.LogError(ex, "Invalid request for secret {SecretName}", secretName);
            throw new InvalidOperationException($"Invalid request for secret {secretName}", ex);
        }
        catch (InvalidParameterException ex)
        {
            _logger.LogError(ex, "Invalid parameter for secret {SecretName}", secretName);
            throw new InvalidOperationException($"Invalid parameter for secret {secretName}", ex);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error retrieving secret {SecretName}", secretName);
            throw new InvalidOperationException($"Failed to retrieve secret {secretName}", ex);
        }
    }

    /// <summary>
    /// Retrieves a secret and deserializes it from JSON.
    /// </summary>
    /// <typeparam name="T">The type to deserialize to</typeparam>
    /// <param name="secretName">The name or ARN of the secret</param>
    /// <returns>Deserialized secret object</returns>
    public async Task<T> GetSecretAsJsonAsync<T>(string secretName) where T : class
    {
        var secretValue = await GetSecretAsync(secretName);
        
        try
        {
            var result = JsonSerializer.Deserialize<T>(secretValue, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            });

            if (result == null)
            {
                throw new InvalidOperationException($"Failed to deserialize secret {secretName}");
            }

            return result;
        }
        catch (JsonException ex)
        {
            _logger.LogError(ex, "Failed to deserialize secret {SecretName} as JSON", secretName);
            throw new InvalidOperationException($"Secret {secretName} is not valid JSON for type {typeof(T).Name}", ex);
        }
    }
}

/// <summary>
/// Extension methods for adding AWS Secrets Manager configuration.
/// </summary>
public static class AwsSecretsManagerExtensions
{
    /// <summary>
    /// Adds AWS Secrets Manager as a configuration source.
    /// Loads the specified secret and adds its values to the configuration.
    /// </summary>
    /// <param name="configuration">The configuration builder</param>
    /// <param name="secretName">The name or ARN of the secret to load</param>
    /// <param name="region">AWS region (default: us-east-1)</param>
    public static async Task<IConfigurationBuilder> AddAwsSecretsManagerAsync(
        this IConfigurationBuilder configuration,
        string secretName,
        string region = "us-east-1")
    {
        var awsRegion = RegionEndpoint.GetBySystemName(region);
        using var client = new AmazonSecretsManagerClient(awsRegion);
        
        try
        {
            var request = new GetSecretValueRequest
            {
                SecretId = secretName
            };

            var response = await client.GetSecretValueAsync(request);
            
            if (!string.IsNullOrEmpty(response.SecretString))
            {
                // Parse JSON secret and add to configuration
                var secretData = JsonSerializer.Deserialize<Dictionary<string, string>>(response.SecretString);
                
                if (secretData != null)
                {
                    foreach (var kvp in secretData)
                    {
                        configuration.AddInMemoryCollection(new[] { new KeyValuePair<string, string?>(kvp.Key, kvp.Value) });
                    }
                }
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine($"WARNING: Failed to load secret {secretName} from AWS Secrets Manager: {ex.Message}");
            // Don't throw - allow application to start with other configuration sources
        }

        return configuration;
    }

    /// <summary>
    /// Registers AWS Secrets Manager provider for dependency injection.
    /// </summary>
    /// <param name="services">The service collection</param>
    /// <param name="configuration">The application configuration</param>
    /// <param name="region">AWS region (default: us-east-1)</param>
    public static IServiceCollection AddAwsSecretsManager(
        this IServiceCollection services,
        IConfiguration configuration,
        string region = "us-east-1")
    {
        var awsRegion = configuration["AWS:Region"] ?? region;
        var regionEndpoint = RegionEndpoint.GetBySystemName(awsRegion);

        services.AddSingleton<IAmazonSecretsManager>(sp =>
            new AmazonSecretsManagerClient(regionEndpoint));

        services.AddSingleton<AwsSecretsManagerConfigurationProvider>();

        return services;
    }
}

/// <summary>
/// Model for database secrets stored in AWS Secrets Manager.
/// Example secret JSON format:
/// {
///   "Host": "your-rds-endpoint.rds.amazonaws.com",
///   "Port": 5432,
///   "Database": "vehicle_marketplace",
///   "Username": "dbadmin",
///   "Password": "your-secure-password",
///   "SslMode": true
/// }
/// </summary>
public class DatabaseSecrets
{
    public string Host { get; set; } = string.Empty;
    public int Port { get; set; } = 5432;
    public string Database { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public bool SslMode { get; set; } = true;

    /// <summary>
    /// Converts the secrets to a PostgreSQL connection string.
    /// </summary>
    public string ToConnectionString()
    {
        var sslMode = SslMode ? "Require" : "Prefer";
        return $"Host={Host};Port={Port};Database={Database};Username={Username};Password={Password};SSL Mode={sslMode}";
    }
}

/// <summary>
/// Model for JWT secrets stored in AWS Secrets Manager.
/// Example secret JSON format:
/// {
///   "SigningKey": "your-256-bit-secret-key-at-least-32-characters",
///   "Issuer": "vehicle-marketplace",
///   "Audience": "vehicle-marketplace-api",
///   "ExpirationMinutes": 60
/// }
/// </summary>
public class JwtSecrets
{
    public string SigningKey { get; set; } = string.Empty;
    public string Issuer { get; set; } = "vehicle-marketplace";
    public string Audience { get; set; } = "vehicle-marketplace-api";
    public int ExpirationMinutes { get; set; } = 60;
}

/// <summary>
/// Model for Redis secrets stored in AWS Secrets Manager.
/// Example secret JSON format:
/// {
///   "Host": "your-elasticache-endpoint.cache.amazonaws.com",
///   "Port": 6379,
///   "Password": "your-redis-auth-token",
///   "UseSsl": true
/// }
/// </summary>
public class RedisSecrets
{
    public string Host { get; set; } = string.Empty;
    public int Port { get; set; } = 6379;
    public string? Password { get; set; }
    public bool UseSsl { get; set; } = true;

    /// <summary>
    /// Converts the secrets to a Redis connection string.
    /// </summary>
    public string ToConnectionString()
    {
        var ssl = UseSsl ? ",ssl=true" : string.Empty;
        var password = !string.IsNullOrEmpty(Password) ? $",password={Password}" : string.Empty;
        return $"{Host}:{Port}{password}{ssl},abortConnect=false";
    }
}
