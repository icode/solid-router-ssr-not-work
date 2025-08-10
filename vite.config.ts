import {defineConfig} from 'vite'
import solid from 'vite-plugin-solid'
import tailwindcss from '@tailwindcss/vite';
import Pages from 'vite-plugin-pages';
import path from "path"

export default defineConfig(({command, mode, isSsrBuild}) => {
    const isSsr = isSsrBuild || mode === 'ssr'
    const isDev = command === 'serve';
    return {
        plugins: [
            tailwindcss(),
            Pages({
                dirs: ['src/pages'],
            }),
            solid({
                dev: isDev,
                ssr: true,
                solid: {
                    generate: isSsr ? "ssr" : "dom",
                    hydratable: true,
                }
            })
        ],
        ssr: {
            noExternal: true,
            resolve: {
                conditions: ['solid', 'node', 'import'],
            }
        },
        resolve: {
            alias: {
                '@': path.resolve(__dirname, "./src"),
                '@components': path.resolve(__dirname, './src/components'),
                '@pages': path.resolve(__dirname, './src/pages'),
                '@utils': path.resolve(__dirname, './src/utils'),
                '@assets': path.resolve(__dirname, './src/assets'),
                '@types': path.resolve(__dirname, './src/types'),
                '@context': path.resolve(__dirname, './src/context'),
                '@api': path.resolve(__dirname, './src/api'),
                '@layouts': path.resolve(__dirname, './src/layouts'),
                '@constants': path.resolve(__dirname, './src/constants'),
                '@public': path.resolve(__dirname, './public'),
                '@routes': path.resolve(__dirname, './src/routes'),
            },
        },
        server: {
            port: process.env.VITE_DEV_PORT ? parseInt(process.env.VITE_DEV_PORT) : 5000,
        },
        build: {
            target: 'esnext',
            outDir: 'build/web',
            minify: false
        },
    }
})