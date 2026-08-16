import { v2 as cloudinary, type UploadApiResponse } from 'cloudinary';

const CLOUDINARY_FOLDER = 'inspecoes';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/** Envia um arquivo (em memória, vindo do multer) para o Cloudinary e devolve a URL pública (https). */
export function uploadImageToCloudinary(buffer: Buffer): Promise<UploadApiResponse> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: CLOUDINARY_FOLDER, resource_type: 'image' },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error('Falha desconhecida no upload para o Cloudinary.'));
          return;
        }
        resolve(result);
      },
    );
    stream.end(buffer);
  });
}

/**
 * Extrai o public_id de uma URL do Cloudinary (o identificador usado para
 * excluir a imagem depois). Formato típico:
 * https://res.cloudinary.com/<cloud>/image/upload/v169.../inspecoes/abc123.jpg
 * → public_id = "inspecoes/abc123"
 */
function extractPublicId(url: string): string | null {
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-zA-Z0-9]+(?:\?.*)?$/);
  return match ? match[1] : null;
}

export function isCloudinaryUrl(url: string): boolean {
  return url.includes('res.cloudinary.com');
}

/** Remove uma imagem do Cloudinary a partir da URL salva no item. Silenciosa se a URL não for reconhecida. */
export async function deleteImageFromCloudinary(url: string): Promise<void> {
  if (!isCloudinaryUrl(url)) return;
  const publicId = extractPublicId(url);
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
  } catch {
    // Já pode não existir mais no Cloudinary — segue sem erro.
  }
}
