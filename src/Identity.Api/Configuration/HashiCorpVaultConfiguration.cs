using VaultSharp;
using VaultSharp.V1.AuthMethods;
using VaultSharp.V1.AuthMethods.Token;
using VaultSharp.V1.Commons;

namespace Identity.Api.Configuration;

/// <summary>
/// HashiCorp Vault integration for secure configuration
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
    /// Retrieve secret from HashiCorp Vault
    /// </summary>
    public async Task<string> GetSecretAsync(string secretKey, CancellationToken cancellationToken = default)
    {
        try
        {
            Secret<SecretData> secret = await _vaultClient.V1.Secrets.KeyValue.V2
                .ReadSecretAsync(path: _secretPath, mountPoint: "secret");

            if (secret?.Data?.Data?.ContainsKey(secretKey) == true)
            {
                return secret.Data.Data[secretKey]?.ToString() ?? string.Empty;
            }

            _logger.LogError("Secret key {SecretKey} not found in path {SecretPath}", secretKey, _secretPath);
            throw new InvalidOperationException($"Secret key '{secretKey}' not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving secret {SecretKey} from HashiCorp Vault", secretKey);
            throw;
        }
    }

    /// <summary>
    /// Retrieve all secrets from a path
    /// </summary>
    public async Task<Dictionary<string, string>> GetAllSecretsAsync(CancellationToken cancellationToken = default)
    {
        try
        {
            Secret<SecretData> secret = await _vaultClient.V1.Secrets.KeyValue.V2
                .ReadSecretAsync(path: _secretPath, mountPoint: "secret");

            if (secret?.Data?.Data == null)
            {
                return new Dictionary<string, string>();
            }

            return secret.Data.Data.ToDictionary(
                kvp => kvp.Key,
                kvp => kvp.Value?.ToString() ?? string.Empty
            );
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving secrets from path {SecretPath}", _secretPath);
            throw;
        }
    }
}

/// <summary>
/// Extension methods for HashiCorp Vault configuration
/// </summary>
public static class HashiCorpVaultExtensions
{
    /// <summary>
    /// Add HashiCorp Vault configuration provider
    /// Usage: builder.Services.AddHashiCorpVault(builder.Configuration);
    /// </summary>
    public static IServiceCollection AddHashiCorpVault(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var vaultAddress = configuration["Vault:Address"] 
            ?? throw new InvalidOperationException("Vault:Address not configured");
        var vaultToken = configuration["Vault:Token"] 
            ?? throw new InvalidOperationException("Vault:Token not configured");

        services.AddSingleton<IVaultClient>(sp =>
        {
            IAuthMethodInfo authMethod = new TokenAuthMethodInfo(vaultToken);
            var vaultClientSettings = new VaultClientSettings(vaultAddress, authMethod);
            return new VaultClient(vaultClientSettings);
        });

        services.AddSingleton(sp =>
        {
            var vaultClient = sp.GetRequiredService<IVaultClient>();
            var logger = sp.GetRequiredService<ILogger<HashiCorpVaultConfigurationProvider>>();
            var secretPath = configuration["Vault:SecretPath"] ?? "vehicle-marketplace";
            
            return new HashiCorpVaultConfigurationProvider(vaultClient, secretPath, logger);
        });

        return services;
    }

    /// <summary>
    /// Add HashiCorp Vault to configuration builder
    /// Call this in Program.cs before building the app
    /// </summary>
    public static async Task<IConfigurationBuilder> AddHashiCorpVaultAsync(
        this IConfigurationBuilder configurationBuilder,
        string vaultAddress,
        string vaultToken,
        string secretPath)
    {
        IAuthMethodInfo authMethod = new TokenAuthMethodInfo(vaultToken);
        var vaultClientSettings = new VaultClientSettings(vaultAddress, authMethod);
        var vaultClient = new VaultClient(vaultClientSettings);

        try
        {
            Secret<SecretData> secret = await vaultClient.V1.Secrets.KeyValue.V2
                .ReadSecretAsync(path: secretPath, mountPoint: "secret");

            if (secret?.Data?.Data != null)
            {
                var secrets = secret.Data.Data.ToDictionary(
                    kvp => kvp.Key,
                    kvp => kvp.Value?.ToString() ?? string.Empty
                );

                configurationBuilder.AddInMemoryCollection(secrets);
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error loading secrets from HashiCorp Vault: {ex.Message}");
            throw;
        }

        return configurationBuilder;
    }
}

/// <summary>
/// Alternative: AppRole authentication for HashiCorp Vault
/// Recommended for production instead of token-based auth
/// </summary>
public static class VaultAppRoleExtensions
{
    public static IServiceCollection AddHashiCorpVaultWithAppRole(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var vaultAddress = configuration["Vault:Address"] 
            ?? throw new InvalidOperationException("Vault:Address not configured");
        var roleId = configuration["Vault:RoleId"] 
            ?? throw new InvalidOperationException("Vault:RoleId not configured");
        var secretId = configuration["Vault:SecretId"] 
            ?? throw new InvalidOperationException("Vault:SecretId not configured");

        services.AddSingleton<IVaultClient>(sp =>
        {
            IAuthMethodInfo authMethod = new VaultSharp.V1.AuthMethods.AppRole.AppRoleAuthMethodInfo(roleId, secretId);
            var vaultClientSettings = new VaultClientSettings(vaultAddress, authMethod);
            return new VaultClient(vaultClientSettings);
        });

        return services;
    }
}
