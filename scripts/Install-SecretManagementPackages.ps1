# Install NuGet Packages for Secret Management
# This script installs all required packages for AWS Secrets Manager, Azure Key Vault, and HashiCorp Vault

Write-Host "Installing NuGet packages for secret management..." -ForegroundColor Cyan
Write-Host ""

# Get script directory and navigate to project root
$scriptPath = if ($PSScriptRoot) { $PSScriptRoot } else { Get-Location }
$projectRoot = Split-Path -Parent $scriptPath
Write-Host "Project root: $projectRoot" -ForegroundColor Gray
Set-Location $projectRoot

# Identity.Api
Write-Host "`n📦 Installing packages for Identity.Api..." -ForegroundColor Yellow
$identityApiPath = Join-Path $projectRoot "src\Identity.Api"
Write-Host "Path: $identityApiPath" -ForegroundColor Gray

if (Test-Path $identityApiPath) {
    Set-Location $identityApiPath
    
    dotnet add package AWSSDK.SecretsManager --version 3.7.*
    dotnet add package AWSSDK.Extensions.NETCore.Setup --version 3.7.*
    dotnet add package Azure.Security.KeyVault.Secrets --version 4.5.*
    dotnet add package Azure.Identity --version 1.10.*
    dotnet add package Azure.Extensions.AspNetCore.Configuration.Secrets --version 1.3.*
    dotnet add package VaultSharp --version 1.13.*
    
    Write-Host "✅ Identity.Api packages installed" -ForegroundColor Green
} else {
    Write-Host "❌ Identity.Api path not found: $identityApiPath" -ForegroundColor Red
}

# Listings.Api
Write-Host "`n📦 Installing packages for Listings.Api..." -ForegroundColor Yellow
$listingsApiPath = Join-Path $projectRoot "src\Listings.Api"
Write-Host "Path: $listingsApiPath" -ForegroundColor Gray

if (Test-Path $listingsApiPath) {
    Set-Location $listingsApiPath
    
    dotnet add package AWSSDK.SecretsManager --version 3.7.*
    dotnet add package AWSSDK.Extensions.NETCore.Setup --version 3.7.*
    dotnet add package Azure.Security.KeyVault.Secrets --version 4.5.*
    dotnet add package Azure.Identity --version 1.10.*
    dotnet add package Azure.Extensions.AspNetCore.Configuration.Secrets --version 1.3.*
    dotnet add package VaultSharp --version 1.13.*
    
    Write-Host "✅ Listings.Api packages installed" -ForegroundColor Green
} else {
    Write-Host "❌ Listings.Api path not found: $listingsApiPath" -ForegroundColor Red
}

# Gateway (optional - only if needed)
Write-Host "`n📦 Installing packages for Gateway..." -ForegroundColor Yellow
$gatewayPath = Join-Path $projectRoot "src\Gateway"
Write-Host "Path: $gatewayPath" -ForegroundColor Gray

if (Test-Path $gatewayPath) {
    Set-Location $gatewayPath
    
    dotnet add package Azure.Security.KeyVault.Secrets --version 4.5.*
    dotnet add package Azure.Identity --version 1.10.*
    
    Write-Host "✅ Gateway packages installed" -ForegroundColor Green
} else {
    Write-Host "❌ Gateway path not found: $gatewayPath" -ForegroundColor Red
}


# Return to project root
Set-Location $projectRoot

# Build solution to verify
Write-Host "`n🔨 Building solution to verify installation..." -ForegroundColor Yellow
$solutionPath = Join-Path $projectRoot "src\VehicleMarketplaceMicroservices.sln"

if (Test-Path $solutionPath) {
    dotnet build $solutionPath --configuration Release --no-restore
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "`n✅ SUCCESS! All packages installed and solution builds successfully!" -ForegroundColor Green
        Write-Host ""
        Write-Host "Next Steps:" -ForegroundColor Cyan
        Write-Host "  1. Update Program.cs files to integrate secret managers" -ForegroundColor White
        Write-Host "     See: CONFIGURATION_GUIDE.md" -ForegroundColor Gray
        Write-Host ""
        Write-Host "  2. Set up secrets in production secret manager" -ForegroundColor White
        Write-Host "     See: SECRETS_MANAGEMENT.md" -ForegroundColor Gray
        Write-Host ""
        Write-Host "  3. Deploy to staging/production" -ForegroundColor White
        Write-Host "     See: DEPLOYMENT_CHECKLIST.md" -ForegroundColor Gray
    } else {
        Write-Host "`n❌ Build failed. Please review errors above." -ForegroundColor Red
        Write-Host "   Common issues:" -ForegroundColor Yellow
        Write-Host "   - Network connectivity (can't download packages)" -ForegroundColor Gray
        Write-Host "   - NuGet source not configured" -ForegroundColor Gray
        Write-Host "   - Package version conflicts" -ForegroundColor Gray
        exit 1
    }
} else {
    Write-Host "`n❌ Solution file not found: $solutionPath" -ForegroundColor Red
    exit 1
}

