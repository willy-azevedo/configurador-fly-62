import {defineConfig} from 'vite'
export default defineConfig({base:'./',publicDir:'publico',build:{outDir:'dist',chunkSizeWarningLimit:1500},server:{port:8470,host:'127.0.0.1'},preview:{port:8470,host:'127.0.0.1'}})
