"use client";

import { useEffect } from "react";
import { captureAttributionFromUrl } from "@/lib/attribution";

/** 把 URL 上的 ?from=&video=&topic= 记入本次会话，投稿时一并入库 */
export function SourceCapture() {
  useEffect(() => {
    captureAttributionFromUrl(window.location.search);
  }, []);
  return null;
}
