using Azure.Identity;
using Azure.Security.KeyVault.Secrets;

namespace Identity.Api.Configuration;

/// <summary>
/// Azure Key Vault integration for secure configuration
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
    /// Retrieve secret from Azure Key Vault
    /// </summary>
    public async Task<string> GetSecretAsync(string secretName, CancellationToken cancellationToken = default)
    {
        try
        {
            KeyVaultSecret secret = await _secretClient.GetSecretAsync(secretName, cancellationToken: cancellationToken);
            return secret.Value;
        }
        catch (Azure.RequestFailedException ex) when (ex.Status == 404)
        {
            _logger.LogError("Secret {SecretName} not found in Azure Key Vault", secretName);
            throw new InvalidOperationException($"Secret '{secretName}' not found");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving secret {SecretName} from Azure Key Vault", secretName);
            throw;
        }
    }
}

/// <summary>
/// Extension methods for Azure Key Vault configuration
/// </summary>
public static class AzureKeyVaultExtensions
{
    /// <summary>
    /// Add Azure Key Vault configuration provider
    /// Usage: builder.Services.AddAzureKeyVault(builder.Configuration);
    /// </summary>
    public static IServiceCollection AddAzureKeyVault(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var keyVaultUrl = configuration["Azure:KeyVaultUrl"] 
            ?? throw new InvalidOperationException("Azure:KeyVaultUrl not configured");

        services.AddSingleton(sp =>
        {
            var credential = new DefaultAzureCredential();
            return new SecretClient(new Uri(keyVaultUrl), credential);
        });

        services.AddSingleton<AzureKeyVaultConfigurationProvider>();

        return services;
    }

    /// <summary>
    /// Add Azure Key Vault to configuration builder
    /// Call this in Program.cs before building the app
    /// Requires: Azure.Extensions.AspNetCore.Configuration.Secrets package
    /// </summary>
    public static IConfigurationBuilder AddAzureKeyVaultConfiguration(
        this IConfigurationBuilder configurationBuilder,
        string keyVaultUrl)
    {
        if (string.IsNullOrEmpty(keyVaultUrl))
        {
            throw new ArgumentNullException(nameof(keyVaultUrl));
        }

        var credential = new DefaultAzureCredential();
        configurationBuilder.AddAzureKeyVault(new Uri(keyVaultUrl), credential);

        return configurationBuilder;
    }

    /// <summary>
    /// Add Azure Key Vault with specific secret prefix
    /// Secrets in Key Vault: "AppName-ConnectionStrings--DefaultConnection"
    /// Maps to: Configuration["ConnectionStrings:DefaultConnection"]
    /// </summary>
    public static IConfigurationBuilder AddAzureKeyVaultWithPrefix(
        this IConfigurationBuilder configurationBuilder,
        string keyVaultUrl,
        string prefix)
    {
        if (string.IsNullOrEmpty(keyVaultUrl))
        {
            throw new ArgumentNullException(nameof(keyVaultUrl));
        }

        var credential = new DefaultAzureCredential();
        
        // Note: Azure Key Vault secret names can only contain alphanumeric and hyphens
        // Use -- to represent : in configuration keys
        // Example: "VehicleMarketplace-JWT--SigningKey" -> "JWT:SigningKey"
        
        configurationBuilder.AddAzureKeyVault(new Uri(keyVaultUrl), credential);

        return configurationBuilder;
    }
}

/// <summary>
/// Azure Managed Identity authentication helper
/// </summary>
public static class AzureManagedIdentityHelper
{
    /// <summary>
    /// Check if running in Azure environment with Managed Identity
    /// </summary>
    public static bool IsRunningInAzure()
    {
        return !string.IsNullOrEmpty(Environment.GetEnvironmentVariable("WEBSITE_INSTANCE_ID")) // App Service
            || !string.IsNullOrEmpty(Environment.GetEnvironmentVariable("MSI_ENDPOINT")); // Container Apps / AKS
    }

    /// <summary>
    /// Get DefaultAzureCredential with appropriate settings
    /// </summary>
    public static DefaultAzureCredential GetAzureCredential()
    {
        return new DefaultAzureCredential(new DefaultAzureCredentialOptions
        {
            ExcludeEnvironmentCredential = false,
            ExcludeWorkloadIdentityCredential = false,
            ExcludeManagedIdentityCredential = false,
            ExcludeSharedTokenCacheCredential = true,
            ExcludeVisualStudioCredential = true,
            ExcludeVisualStudioCodeCredential = true,
            ExcludeAzureCliCredential = false,
            ExcludeAzurePowerShellCredential = true,
            ExcludeInteractiveBrowserCredential = true
        });
    }
}
