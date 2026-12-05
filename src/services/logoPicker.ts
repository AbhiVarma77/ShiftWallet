import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

import { DomainError } from './errors';

/** Logos are stored inline (as a small data URI) so they sync with the job row — no separate file storage. */
const LOGO_SIZE = 192;
const MAX_LOGO_CHARS = 150_000;

/**
 * Let the user pick an image and return it as a small square JPEG data URI,
 * or null if they cancelled.
 */
export async function pickCompanyLogo(): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 1,
  });
  if (result.canceled || !result.assets?.[0]) return null;

  const asset = result.assets[0];
  const side = Math.min(asset.width || LOGO_SIZE, asset.height || LOGO_SIZE);
  const ctx = ImageManipulator.manipulate(asset.uri);
  // If the platform skipped cropping (e.g. web), take the centre square ourselves.
  if (asset.width && asset.height && asset.width !== asset.height) {
    ctx.crop({ originX: (asset.width - side) / 2, originY: (asset.height - side) / 2, width: side, height: side });
  }
  ctx.resize({ width: LOGO_SIZE, height: LOGO_SIZE });
  const image = await ctx.renderAsync();
  const saved = await image.saveAsync({ base64: true, compress: 0.8, format: SaveFormat.JPEG });
  if (!saved.base64) throw new DomainError('LOGO_FAILED', 'Could not read that image. Try another one.');

  const uri = `data:image/jpeg;base64,${saved.base64}`;
  if (uri.length > MAX_LOGO_CHARS) throw new DomainError('LOGO_TOO_LARGE', 'That image is too large. Try a simpler logo.');
  return uri;
}
