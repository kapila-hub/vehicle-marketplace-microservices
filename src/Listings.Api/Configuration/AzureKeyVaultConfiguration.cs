using Azure.Identity;
using Azure.Security.KeyVault.Secrets;
using Azure.Extensions.AspNetCore.Configuration.Secrets;

namespace Listings.Api.Configuration;

/// <summary>
/// Provides configuration from Azure Key Vault.
/// Use this for production deployments on Azure (App Service, AKS, Container Apps).
/// Automatically maps Key Vault secrets to IConfiguration keys using '--' as separator.
/// </summary>
public class AzureKeyVaultConfigurationProvider
{
    private readonly SecretClient _secretClient;
    private readonly ILogger<AzureKeyVaultConfigurationProvider> _logger;

    public AzureKeyVaultConfigurationProvider(
        SecretClient secretClient,
        ILogger<AzureKeyVaultConfigurationProvider> logger)
    {
        _secretClient = secretClient;
        _logger = logger;
    }

    /// <summary>
    /// Retrieves a secret value from Azure Key Vault.
    /// </summary>
    /// <param name="secretName">The name of the secret (use '--' instead of ':' for nested config keys)</param>
    /// <returns>The secret value</returns>
    public async Task<string> GetSecretAsync(string secretName)
    {
        try
        {
            var secret = await _secretClient.GetSecretAsync(secretName);
            _logger.LogInformation("Successfully retrieved secret: {SecretName}", secretName);
            return secret.Value.Value;
        }
        catch (Azure.RequestFailedException ex) when (ex.Status == 404)
        {
            _logger.LogError("Secret {SecretName} not found in Key Vault", secretName);
            throw new InvalidOperationException($"Secret {secretName} not found", ex);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to retrieve secret {SecretName} from Key Vault", secretName);
            throw new InvalidOperationException($"Failed to retrieve secret {secretName}", ex);
        }
    }
}

/// <summary>
/// Extension methods for adding Azure Key Vault configuration.
/// </summary>
public static class AzureKeyVaultExtensions
{
    /// <summary>
    /// Adds Azure Key Vault as a configuration source.
    /// Uses Managed Identity (recommended) or Azure CLI credentials for authentication.
    /// Secrets in Key Vault are automatically mapped to configuration keys (-- becomes :).
    /// </summary>
    /// <param name="configuration">The configuration builder</param>
    /// <param name="keyVaultUri">The URI of the Key Vault (e.g., https://your-vault.vault.azure.net/)</param>
    public static IConfigurationBuilder AddAzureKeyVaultConfiguration(
        this IConfigurationBuilder configuration,
        string keyVaultUri)
    {
        try
        {
            var credential = new DefaultAzureCredential(new DefaultAzureCredentialOptions
            {
                // Try Managed Identity first (recommended for production)
                // Falls back to Azure CLI, Environment Variables, etc.
                ExcludeSharedTokenCacheCredential = true,
                ExcludeVisualStudioCodeCredential = true,
                ExcludeVisualStudioCredential = true,
                ExcludeInteractiveBrowserCredential = true
            });

            var secretClient = new SecretClient(new Uri(keyVaultUri), credential);

            // Add Key Vault secrets to configuration
            // Secrets with '--' in the name are converted to ':' for nested config keys
            // Example: ConnectionStrings--DefaultConnection becomes ConnectionStrings:DefaultConnection
            configuration.AddAzureKeyVault(secretClient, new AzureKeyVaultConfigurationOptions
            {
                ReloadInterval = TimeSpan.FromMinutes(5) // Refresh secrets every 5 minutes
            });

            Console.WriteLine($"✅ Successfully configured Azure Key Vault: {keyVaultUri}");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"⚠️  WARNING: Failed to configure Azure Key Vault: {ex.Message}");
            // Don't throw - allow application to start with other configuration sources
        }

        return configuration;
    }

    /// <summary>
    /// Registers Azure Key Vault provider for dependency injection.
    /// </summary>
    /// <param name="services">The service collection</param>
    /// <param name="configuration">The application configuration</param>
    public static IServiceCollection AddAzureKeyVault(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var keyVaultUri = configuration["Azure:KeyVaultUrl"];
        
        if (string.IsNullOrEmpty(keyVaultUri))
        {
            Console.WriteLine("⚠️  Azure:KeyVaultUrl not configured. Skipping Key Vault registration.");
            return services;
        }

        var credential = new DefaultAzureCredential();
        
        services.AddSingleton(sp =>
            new SecretClient(new Uri(keyVaultUri), credential));

        services.AddSingleton<AzureKeyVaultConfigurationProvider>();

        return services;
    }
}

/// <summary>
/// Helper class to detect if the application is running in Azure.
/// </summary>
public static class AzureManagedIdentityHelper
{
    /// <summary>
    /// Checks if the application is running in an Azure environment with Managed Identity.
    /// </summary>
    /// <returns>True if running in Azure, false otherwise</returns>
    public static bool IsRunningInAzure()
    {
        // Check for Azure-specific environment variables
        var msiEndpoint = Environment.GetEnvironmentVariable("MSI_ENDPOINT");
        var msiSecret = Environment.GetEnvironmentVariable("MSI_SECRET");
        var identityEndpoint = Environment.GetEnvironmentVariable("IDENTITY_ENDPOINT");
        var identityHeader = Environment.GetEnvironmentVariable("IDENTITY_HEADER");

        return !string.IsNullOrEmpty(msiEndpoint) || !string.IsNullOrEmpty(identityEndpoint);
    }

    /// <summary>
    /// Gets the recommended authentication method based on the environment.
    /// </summary>
    public static string GetRecommendedAuthMethod()
    {
        if (IsRunningInAzure())
        {
            return "ManagedIdentity";
        }
        
        return "AzureCLI"; // For local development
    }
}
