FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY Directory.Build.props .
COPY src/Toliso.Backend.Api/Toliso.Backend.Api.csproj src/Toliso.Backend.Api/
RUN dotnet restore src/Toliso.Backend.Api/Toliso.Backend.Api.csproj

COPY src/Toliso.Backend.Api/ src/Toliso.Backend.Api/
RUN dotnet publish src/Toliso.Backend.Api/Toliso.Backend.Api.csproj \
    --configuration Release --no-restore --output /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app

ENV ASPNETCORE_HTTP_PORTS=8080
EXPOSE 8080

COPY --from=build /app/publish .
USER app
ENTRYPOINT ["dotnet", "Toliso.Backend.Api.dll"]
