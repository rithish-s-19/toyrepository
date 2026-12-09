import sanitizeHtml from "sanitize-html";

function sanitizeOutput(output) {
  return sanitizeHtml(output, {
    allowedTags: [],
    allowedAttributes: {}
  }).trim();
}

export default sanitizeOutput;
