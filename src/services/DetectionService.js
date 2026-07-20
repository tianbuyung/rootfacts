import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-backend-webgpu';
import { logError, isWebGPUSupported, validateModelMetadata } from '../utils/common.js';

const MODEL_URL = '/model/model.json';
const METADATA_URL = '/model/metadata.json';

export class DetectionService {
  constructor() {
    this.model = null;
    this.labels = [];
    this.config = null;
  }

  // TODO [Basic] Muat model dan metadata secara bersamaan, lalu simpan ke instance
  // TODO [Advance] Implementasikan strategi Backend Adaptive
  async loadModel() {
    const backends = isWebGPUSupported() ? ['webgpu', 'webgl', 'cpu'] : ['webgl', 'cpu'];

    for (const backendName of backends) {
      try {
        await tf.setBackend(backendName);
        await tf.ready();
        break;
      } catch (error) {
        logError(`Gagal menggunakan backend ${backendName}`, error);
      }
    }

    const [model, metadataResponse] = await Promise.all([
      tf.loadLayersModel(MODEL_URL),
      fetch(METADATA_URL),
    ]);

    const metadata = await metadataResponse.json();
    if (!validateModelMetadata(metadata)) {
      throw new Error('Metadata model tidak valid');
    }

    this.model = model;
    this.labels = metadata.labels;
    this.config = {
      backend: tf.getBackend(),
      imageSize: metadata.imageSize ?? 224,
    };

    tf.tidy(() => this.model.predict(tf.zeros([1, this.config.imageSize, this.config.imageSize, 3])));
  }

  // TODO [Basic] Lakukan prediksi pada elemen gambar yang diberikan dan kembalikan hasilnya
  async predict(imageElement) {
    if (!this.isLoaded()) return null;

    const scores = tf.tidy(() => {
      const input = tf.browser.fromPixels(imageElement)
        .resizeNearestNeighbor([this.config.imageSize, this.config.imageSize])
        .toFloat()
        .div(127.5)
        .sub(1)
        .expandDims(0);

      return this.model.predict(input).dataSync();
    });

    let bestIndex = 0;
    for (let i = 1; i < scores.length; i++) {
      if (scores[i] > scores[bestIndex]) bestIndex = i;
    }

    const score = scores[bestIndex];
    return {
      className: this.labels[bestIndex],
      score,
      confidence: score * 100,
      isValid: true,
    };
  }

  // TODO [Basic] Periksa apakah model sudah dimuat dan siap digunakan
  isLoaded() {
    return this.model !== null && this.labels.length > 0;
  }
}
