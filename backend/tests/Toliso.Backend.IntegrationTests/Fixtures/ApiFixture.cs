using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Configuration;
using Testcontainers.PostgreSql;

namespace Toliso.Backend.IntegrationTests.Fixtures;

/// <summary>
/// Sobe um Postgres real via Testcontainers e um WebApplicationFactory
/// apontando pra ele. A API aplica as migrations durante sua inicializacao.
/// </summary>
public class ApiFixture : WebApplicationFactory<Program>, IAsyncLifetime
{
    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder("postgres:16-alpine")
        .Build();

    public Task InitializeAsync() => _container.StartAsync();

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Development");
        builder.ConfigureAppConfiguration((_, config) =>
        {
            config.AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["ConnectionStrings:Default"] = $"{_container.GetConnectionString()};Max Pool Size=5",
                ["Jwt:Secret"] = "integration-test-secret-pelo-menos-32-caracteres",
                ["Jwt:Issuer"] = "toliso-backend-tests",
                ["Jwt:Audience"] = "toliso-backend-tests",
            });
        });
    }

    async Task IAsyncLifetime.DisposeAsync()
    {
        await _container.DisposeAsync();
        Dispose();
    }
}
