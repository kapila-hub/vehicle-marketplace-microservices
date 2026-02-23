# Build stage
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy csproj files and restore dependencies
COPY ["Listings.Api/Listings.Api.csproj", "Listings.Api/"]
COPY ["Listings.Application/Listings.Application.csproj", "Listings.Application/"]
COPY ["Listings.Domain/Listings.Domain.csproj", "Listings.Domain/"]
COPY ["Listings.Infrastructure/Listings.Infrastructure.csproj", "Listings.Infrastructure/"]
COPY ["Directory.Build.props", "./"]
RUN dotnet restore "Listings.Api/Listings.Api.csproj"

# Copy everything else and build
COPY . .
WORKDIR "/src/Listings.Api"
RUN dotnet build "Listings.Api.csproj" -c Release -o /app/build

# Publish stage
FROM build AS publish
RUN dotnet publish "Listings.Api.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app
EXPOSE 8080
EXPOSE 8081

# Create non-root user for security
RUN addgroup --gid 1000 appuser && adduser --uid 1000 --gid 1000 --disabled-password --gecos "" appuser
USER appuser

COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "Listings.Api.dll"]
