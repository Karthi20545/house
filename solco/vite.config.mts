import {defineConfig} from 'vite'
import tailwind from '@tailwindcss/vite'
export default defineConfig({
  plugins:[tailwind()], define:{"process.env.NODE_ENV":JSON.stringify("production")},
  build:{lib:{entry:'app.tsx',name:'Aureva',formats:['iife'],fileName:()=> 'villa.js',cssFileName:'villa'},outDir:'bundle',emptyOutDir:false}
})







