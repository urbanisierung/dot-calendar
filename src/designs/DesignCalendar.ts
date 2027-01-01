import * as cnvs from "canvas";
import * as fs from "fs";
import * as path from "path";
import { I18N } from "../i18n/I18N";
import { DesignName, DesignProperties } from "./DesignProperties.type";
import { farbfelder } from "./farbfelder";
import { buildYear, Year } from "./model";
import { Pen, registerFonts } from "./Pen";
import { raster } from "./raster";
import { riso } from "./riso";
import { spirale } from "./spirale";

export interface DesignContext {
  pen: Pen;
  year: Year;
  labels: Record<string, string>;
  monthName: (month: number) => string;
  dayName: (dow: number) => string;
  width: number;
  height: number;
  palette: Record<string, string>;
  monthColors: string[];
}

const DESIGNS: Record<DesignName, (context: DesignContext) => void> = {
  riso,
  spirale,
  raster,
  farbfelder,
};

const DPI = 300;

export class DesignCalendar {
  private i18n = new I18N();
  private year: Year;

  constructor(private properties: DesignProperties) {
    registerFonts();
    this.i18n.load(properties.language);
    this.year = buildYear(properties.year, properties.flags);
  }

  /** Writes a PNG with 300 dpi and a vector PDF in the same print size. */
  public save(directory: string) {
    const { width, height, title } = this.properties;
    fs.mkdirSync(directory, { recursive: true });

    const png = cnvs.createCanvas(width, height);
    this.draw(png.getContext("2d"));
    const file = path.join(directory, title);
    fs.writeFileSync(`${file}.png`, png.toBuffer("image/png", { resolution: DPI }));

    // PDF units are points, 72 per inch
    const scale = 72 / DPI;
    const pdf = cnvs.createCanvas(width * scale, height * scale, "pdf");
    const ctx = pdf.getContext("2d");
    ctx.scale(scale, scale);
    this.draw(ctx);
    fs.writeFileSync(`${file}.pdf`, pdf.toBuffer("application/pdf"));
    console.log(`${title}: PNG and PDF created in ${directory}`);
  }

  private draw(ctx: any) {
    const { language, width, height, palette, monthColors, design } = this.properties;
    const store = this.i18n.get(language);
    DESIGNS[design]({
      pen: new Pen(ctx),
      year: this.year,
      labels: store.labels,
      monthName: (month) => store.months.get(month),
      dayName: (dow) => store.days.get(dow),
      width,
      height,
      palette,
      monthColors: monthColors || [],
    });
  }
}
