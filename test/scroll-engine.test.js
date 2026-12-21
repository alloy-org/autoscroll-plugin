import { MAXIMUM_FRAME_MILLISECONDS, nextScrollFrame, pixelsPerSecondFromRate, progressFromScroll, remainingTimeLabel,
  steppedSecondsPerPage
} from "embed/scroll-engine";

describe("nextScrollFrame", () => {
  const base = { actualScrollY: 0, elapsedMilliseconds: 50, maximumScrollY: 1000, pixelsPerSecond: 20, position: 0 };

  it("accumulates fractional movement the browser would round away", () => {
    let frame = { position: 0 };
    for (let index = 0; index < 10; index++) {
      frame = nextScrollFrame({ ...base, actualScrollY: Math.round(frame.position), position: frame.position });
    }
    expect(frame.position).toBeCloseTo(10);
  });

  it("continues from where the user scrolled by hand", () => {
    expect(nextScrollFrame({ ...base, actualScrollY: 500, position: 10 }).position).toBeCloseTo(501);
  });

  it("caps a long frame and stops at the bottom", () => {
    expect(nextScrollFrame({ ...base, elapsedMilliseconds: 60000 }).position).toBeCloseTo(20 * MAXIMUM_FRAME_MILLISECONDS / 1000);
    expect(nextScrollFrame({ ...base, actualScrollY: 999.5, position: 999.5 })).toEqual({ atEnd: true, position: 1000 });
  });

  it("treats a note shorter than the screen as already at its end", () => {
    expect(nextScrollFrame({ ...base, maximumScrollY: -200 })).toEqual({ atEnd: true, position: 0 });
  });
});

describe("rate helpers", () => {
  it("moves one viewport per page-time", () => {
    expect(pixelsPerSecondFromRate(900, 30)).toBe(30);
    expect(pixelsPerSecondFromRate(900, 0)).toBe(0);
  });
  it("reports progress and countdowns", () => {
    expect(progressFromScroll(250, 1000)).toBe(0.25);
    expect(progressFromScroll(0, 0)).toBe(1);
    expect(remainingTimeLabel(65000)).toBe("1:05");
    expect(remainingTimeLabel(-5)).toBe("0:00");
  });
  it("steps speed within range, faster meaning fewer seconds per page", () => {
    expect(steppedSecondsPerPage(30, 1)).toBe(24);
    expect(steppedSecondsPerPage(30, -1)).toBe(37.5);
    expect(steppedSecondsPerPage(2, 1)).toBe(2);
    expect(steppedSecondsPerPage(300, -1)).toBe(300);
  });
});
