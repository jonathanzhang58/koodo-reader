export type PageRotation = 0 | 90 | 180 | 270;

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

const FRAME_STRIP = 40;
// 与 getPageWidth 铺满模式的左右留白保持一致
const SIDE_SPACE = 106;

export const rotatePage = (rotation: PageRotation, step: 90 | -90) =>
  ((rotation + step + 360) % 360) as PageRotation;

export const isSideways = (rotation: PageRotation) => rotation % 180 !== 0;

// 页边框画在页眉页脚的留白里，显示边框时必须保留留白
export const getPageInsets = (
  isHideHeader: boolean,
  isHideFooter: boolean,
  isShowPageBorder: boolean
) => ({
  top: isHideHeader && !isShowPageBorder ? 0 : FRAME_STRIP,
  bottom: isHideFooter && !isShowPageBorder ? 0 : FRAME_STRIP,
});

// 横置时页面旋转前的布局盒子：宽高互换，且与可用区域同中心
export const getSidewaysPageBox = (options: {
  windowWidth: number;
  windowHeight: number;
  insets: { top: number; bottom: number };
  leftPanel: number;
  rightPanel: number;
  readerMode: string;
  scale: number;
  isFitPage: boolean;
  margin: number;
  getValidWidth: (limit: number) => number;
}): Box => {
  const { insets, leftPanel, rightPanel, windowWidth, windowHeight } = options;
  const visualWidth = Math.max(
    windowWidth - leftPanel - rightPanel - SIDE_SPACE,
    1
  );
  const visualHeight = windowHeight - insets.top - insets.bottom;
  // 超出窗口的部分无法滚动到，因此放大时按窗口高度封顶
  const limit =
    options.readerMode === "double"
      ? visualHeight - 2 * options.margin
      : options.isFitPage
        ? visualHeight
        : visualHeight * Math.min(Math.abs(options.scale) || 1, 1);
  const width = options.getValidWidth(Math.max(Math.floor(limit), 1));
  const centerX = leftPanel + (windowWidth - leftPanel - rightPanel) / 2;
  const centerY = insets.top + visualHeight / 2;
  return {
    left: centerX - width / 2,
    top: centerY - visualWidth / 2,
    width,
    height: visualWidth,
  };
};

// 把页面局部坐标（旋转前）换算为窗口坐标；page 为旋转后页面在窗口中的外接矩形
export const rotateRect = (
  rect: Box,
  page: Box,
  rotation: PageRotation
): Box => {
  switch (rotation) {
    case 90:
      return {
        left: page.left + page.width - rect.top - rect.height,
        top: page.top + rect.left,
        width: rect.height,
        height: rect.width,
      };
    case 180:
      return {
        left: page.left + page.width - rect.left - rect.width,
        top: page.top + page.height - rect.top - rect.height,
        width: rect.width,
        height: rect.height,
      };
    case 270:
      return {
        left: page.left + rect.top,
        top: page.top + page.height - rect.left - rect.width,
        width: rect.height,
        height: rect.width,
      };
    default:
      return {
        left: page.left + rect.left,
        top: page.top + rect.top,
        width: rect.width,
        height: rect.height,
      };
  }
};

// 把书籍 iframe（可能嵌套）内的矩形换算为窗口坐标
export const getRectInWindow = (
  rect: Box,
  doc: Document,
  rotation: PageRotation
): Box | null => {
  const pageArea = document.getElementById("page-area");
  if (!pageArea) return null;
  let { left, top } = rect;
  let frame = doc.defaultView?.frameElement as HTMLElement | null | undefined;
  while (frame && frame.ownerDocument !== document) {
    const frameRect = frame.getBoundingClientRect();
    left += frameRect.left;
    top += frameRect.top;
    frame = frame.ownerDocument.defaultView?.frameElement as HTMLElement | null;
  }
  if (!frame) return null;
  // 最外层 iframe 的 getBoundingClientRect 已包含旋转，改用布局偏移
  left += frame.offsetLeft - pageArea.scrollLeft;
  top += frame.offsetTop - pageArea.scrollTop;
  return rotateRect(
    { left, top, width: rect.width, height: rect.height },
    pageArea.getBoundingClientRect(),
    rotation
  );
};

// 弹窗优先放在选区下方，放不下则放上方，最后收进窗口内
export const getPopupPosition = (
  rect: Box,
  popup: { width: number; height: number },
  view: { width: number; height: number }
) => {
  const gap = 16;
  const below = rect.top + rect.height + gap;
  const posY =
    below + popup.height <= view.height - gap
      ? below
      : rect.top - popup.height - gap;
  const posX = rect.left + rect.width / 2 - popup.width / 2;
  const clamp = (value: number, max: number) =>
    Math.max(gap, Math.min(value, max - gap));
  return {
    posX: clamp(posX, view.width - popup.width),
    posY: clamp(posY, view.height - popup.height),
  };
};
