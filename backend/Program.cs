using FitFlow.Api.Infrastructure.Auth;
using FitFlow.Api.Infrastructure.Modules;
using FitFlow.Api.Infrastructure.Persistence;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddFitFlowAuthentication(builder.Configuration);
builder.Services.AddOpenApi();
builder.Services.AddFitFlowModules(builder.Configuration);

var app = builder.Build();

await DatabaseInitializer.EnsureDatabaseAsync(app.Configuration);

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();
app.UseAuthentication();
app.UseAuthorization();
app.MapFitFlowEndpoints();

app.Run();
