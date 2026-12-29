const LIQUID_TAG = /\{\{[\s\S]*?\}\}|\{%[\s\S]*?%\}/g;
const MSO_COMMENT = /<!--\[if[\s\S]*?<!\[endif\]-->/gi;
const HTML_COMMENT = /<!--[\s\S]*?-->/g;
const PREHEADER_BLOCK =
  /<div\b[^>]*style="[^"]*display:\s*none[^"]*"[^>]*>[\s\S]*?<\/div>/gi;
const TRACKING_PIXEL =
  /<img\b[^>]*(?:width=["']?1["']?[^>]*height=["']?1["']?|height=["']?1["']?[^>]*width=["']?1["']?)[^>]*>/gi;

const stripInboxOnlyCopy = (html: string) =>
  html
    .replace(
      /<p\b[^>]*>\s*Buy 3, Get 1 Free, while the sale lasts\. Prices in AUD and include GST\.<br>\s*You're receiving this because you subscribed to Hair Pinns emails\.\s*<\/p>/i,
      '<p style="margin:0 0 8px 0;font-family:\'Helvetica Neue\',Helvetica,Arial,sans-serif;font-size:13px;line-height:20px;color:#d9c8e3;">Buy 3, Get 1 Free, while the sale lasts. Prices in AUD and include GST.</p>',
    )
    .replace(
      /<p\b[^>]*>\s*(?:\{\{\s*unsubscribe_link\s*\}\})?\s*(?:&nbsp;|\u00a0|\s)*\|(?:&nbsp;|\u00a0|\s)*<a\b[^>]*href="https:\/\/hairpinns\.com\/privacy\/"[^>]*>Privacy policy<\/a>\s*<\/p>/i,
      '<p style="margin:0;font-family:\'Helvetica Neue\',Helvetica,Arial,sans-serif;font-size:13px;line-height:20px;color:#d9c8e3;"><a href="https://hairpinns.com/privacy/" style="color:#ffffff;text-decoration:underline;">Privacy policy</a></p>',
    )
    .replace(/You're receiving this because you subscribed to Hair Pinns emails\./gi, "")
    .replace(/\bUnsubscribe\b/gi, "");

export const extractOnlineEmailParts = (sourceHtml: string) => {
  const styleMatch = sourceHtml.match(/<style\b[^>]*>([\s\S]*?)<\/style>/i);
  const bodyMatch = sourceHtml.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  return {
    css: styleMatch?.[1]?.trim() ?? "",
    body: bodyMatch?.[1] ?? sourceHtml,
  };
};

export const prepareOnlineEmailHtml = (sourceHtml: string) => {
  const { body } = extractOnlineEmailParts(sourceHtml);
  let html = body;
  html = html.replace(/<!--\[if !mso\]><!-->/gi, "");
  html = html.replace(/<!--<!\[endif\]-->/gi, "");
  html = html.replace(/<!--\[if mso\]>[\s\S]*?<!\[endif\]-->/gi, "");
  html = html.replace(MSO_COMMENT, "");
  html = html.replace(HTML_COMMENT, "");
  html = html.replace(PREHEADER_BLOCK, "");
  html = html.replace(TRACKING_PIXEL, "");
  html = stripInboxOnlyCopy(html);
  html = html.replace(LIQUID_TAG, "");
  html = html.replace(/[ \t]+\|/g, " |");
  html = html.replace(/\|\s*\|/g, "|");
  return html.trim();
};
