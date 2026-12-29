import * as cnvs from "canvas";

const FONT_DIR = `${__dirname}/../../assets/fonts`;
const FONTS: [string, string, string][] = [
  ["Gabarito-Bold", "Gabarito", "700"],
  ["Gabarito-Medium", "Gabarito", "500"],
  ["Jost-Light", "Jost", "300"],
  ["Jost-Medium", "Jost", "500"],
  ["Archivo-ExtraBold", "Archivo", "800"],
  ["ArchivoNarrow-SemiBold", "Archivo Narrow", "600"],
  ["Fredoka-SemiBold", "Fredoka", "600"],
  ["Fredoka-Medium", "Fredoka", "500"],
];

let registered = false;
/** Has to run before the first canvas is created. */
export function registerFonts() {
  if (registered) return;
  registered = true;
  for (const [file, family, weight] of FONTS) {
    cnvs.registerFont(`${FONT_DIR}/${file}.ttf`, { family, weight });
  }
}

export interface TextOptions {
  font: string;
  size: number;
  color: string;
  align?: "left" | "center" | "right";
  /** The text shrinks until it fits. */
  maxWidth?: number;
  /** Centre the text on y instead of putting its baseline there. */
  middle?: boolean;
}

/** Small drawing helpers shared by all designs. */
export class Pen {
  constructor(public ctx: any) {}

  rect(x: number, y: number, w: number, h: number, color: string) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x, y, w, h);
  }

  dot(x: number, y: number, r: number, fill?: string, stroke?: string, lineWidth = 4) {
    this.ctx.beginPath();
    this.ctx.arc(x, y, r, 0, Math.PI * 2);
    this.paint(fill, stroke, lineWidth);
  }

  /** A bar with round ends. */
  capsule(x: number, y: number, w: number, h: number, fill?: string, stroke?: string, lineWidth = 4) {
    const r = Math.min(w, h) / 2;
    this.ctx.beginPath();
    this.ctx.moveTo(x + r, y);
    this.ctx.arcTo(x + w, y, x + w, y + h, r);
    this.ctx.arcTo(x + w, y + h, x, y + h, r);
    this.ctx.arcTo(x, y + h, x, y, r);
    this.ctx.arcTo(x, y, x + w, y, r);
    this.ctx.closePath();
    this.paint(fill, stroke, lineWidth);
  }

  /** A flower-shaped badge. */
  flower(x: number, y: number, r: number, fill: string, petals = 10) {
    const steps = 180;
    this.ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const rr = r * (0.93 + 0.07 * Math.cos(a * petals));
      this.ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    this.ctx.closePath();
    this.paint(fill);
  }

  /** Draws the text and returns its width. */
  text(value: string | number, x: number, y: number, o: TextOptions): number {
    const text = `${value}`;
    let size = o.size;
    this.ctx.font = this.font(o.font, size);
    let width = this.ctx.measureText(text).width;
    if (o.maxWidth && width > o.maxWidth) {
      size = (size * o.maxWidth) / width;
      this.ctx.font = this.font(o.font, size);
      width = this.ctx.measureText(text).width;
    }
    this.ctx.fillStyle = o.color;
    this.ctx.textAlign = "left";
    const left =
      o.align === "center" ? x - width / 2 : o.align === "right" ? x - width : x;
    // All fonts here have a cap height of about 0.7 em.
    this.ctx.fillText(text, left, o.middle ? y + size * 0.35 : y);
    return width;
  }

  private font(font: string, size: number) {
    const [weight, ...family] = font.split(" ");
    return `${weight} ${size}px "${family.join(" ")}"`;
  }

  private paint(fill?: string, stroke?: string, lineWidth = 4) {
    if (fill) {
      this.ctx.fillStyle = fill;
      this.ctx.fill();
    }
    if (stroke) {
      this.ctx.strokeStyle = stroke;
      this.ctx.lineWidth = lineWidth;
      this.ctx.stroke();
    }
  }
}

/** Mixes two hex colours; amount 0 gives a, 1 gives b. */
export function mix(a: string, b: string, amount: number): string {
  const channel = (hex: string, i: number) =>
    parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return (
    "#" +
    [0, 1, 2]
      .map((i) =>
        Math.round(channel(a, i) * (1 - amount) + channel(b, i) * amount)
          .toString(16)
          .padStart(2, "0")
      )
      .join("")
  );
}
