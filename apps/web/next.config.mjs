/** @type {import('next').NextConfig} */
const nextConfig = {
  // O pacote compartilhado @toliso/core e distribuido como TypeScript
  // e precisa ser transpilado junto com a aplicacao.
  transpilePackages: ["@toliso/core"],
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  async rewrites() {
    // Mantém válida a imagem dos relatórios enviados antes da Rubrica.
    return [{ source: "/ToLiso-Logo-Cor.png", destination: "/apple-icon.png" }]
  },
  // Necessario para que o Next resolva arquivos fora de apps/web no monorepo.
  outputFileTracingRoot: new URL("../../", import.meta.url).pathname,
}

export default nextConfig
