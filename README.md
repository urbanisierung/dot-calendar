# `dot-calendar`

![GitHub repo size](https://img.shields.io/github/repo-size/urbanisierung/dot-calendar)
![GitHub contributors](https://img.shields.io/github/contributors/urbanisierung/dot-calendar)
![GitHub stars](https://img.shields.io/github/stars/urbanisierung/dot-calendar?style=social)
![GitHub forks](https://img.shields.io/github/forks/urbanisierung/dot-calendar?style=social)
![Twitter Follow](https://img.shields.io/twitter/follow/urbanisierung?style=social)

`dot-calendar` is a tool that allows anyone who loves dot calendars to create their own versions of the calendar.

![contemporary-and-bold](./examples/contemporary-and-bold.png)

The project was born because I like to have a physical calendar in addition to my digital calendar, where I can see at a glance what is scheduled and when. By chance I came across the [dot calendar style](https://www.dot-on.de/en) and decided that I would like to have my own version of it. To avoid having to create a new vector graphic every year, I solved it programmatically.

![artsy-and-creative](./examples/artsy-and-creative.png)

## Prerequisites

Before you begin, ensure you have met the following requirements:

- You have installed node.

That's it ;) Admittedly, I didn't test the project on Windows, but it runs fine on Ubuntu and Mac.

## Using `dot-calendar`

Install all dependencies with

```bash
npm install
```

For a quick start, there are sample configurations in the `config` directory, such as [contemporary-and-bold.json](./config/contemporary-and-bold.json).

To create calendars from the sample configurations simply run the following command:

```bash
npm run start
```

The results are written to `generated`.

## Designs

A config with a `design` key renders one of the poster designs as a 300 dpi PNG and as a vector PDF, both in A3 landscape. The colors are in the `palette` and `monthColors` of the config.

| Design | What it is |
| --- | --- |
| [`riso`](./config/riso.json) | The classic columns with three dots per day, in three spot colors |
| [`spirale`](./config/spirale.json) | The whole year as one spiral, with lists of all dates |
| [`raster`](./config/raster.json) | One line per month, aligned by weekday |
| [`farbfelder`](./config/farbfelder.json) | Twelve color fields with a month grid each |

![riso](./examples/riso.png)
![spirale](./examples/spirale.png)
![raster](./examples/raster.png)
![farbfelder](./examples/farbfelder.png)

The names in these examples are made up, see [config/example-flags](./config/example-flags). The fonts in `assets/fonts` are licensed under the SIL Open Font License.

## Birthdays and other personal flags

Personal flags do not belong in this repository. Put them in `config/private-flags`, which git ignores, or point to other folders:

```bash
PRIVATE_FLAGS=../dot-calendar-flags/birthdays npm run start
```

`name` and `since` (the birth year) are optional. The poster designs use them to show full names and ages. Flags of type `birthday` are highlighted as family, `birthday2` is for everybody else.

## Config Creator

```bash
# add the school holidays of the year to ./src/utils/config-creator.ts first
npm run generate:config -- 2027
```

This writes the public and school holidays of Baden-Württemberg to `config/flags-<year>`. The public holidays are calculated. To render another year, also change `YEAR` in `src/index.ts`.

## Customizations

It is easy to create your own versions of the calendar. All you have to do is make some configurations.

The basis is a `config.json`, in which color information, number of columns, year, distances etc. are configured. The interface is [here](./src/dot-calendar/DotCalendarProperties.type.ts).

Example:

```json
{
  "title": "contemporary-and-bold",
  "year": 2020,
  "language": "DE",
  "weekendColor": "#4E4E50",
  "general": {
    "width": 4961,
    "height": 3508,
    "textDistance": 100,
    "widthBuffer": 100,
    "bgColor": "#1A1A1D",
    "textFont": "Helvetica",
    "textColor": "#FFFFFF"
  },
  "dots": {
    "distanceBetweenCirclesX": 5,
    "distanceBetweenCirclesY": 5,
    "columns": 3,
    "dotStrikeColor": "#950740",
    "dotLineWidth": 10
  }
}
```

In addition to the basic information, dots can be marked with colors. This is useful for school holidays, bank holidays, birthdays, etc. that are already known in advance. For this purpose `*.flag.json` files are configured. The payload is very simple - just use the examples if necessary.

In summary: create your configuration file, follow the instructions in `index.ts` and run `npm run start` to get your own calendar. Have fun!

Here is an example with 5 instead of 3 columns per month and adjusted distances for the year _2099_. This can be done by simply changing the `columns` and `distanceBetweenCirclesY` values.

![cool-and-fresh](./examples/cool-and-fresh-customized.png)

## Contributing to `dot-calendar`

To contribute to `dot-calendar`, follow these steps:

1. Fork this repository.
2. Create a branch: `git checkout -b <branch_name>`.
3. Make your changes and commit them: `git commit -m '<commit_message>'`
4. Push to the original branch: `git push origin urbanisierung/dot-calendar`
5. Create the pull request.

Alternatively see the GitHub documentation on [creating a pull request](https://help.github.com/en/github/collaborating-with-issues-and-pull-requests/creating-a-pull-request).

## Contact

If you want to contact me you can reach me at [adam.urban@gmail.com](mailto:adamurban@gmail.com).

## License

This project uses the following license: [MIT](./MIT.md).
