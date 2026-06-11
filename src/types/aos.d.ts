/**
 * @author: Alexander Auden Aliaga Ocampo
 * codigo:U202417693
 */

declare module 'aos' {
  export interface AosOptions {
    once?: boolean;
    mirror?: boolean;
    duration?: number;
    easing?: string;
    offset?: number;
    delay?: number;
    anchorPlacement?: string;
    disable?: boolean | 'phone' | 'tablet' | 'mobile' | (() => boolean);
  }

  const aos: {
    init(options?: AosOptions): void;
    refresh(): void;
    refreshHard(): void;
  };

  export default aos;
}
