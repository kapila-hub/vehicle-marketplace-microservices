using VaultSharp;
using VaultSharp.V1.AuthMethods;
using VaultSharp.V1.AuthMethods.Token;
using VaultSharp.V1.AuthMethods.AppRole;
using VaultSharp.V1.Commons;
using VaultSharp.V1.SecretsEngines;

namespace Listings.Api.Configuration;

/// <summary>
/// Provides configuration from HashiCorp Vault.
/// Use this for platform-agnostic deployments or on-premises infrastructure.
/// Supports both Token and AppRole authentication methods.
/// </summary>
public class HashiCorpVaultConfigurationProvider
{
    private readonly IVaultClient _vaultClient;
    private readonly ILogger<HashiCorpVaultConfigurationProvider> _logger;
    private readonly string _secretPath;

    public HashiCorpVaultConfigurationProvider(
        IVaultClient vaultClient,
        string secretPath,
        ILogger<HashiCorpVaultConfigurationProvider> logger)
    {
        _vaultClient = vaultClient;
        _secretPath = secretPath;
        _logger = logger;
    }

    /// <summary>
    /// Retrieves a secret value from Vault KV v2 engine.
    /// </summary>
    /// <param name="secretKey">The key within the secret path</param>
    /// <returns>The secret value</returns>
    public async Task<string> GetSecretAsync(string secretKey)
    {
        try
        {
            var secret = await _vaultClient.V1.Secrets.KeyValue.V2.ReadSecretAsync(
                path: _secretPath,
                mountPoint: "secret");

            if (secret?.Data?.Data != null && secret.Data.Data.TryGetValue(secretKey, out var value))
            {
                _logger.LogInformation("Successfully retrieved secret: {SecretPath}/{SecretKey}", _secretPath, secretKey);
                return value?.ToString() ?? string.Empty;
            }

            throw new InvalidOperationException($"Secret key {secretKey} not found in path {_secretPath}");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to retrieve secret {SecretPath}/{SecretKey}", _secretPath, secretKey);
            throw new InvalidOperationException($"Failed to retrieve secret {_secretPath}/{secretKey}", ex);
        }
    }

    /// <summary>
    /// Retrieves all secrets from the specified path.
    /// </summary>
    /// <returns>Dictionary of all secrets at the path</returns>
    public async Task<Dictionary<string, string>> GetAllSecretsAsync()
    {
        try
        {
            var secret = await _vaultClient.V1.Secrets.KeyValue.V2.ReadSecretAsync(
                path: _secretPath,
                mountPoint: "secret");

            if (secret?.Data?.Data != null)
            {
                _logger.LogInformation("Successfully retrieved all secrets from: {SecretPath}", _secretPath);
                return secret.Data.Data.ToDictionary(
                    kvp => kvp.Key,
                    kvp => kvp.Value?.ToString() ?? string.Empty);
            }

            return new Dictionary<string, string>();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to retrieve secrets from {SecretPath}", _secretPath);
            throw new InvalidOperationException($"Failed to retrieve secrets from {_secretPath}", ex);
        }
    }
}

