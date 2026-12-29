import "dotenv/config";
import * as fs from "fs";
import { DesignCalendar } from "./designs/DesignCalendar";
import { DesignProperties } from "./designs/DesignProperties.type";
import { DotCalendar } from "./dot-calendar/DotCalendar";
import { ConfigLoader } from "./utils/config.loader";
import { v4 } from "uuid";
import { DotCalendarProperties } from "./dot-calendar/DotCalendarProperties.type";
import { Colors } from "./utils/colors";
import { Utils } from "./utils/utils";

const YEAR = 2027;
const CONFIG_DIR = `${__dirname}/../config`;
const OUTPUT_DIR = `${__dirname}/../generated`;

/**
 * Personal flags such as birthdays stay out of this repository. They are read from
 * PRIVATE_FLAGS (several folders separated by ","), or else from config/private-flags.
 */
function privateFlagPaths(): string[] {
  if (process.env.PRIVATE_FLAGS) {
    return process.env.PRIVATE_FLAGS.split(",");
  }
  const defaultPath = `${CONFIG_DIR}/private-flags`;
  return fs.existsSync(defaultPath) ? [defaultPath] : [];
}

function renderFromConfig() {
  const configLoader = new ConfigLoader();
  const configs = [
    "riso.json",
    "spirale.json",
    "raster.json",
    "farbfelder.json",
    "classic-white.json",
    "contemporary-and-bold.json",
    "cool-and-fresh.json",
    "artsy-and-creative.json",
    "cool-and-fresh-customized.json",
    "kawaii.json",
    "gray-champion.json",
  ];
  const flagPaths = [`${CONFIG_DIR}/flags-${YEAR}`, ...privateFlagPaths()];
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  configs.forEach((configFileName) => {
    const config: any = configLoader.readConfigWithFlags(
      `${CONFIG_DIR}/${configFileName}`,
      ...flagPaths
    );
    config.year = YEAR;
    if (config.design) {
      new DesignCalendar(config as DesignProperties).save(OUTPUT_DIR);
    } else {
      new DotCalendar(config).create().save(`/../../generated/${config.title}.png`);
    }
  });
}

function renderWithColors(colorScheme: string[]) {
  let random = Utils.random(0, colorScheme.length);
  const weekendColor = colorScheme[random];
  colorScheme = colorScheme.filter((color) => color !== colorScheme[random]);

  random = Utils.random(0, colorScheme.length);
  const bgColor = colorScheme[random];
  colorScheme = colorScheme.filter((color) => color !== colorScheme[random]);

  random = Utils.random(0, colorScheme.length);
  const textColor = colorScheme[random];
  colorScheme = colorScheme.filter((color) => color !== colorScheme[random]);

  random = Utils.random(0, colorScheme.length);
  const dotStrikeColor = colorScheme[random];
  colorScheme = colorScheme.filter((color) => color !== colorScheme[random]);

  const prop: DotCalendarProperties = {
    title: v4(),
    year: YEAR,
    language: "DE",
    weekendColor,
    general: {
      width: 4961,
      height: 3508,
      textDistance: 100,
      widthBuffer: 100,
      bgColor,
      textFont: "Helvetica",
      textColor,
    },
    dots: {
      distanceBetweenCirclesX: 5,
      distanceBetweenCirclesY: 5,
      columns: 3,
      dotStrikeColor,
      dotLineWidth: 10,
    },
  };
  const dotCalendar = new DotCalendar(prop);
  dotCalendar.create().save(`/../../generated/random/${prop.title}.png`);
}

function generateRandomCalendars(iterations: number) {
  let colors = Colors.colors;
  for (let i = 0; i < iterations; i++) {
    console.log(`running iteration ${i}`);
    const random = Utils.random(0, colors.length);
    if (colors[random]) {
      renderWithColors(colors[random]);
      colors = colors.filter((color) => color !== colors[random]);
    }
  }
}

renderFromConfig();
// generateRandomCalendars(100);
