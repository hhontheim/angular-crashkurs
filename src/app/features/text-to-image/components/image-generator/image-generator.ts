import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TextToImageService } from '../../services/text-to-image';

/**
 * Image Generator Component
 *
 * Hauptseite für das Text-to-Image API Feature
 * Ermöglicht Bildgenerierung aus Textbeschreibungen mittels KI
 */
@Component({
  selector: 'app-image-generator',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './image-generator.html',
  styleUrl: './image-generator.css',
})
export class ImageGenerator {
  private fb = inject(FormBuilder);
  protected service = inject(TextToImageService);

  // UI state
  protected advanced = signal(false);

  // Form setup
  protected form = this.fb.group({
    prompt: ['', [Validators.required, Validators.minLength(3)]],
    mode: ['quick' as 'quick' | 'pro' | 'ghibli' | 'custom'],
    size: ['1:1' as '1:1' | '4:3' | '16:9' | '9:16'],
    steps: [50],
    guidance: [7.5]
  });

  // Derived values
  protected isGenerating = computed(() => this.service.loading());
  protected errorMsg = computed(() => this.service.error());
  protected imageUrl = computed(() => this.service.generatedImageUrl());

  protected sizeOptions = [
    { label: 'Quadrat (1:1)', value: '1:1' },
    { label: 'Breit (16:9)', value: '16:9' },
    { label: 'Klassisch (4:3)', value: '4:3' },
    { label: 'Hochformat (9:16)', value: '9:16' }
  ] as const;

  protected modeOptions = [
    { label: 'Schnell', value: 'quick' },
    { label: 'Ghibli-Stil', value: 'ghibli' },
    { label: 'Pro', value: 'pro' },
    { label: 'Benutzerdefiniert', value: 'custom' }
  ] as const;

  protected toggleAdvanced() {
    this.advanced.update(v => !v);
    if (this.advanced()) {
      this.form.patchValue({ mode: 'custom' });
    }
  }

  protected reset() {
    this.service.resetState();
    this.form.reset({ prompt: '', mode: 'quick', size: '1:1', steps: 50, guidance: 7.5 });
    this.advanced.set(false);
  }

  protected generate() {
    if (this.form.invalid) return;
    const { prompt, mode } = this.form.value;
    if (!prompt) return;

    if (mode === 'ghibli') {
      this.service.generateGhibliImage(prompt).subscribe();
      return;
    }

    if (mode === 'custom') {
      const { width, height } = this.mapSizeToDimensions(this.form.value.size!);
      const steps = this.form.value.steps ?? 50;
      const guidance = this.form.value.guidance ?? 7.5;
      this.service.generateImageCustom(prompt, { width, height, num_inference_steps: steps, guidance_scale: guidance }).subscribe();
      return;
    }

    if (mode === 'pro') {
      this.service.generateImagePro(prompt).subscribe();
      return;
    }

    // default quick
    this.service.generateImageQuick(prompt).subscribe();
  }

  protected quick() {
    const prompt = this.form.value.prompt?.trim();
    if (!prompt) return;
    this.form.patchValue({ mode: 'quick' });
    this.service.generateImageQuick(prompt).subscribe();
  }

  protected pro() {
    const prompt = this.form.value.prompt?.trim();
    if (!prompt) return;
    this.form.patchValue({ mode: 'pro' });
    this.service.generateImagePro(prompt).subscribe();
  }

  protected ghibli() {
    const prompt = this.form.value.prompt?.trim();
    if (!prompt) return;
    this.form.patchValue({ mode: 'ghibli' });
    this.service.generateGhibliImage(prompt).subscribe();
  }

  private mapSizeToDimensions(size: '1:1' | '4:3' | '16:9' | '9:16') {
    // Basisbreite für moderate Qualität
    const base = 768;
    switch (size) {
      case '4:3':
        return { width: base, height: Math.round((3 / 4) * base) };
      case '16:9':
        return { width: base, height: Math.round((9 / 16) * base) };
      case '9:16':
        return { width: Math.round((9 / 16) * base), height: base };
      case '1:1':
      default:
        return { width: base, height: base };
    }
  }
}