/// <summary>
/// Extension methods for adding HashiCorp Vault configuration.
/// </summary>
public static class HashiCorpVaultExtensions
{
    /// <summary>
    /// Adds HashiCorp Vault as a configuration source using Token authentication.
    /// ⚠️ Token auth is suitable for development only. Use AppRole for production.
    /// </summary>
    /// <param name="configuration">The configuration builder</param>
    /// <param name="vaultAddress">Vault server address (e.g., https://vault.example.com:8200)</param>
    /// <param name="token">Vault authentication token</param>
    /// <param name="secretPath">Path to secrets in Vault (e.g., vehicle-marketplace/database)</param>
    public static async Task<IConfigurationBuilder> AddHashiCorpVaultAsync(
        this IConfigurationBuilder configuration,
        string vaultAddress,
        string token,
        string secretPath)
    {
        try
        {
            var authMethod = new TokenAuthMethodInfo(token);
            var vaultClientSettings = new VaultClientSettings(vaultAddress, authMethod);
            var vaultClient = new VaultClient(vaultClientSettings);

            // Read all secrets from the path and add to configuration
            var secret = await vaultClient.V1.Secrets.KeyValue.V2.ReadSecretAsync(
                path: secretPath,
                mountPoint: "secret");

            if (secret?.Data?.Data != null)
            {
                var configData = secret.Data.Data.Select(kvp => 
                    new KeyValuePair<string, string?>(kvp.Key, kvp.Value?.ToString()));
                
                configuration.AddInMemoryCollection(configData);
                Console.WriteLine($"✅ Successfully loaded secrets from Vault: {secretPath}");
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine($"⚠️  WARNING: Failed to load secrets from Vault: {ex.Message}");
            // Don't throw - allow application to start with other configuration sources
        }

        return configuration;
    }

    /// <summary>
    /// Adds HashiCorp Vault with AppRole authentication (recommended for production).
    /// AppRole provides a secure authentication method for applications.
    /// </summary>
    /// <param name="services">The service collection</param>
    /// <param name="configuration">The application configuration</param>
    public static IServiceCollection AddHashiCorpVaultWithAppRole(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var vaultAddress = configuration["Vault:Address"];
        var roleId = configuration["Vault:RoleId"];
        var secretId = configuration["Vault:SecretId"];
        var secretPath = configuration["Vault:SecretPath"] ?? "vehicle-marketplace";

        if (string.IsNullOrEmpty(vaultAddress) || string.IsNullOrEmpty(roleId) || string.IsNullOrEmpty(secretId))
        {
            Console.WriteLine("⚠️  Vault configuration incomplete. Skipping Vault registration.");
            return services;
        }

        var authMethod = new AppRoleAuthMethodInfo(roleId, secretId);
        var vaultClientSettings = new VaultClientSettings(vaultAddress, authMethod);
        var vaultClient = new VaultClient(vaultClientSettings);

        services.AddSingleton<IVaultClient>(vaultClient);
        services.AddSingleton(sp => 
        {
            var logger = sp.GetRequiredService<ILogger<HashiCorpVaultConfigurationProvider>>();
            return new HashiCorpVaultConfigurationProvider(vaultClient, secretPath, logger);
        });

        return services;
    }

    /// <summary>
    /// Adds HashiCorp Vault with Token authentication (development only).
    /// </summary>
    /// <param name="services">The service collection</param>
    /// <param name="configuration">The application configuration</param>
    public static IServiceCollection AddHashiCorpVaultWithToken(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var vaultAddress = configuration["Vault:Address"];
        var token = configuration["Vault:Token"];
        var secretPath = configuration["Vault:SecretPath"] ?? "vehicle-marketplace";

        if (string.IsNullOrEmpty(vaultAddress) || string.IsNullOrEmpty(token))
        {
            Console.WriteLine("⚠️  Vault configuration incomplete. Skipping Vault registration.");
            return services;
        }

        var authMethod = new TokenAuthMethodInfo(token);
        var vaultClientSettings = new VaultClientSettings(vaultAddress, authMethod);
        var vaultClient = new VaultClient(vaultClientSettings);

        services.AddSingleton<IVaultClient>(vaultClient);
        services.AddSingleton(sp => 
        {
            var logger = sp.GetRequiredService<ILogger<HashiCorpVaultConfigurationProvider>>();
            return new HashiCorpVaultConfigurationProvider(vaultClient, secretPath, logger);
        });

        return services;
    }
}

/// <summary>
/// Extension methods for AppRole authentication setup.
/// </summary>
public static class VaultAppRoleExtensions
{
    /// <summary>
    /// Creates an AppRole authentication policy for the application.
    /// Run this once during initial setup to configure Vault for your application.
    /// </summary>
    public static string GenerateVaultPolicyScript(string applicationName = "vehicle-marketplace")
    {
        return $@"
# Create policy for {applicationName}
vault policy write {applicationName}-policy - <<EOF
path ""secret/data/{applicationName}/*"" {{
  capabilities = [""read"", ""list""]
}}
EOF

# Enable AppRole auth method (if not already enabled)
vault auth enable approle

# Create AppRole
vault write auth/approle/role/{applicationName} \
    token_policies=""{applicationName}-policy"" \
    token_ttl=1h \
    token_max_ttl=4h

# Get Role ID (save this)
vault read auth/approle/role/{applicationName}/role-id

# Generate Secret ID (save this securely)
vault write -f auth/approle/role/{applicationName}/secret-id
";
    }
}
