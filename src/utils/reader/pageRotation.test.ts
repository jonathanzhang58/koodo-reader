import { describe, expect, it } from "vitest";
import {
  getPageInsets,
  getPopupPosition,
  getSidewaysPageBox,
  rotatePage,
  rotateRect,
} from "./pageRotation";

const base = {
  windowWidth: 1000,
  windowHeight: 600,
  insets: { top: 40, bottom: 40 },
  leftPanel: 0,
  rightPanel: 0,
  readerMode: "single",
  scale: 1,
  isFitPage: false,
  margin: 0,
  getValidWidth: (limit: number) => limit,
};

describe("pageRotation", () => {
  it("wraps in both directions", () => {
    expect(rotatePage(270, 90)).toBe(0);
    expect(rotatePage(0, -90)).toBe(270);
  });

  it("frees each strip only when hidden and no border is drawn", () => {
    expect(getPageInsets(false, false, false)).toEqual({ top: 40, bottom: 40 });
    expect(getPageInsets(true, false, false)).toEqual({ top: 0, bottom: 40 });
    expect(getPageInsets(true, true, false)).toEqual({ top: 0, bottom: 0 });
    expect(getPageInsets(true, true, true)).toEqual({ top: 40, bottom: 40 });
  });

  it("swaps dimensions and stays centered in the free area", () => {
    const box = getSidewaysPageBox({ ...base, leftPanel: 300 });
    expect(box.width).toBe(520);
    expect(box.height).toBe(594);
    expect(box.left + box.width / 2).toBe(650);
    expect(box.top + box.height / 2).toBe(300);
  });

  it("shrinks with zoom but never outgrows the window", () => {
    expect(getSidewaysPageBox({ ...base, scale: 0.5 }).width).toBe(260);
    expect(getSidewaysPageBox({ ...base, scale: 3 }).width).toBe(520);
  });

  it("maps page corners to the matching window corners", () => {
    const page = { left: 100, top: 50, width: 400, height: 200 };
    const corner = { left: 0, top: 0, width: 20, height: 10 };
    expect(rotateRect(corner, page, 0)).toEqual({
      left: 100,
      top: 50,
      width: 20,
      height: 10,
    });
    expect(rotateRect(corner, page, 90)).toEqual({
      left: 490,
      top: 50,
      width: 10,
      height: 20,
    });
    expect(rotateRect(corner, page, 180)).toEqual({
      left: 480,
      top: 240,
      width: 20,
      height: 10,
    });
    expect(rotateRect(corner, page, 270)).toEqual({
      left: 100,
      top: 230,
      width: 10,
      height: 20,
    });
  });

  it("puts popups below, else above, always inside the window", () => {
    const popup = { width: 252, height: 141 };
    const view = { width: 1000, height: 600 };
    const at = (left: number, top: number) =>
      getPopupPosition({ left, top, width: 20, height: 20 }, popup, view);
    expect(at(490, 100)).toEqual({ posX: 374, posY: 136 });
    expect(at(490, 500)).toEqual({ posX: 374, posY: 343 });
    expect(at(0, 100).posX).toBe(16);
    expect(at(990, 100).posX).toBe(732);
  });
});
