import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {analyzePalmWithGemini, HastRekhaApiError} from './server/hastRekhaService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({limit: '12mb'}));

  app.post('/api/hast-rekha', async (req, res) => {
    try {
      const {imageBase64, mimeType, userName} = req.body ?? {};
      const result = await analyzePalmWithGemini({
        imageBase64: typeof imageBase64 === 'string' ? imageBase64 : '',
        mimeType: typeof mimeType === 'string' ? mimeType : 'image/jpeg',
        userName: typeof userName === 'string' ? userName : undefined,
      });
      res.status(200).json(result);
    } catch (err: unknown) {
      if (err instanceof HastRekhaApiError) {
        res.status(err.status).json({error: err.message});
        return;
      }
      console.error('Unhandled /api/hast-rekha error:', err);
      res.status(500).json({
        error: 'हस्तरेखा विश्लेषण करने में समस्या आई। कृपया पुनः प्रयास करें।',
      });
    }
  });

  if (!isProd) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get(/^(?!\/api\/).*/, (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
