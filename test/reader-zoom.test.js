import { ZOOM_LEVELS, ZOOM_STORAGE_KEY } from "constants/autoscroll";
import { steppedZoomLevel, storedZoomLevel, storeZoomLevel, zoomPercentLabel } from "embed/reader-zoom";

describe("reader zoom", () => {
  beforeEach(() => window.localStorage.clear());

  it("steps in and out through the zoom levels", () => {
    expect(steppedZoomLevel(1, 1)).toBe(1.1);
    expect(steppedZoomLevel(1, -1)).toBe(0.9);
    expect(steppedZoomLevel(0.95, -1)).toBe(0.9);
  });

  it("holds at the smallest and largest zoom", () => {
    expect(steppedZoomLevel(ZOOM_LEVELS[0], -1)).toBe(ZOOM_LEVELS[0]);
    expect(steppedZoomLevel(ZOOM_LEVELS[ZOOM_LEVELS.length - 1], 1)).toBe(ZOOM_LEVELS[ZOOM_LEVELS.length - 1]);
  });

  it("remembers a zoom, and ignores one that is not a zoom level", () => {
    expect(storedZoomLevel()).toBe(1);
    storeZoomLevel(0.8);
    expect(storedZoomLevel()).toBe(0.8);
    window.localStorage.setItem(ZOOM_STORAGE_KEY, "0.83");
    expect(storedZoomLevel()).toBe(1);
  });

  it("labels a zoom as a percentage", () => {
    expect(zoomPercentLabel(1.25)).toBe("125%");
  });
});
