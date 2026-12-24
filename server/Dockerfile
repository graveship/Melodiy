# Client
FROM node:26-alpine AS frontend-build
WORKDIR /client

RUN npm install -g corepack && corepack enable

# Restore from pnpm-lock first to utilise cache
COPY client/package.json client/pnpm-lock.yaml client/pnpm-workspace.yaml ./
RUN pnpm fetch

COPY client/ .
RUN pnpm install --offline --frozen-lockfile
RUN pnpm turbo build --filter=@melodiy/web

# Server
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS backend-build
WORKDIR /src

# Copy .csproj and central props first to restore NuGet packages
COPY server/Directory.Build.props server/Directory.Packages.props server/nuget.config ./
COPY server/Melodiy.Web/Melodiy.Web.csproj Melodiy.Web/
COPY server/Melodiy.Features/Melodiy.Features.csproj Melodiy.Features/
COPY server/Melodiy.ServiceDefaults/Melodiy.ServiceDefaults.csproj Melodiy.ServiceDefaults/

RUN dotnet restore Melodiy.Web/Melodiy.Web.csproj

COPY server/ .
RUN dotnet publish Melodiy.Web/Melodiy.Web.csproj \
    -c Release \
    -o /app/publish \
    --no-restore \
    --no-self-contained \
    -p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0-noble-chiseled-extra AS final
WORKDIR /app

COPY --from=backend-build /app/publish .
COPY --from=frontend-build /client/apps/web/dist ./wwwroot

USER $APP_UID

EXPOSE 8080

ENTRYPOINT ["dotnet", "Melodiy.Web.dll"]