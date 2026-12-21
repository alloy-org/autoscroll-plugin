import { LINES_PER_PAGE, MINIMUM_STOP_SECONDS } from "constants/autoscroll";
import { anchorFromHeadingText, renderedLinesFromMarkdownLine, scrollStopsFromNote, secondsFromLineCount,
  urlFromScrollStop } from "autoscroll/scroll-stops";

describe("scrollStopsFromNote", () => {
  it("starts at the top and adds a stop per heading, using the host's anchors in order", () => {
    const markdown = "Intro line\n# First\nbody\n## Second heading\nmore";
    const sections = [{ heading: null }, { heading: { anchor: "First", level: 1, text: "First" } },
      { heading: { anchor: "Second_heading", level: 2, text: "Second heading" } }];
    const stops = scrollStopsFromNote(markdown, sections);
    expect(stops.map(stop => stop.kind)).toEqual(["top", "heading", "heading"]);
    expect(stops.map(stop => stop.anchor)).toEqual([undefined, "First", "Second_heading"]);
    expect(stops[0].lineCount).toBe(1);
    expect(stops[1].lineCount).toBe(2);
  });

  it("ignores headings inside code fences", () => {
    const stops = scrollStopsFromNote("```\n# not a heading\n```\n# Real", []);
    expect(stops.filter(stop => stop.kind === "heading").map(stop => stop.anchor)).toEqual(["Real"]);
  });

  it("makes a task a stop only when it is well below the stop before it", () => {
    const filler = Array.from({ length: LINES_PER_PAGE }, () => "a line").join("\n");
    const taskLine = '- [ ] Do it<!-- {"uuid":"task-1"} -->';
    const nearTask = scrollStopsFromNote(`${ taskLine }\n${ filler }`, []);
    const farTask = scrollStopsFromNote(`${ filler }\n${ taskLine }`, []);
    expect(nearTask.some(stop => stop.kind === "task")).toBe(false);
    expect(farTask.find(stop => stop.kind === "task").taskUUID).toBe("task-1");
  });
});

describe("renderedLinesFromMarkdownLine", () => {
  it("wraps long lines, counts images large, and halves blank lines", () => {
    expect(renderedLinesFromMarkdownLine("x".repeat(200))).toBe(3);
    expect(renderedLinesFromMarkdownLine("![pic](https://example.com/a.png)")).toBe(12);
    expect(renderedLinesFromMarkdownLine("")).toBe(0.5);
    expect(renderedLinesFromMarkdownLine("[link text](https://example.com/very/long/url)")).toBe(1);
  });
});

describe("secondsFromLineCount", () => {
  it("scales with the page rate and never drops below the minimum", () => {
    expect(secondsFromLineCount(LINES_PER_PAGE, 30)).toBe(30);
    expect(secondsFromLineCount(LINES_PER_PAGE / 2, 30)).toBe(15);
    expect(secondsFromLineCount(0, 30)).toBe(MINIMUM_STOP_SECONDS);
  });
});

describe("urlFromScrollStop", () => {
  const noteURL = "https://www.amplenote.com/notes/abc#Old";
  it("builds heading, task and top URLs from the bare note URL", () => {
    expect(urlFromScrollStop(noteURL, { anchor: "New_one", kind: "heading" })).toBe("https://www.amplenote.com/notes/abc#New_one");
    expect(urlFromScrollStop(noteURL, { kind: "task", taskUUID: "t 1" }))
      .toBe("https://www.amplenote.com/notes/abc?highlightTaskUUID=t%201");
    expect(urlFromScrollStop(noteURL, { kind: "top" })).toBe("https://www.amplenote.com/notes/abc");
  });
  it("derives a fallback anchor from heading text", () => {
    expect(anchorFromHeadingText(" Two words ")).toBe("Two_words");
  });
});
