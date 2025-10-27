import { globalStyle } from "@vanilla-extract/css";

globalStyle("#nprogress .bar", {
	background: "var(--colors-palette-primary-default)",
	boxShadow: `0 0 2px var(--colors-palette-primary-default)`,
});

globalStyle("#nprogress .peg", {
	boxShadow: `0 0 10px var(--colors-palette-primary-default), 0 0 5px var(--colors-palette-primary-default)`,
});
