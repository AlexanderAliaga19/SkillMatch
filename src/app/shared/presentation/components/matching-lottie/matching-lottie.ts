/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

import { isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  OnDestroy,
  PLATFORM_ID,
  ViewChild,
  inject
} from '@angular/core';

import type { DotLottie } from '@lottiefiles/dotlottie-web';

/**
 * Premium matching animation surface.
 *
 * @remarks
 * It can render a real dotLottie/Lottie asset when `src` is provided. Without
 * an asset, it shows a CSS fallback so the landing page still feels animated.
 */
@Component({
  selector: 'app-matching-lottie',
  standalone: true,
  templateUrl: './matching-lottie.html',
  styleUrl: './matching-lottie.css'
})
export class MatchingLottie implements AfterViewInit, OnDestroy {
  @Input() src = '';

  @ViewChild('canvas')
  private readonly canvas?: ElementRef<HTMLCanvasElement>;

  private readonly platformId = inject(PLATFORM_ID);
  private dotLottie?: DotLottie;

  protected hasSource(): boolean {
    return this.src.trim().length > 0;
  }

  ngAfterViewInit(): void {
    void this.renderAnimation();
  }

  ngOnDestroy(): void {
    this.dotLottie?.destroy();
  }

  private async renderAnimation(): Promise<void> {
    if (!isPlatformBrowser(this.platformId) || !this.hasSource() || !this.canvas) {
      return;
    }

    const { DotLottie } = await import('@lottiefiles/dotlottie-web');

    this.dotLottie = new DotLottie({
      autoplay: true,
      loop: true,
      canvas: this.canvas.nativeElement,
      src: this.src,
      backgroundColor: 'transparent',
      renderConfig: {
        autoResize: true
      }
    });
  }
}
