import textbookImg from '../assets/images/textbook_machine_work_1796096314166.jpg';
import arduinoImg from '../assets/images/arduino_sensor_kit_1796096314223.jpg';
import pufferImg from '../assets/images/campus_long_puffer_1796096314516.jpg';
import uniformImg from '../assets/images/aviation_uniform_set_1796096314758.jpg';
import type { ImageAssetKey } from '../types';

export const LISTING_IMAGES: Partial<Record<ImageAssetKey, string>> = {
  textbook: textbookImg,
  arduino: arduinoImg,
  puffer: pufferImg,
  uniform: uniformImg,
};

export function resolveListingImage(
  imageKey: ImageAssetKey,
  customImages?: string[]
): string | null {
  if (customImages && customImages.length > 0 && customImages[0]) {
    return customImages[0];
  }
  return LISTING_IMAGES[imageKey] ?? null;
}
