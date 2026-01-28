import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'hebmx.vteximg.com.br',
                pathname: '/arquivos/**',
            },
            {
                protocol: 'https',
                hostname: 'hebmx.vtexassets.com',
                pathname: '/assets/**',
            },
            {
                protocol: 'https',
                hostname: 'placehold.co',
                pathname: '/**',
            },
            {
                protocol: 'https',
                hostname: 'images.ctfassets.net',
                pathname: '/**',
            },
            {
                protocol: 'https',
                hostname: 'downloads.ctfassets.net',
                pathname: '/**',
            },
            {
                protocol: 'https',
                hostname: 'videos.ctfassets.net',
                pathname: '/**',
            },
        ],
    },
    async rewrites() {
        return [
            // Productos por categoría (con subcategorías) PLP: /:path+/c -> /products/:path+
            {
                source: '/:path+/c',
                destination: '/products/:path+',
            },
            // Productos PDP: /:slug/p -> /product/:slug
            {
                source: '/:slug/p',
                destination: '/product/:slug',
            },
            // Cart y profile
            {
                source: '/cart',
                destination: '/cart',
            },
            {
                source: '/profile',
                destination: '/profile',
            },
            // Landing pages: /:slug -> /landing/lp-:slug
            // Debe ir AL FINAL (catch-all)
            {
                source: '/:slug',
                destination: '/landing/lp-:slug',
            },
        ];
    },
};

export default nextConfig;
