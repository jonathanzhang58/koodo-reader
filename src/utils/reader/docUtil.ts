import Book from "../../models/Book";
import { isPaginatedBook } from "../common";

export const getOuterDoc = () => {
  let pageArea = document.getElementById("page-area");

  if (!pageArea) return null;
  let iframe = pageArea.getElementsByTagName("iframe")[0];
  if (!iframe) return null;
  return iframe.contentDocument;
};

export const getIframeDoc = (book: Book) => {
  let doc = getOuterDoc();
  if (!doc) return [];
  if (isPaginatedBook(book)) {
    let subIframes = doc.querySelectorAll("iframe");
    return [
      doc,
      ...Array.from(subIframes).map((subIframe) => {
        let subDoc = subIframe.contentDocument;
        return subDoc;
      }),
    ];
  } else {
    return [doc];
  }
};
// 分页格式每页一个子 iframe（id 以页码结尾），其余格式只有一个文档
export const getChapterDoc = (book: Book, chapterDocIndex: number) => {
  let docs = getIframeDoc(book);
  if (!isPaginatedBook(book)) return docs[0];
  return docs.find((doc) => {
    let id = doc?.defaultView?.frameElement?.getAttribute("id") || "";
    return id && parseInt(id.split("-").reverse()[0]) === chapterDocIndex;
  });
};
export const getIframeWin = () => {
  let pageArea = document.getElementById("page-area");
  if (!pageArea) return null;
  let iframe = pageArea.getElementsByTagName("iframe")[0];
  if (!iframe) return null;
  return iframe;
};
