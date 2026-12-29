import {analyzePalmWithGemini, HastRekhaApiError} from '../server/hastRekhaService.ts';

interface VercelReq {
  method?: string;
  body?: {
    imageBase64?: string;
    mimeType?: string;
    userName?: string;
  };
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

export default async function handler(req: VercelReq, res: VercelRes) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({error: 'Only POST method is allowed.'});
    return;
  }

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
    console.error('Unhandled Vercel /api/hast-rekha error:', err);
    res.status(500).json({
      error: 'हस्तरेखा विश्लेषण करने में समस्या आई। कृपया पुनः प्रयास करें।',
    });
  }
}
