import { CAPTURE_SCRIPT } from "./capture";
import { ToolbarLoader } from "./Loader";

/**
 * WebX preview toolbar. Add once, as the first child of <body> in the root layout: `<WebxToolbar />`.
 * Only preview builds resolve `@webx/toolbar` to this file; production gets `off.tsx`.
 * The inline capture script runs while the HTML is parsed, before Next.js hydrates, so early errors are caught.
 */
export function WebxToolbar() {
  return (
    <>
      <script id="webx-capture" dangerouslySetInnerHTML={{ __html: CAPTURE_SCRIPT }} />
      <ToolbarLoader />
    </>
  );
}
