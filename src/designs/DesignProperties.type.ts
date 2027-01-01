import { DotFlag } from "../dot-calendar/DotCalendarProperties.type";

export type DesignName = "riso" | "spirale" | "raster" | "farbfelder";

/** Config of a poster design. `design` picks the layout, `palette` its colours. */
export interface DesignProperties {
  title: string;
  design: DesignName;
  year: number;
  language: string;
  /** Pixels at 300 dpi. The layouts are drawn for A3 landscape: 4961 x 3508. */
  width: number;
  height: number;
  palette: Record<string, string>;
  monthColors?: string[];
  flags?: DotFlag[];
}
