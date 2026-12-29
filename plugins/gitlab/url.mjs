// Adapted from zereight/gitlab-mcp v3.5.4 utils/url.ts (MIT, see LICENSE.zereight).
export function normalizeGitLabApiUrl(url) {
    if (!url) {
        throw new Error("Missing GitLab URL");
    }
    let normalizedUrl = url.trim();
    if (normalizedUrl.endsWith("/")) {
        normalizedUrl = normalizedUrl.slice(0, -1);
    }
    if (!normalizedUrl.endsWith("/api/v4")) {
        normalizedUrl = `${normalizedUrl}/api/v4`;
    }
    return normalizedUrl;
}

const DOT_SEGMENT_PATTERN = /(^|[\\/])\.\.?([\\/]|$)/;
/** A decoded value that starts with a path separator (absolute-path payload). */
const LEADING_SEPARATOR_PATTERN = /^[\\/]/;
/** NUL, newline and the other control characters: never valid in a path segment. */
// eslint-disable-next-line no-control-regex
const CONTROL_CHARACTER_PATTERN = /[\u0000-\u001f\u007f]/;
/**
 * How many times a value is percent-decoded before the checks run. A payload can be
 * encoded more than once ("%252E%252E%252Fuser" only becomes "../user" after two
 * decodes), so the checks run on the form the receiving server may eventually see.
 */
const MAX_DECODE_PASSES = 5;
const INVALID_SEGMENT_MESSAGE = "Cannot use value as a GitLab URL path segment: it is or decodes to a '.'/'..' path segment, " +
    "a control character such as NUL, or an absolute path";
const VALID_ESCAPE_PATTERN = /%[0-9a-fA-F]{2}/;
/**
 * Percent-decode a value until decoding stops changing it.
 *
 * Returns null when the value cannot be reduced to a form that can be validated:
 * a malformed escape next to a valid one, or more encoding layers than
 * {@link MAX_DECODE_PASSES}. A guard must not treat "could not inspect the value"
 * as "safe", so both cases are rejected by the callers rather than passed through.
 *
 * A `%` that starts no valid escape is a literal character instead: the value is
 * returned as it is and the encoder turns the sign into `%25`, so
 * `get_file_contents("report-100%.pdf")` keeps working. Only a value that mixes a
 * real escape with a broken one cannot be inspected, and that form is rejected.
 */
function decodeFully(value) {
    let current = value;
    for (let pass = 0; pass < MAX_DECODE_PASSES; pass++) {
        let decoded;
        try {
            decoded = decodeURIComponent(current);
        }
        catch {
            // Undecodable. With a valid escape left in it the value cannot be inspected
            // reliably (the escape may still hide a separator or a dot segment), so it
            // fails closed; without one every `%` is literal and `current` — already
            // decoded as far as it can be — is the form the server will see.
            return VALID_ESCAPE_PATTERN.test(current) ? null : current;
        }
        if (decoded === current) {
            return current;
        }
        current = decoded;
    }
    return null;
}

export function encodeGitLabPathSegment(value) {
    const segment = String(value);
    const decodedSegment = decodeFully(segment);
    if (decodedSegment === null ||
        DOT_SEGMENT_PATTERN.test(decodedSegment) ||
        LEADING_SEPARATOR_PATTERN.test(decodedSegment) ||
        CONTROL_CHARACTER_PATTERN.test(decodedSegment)) {
        throw new Error(INVALID_SEGMENT_MESSAGE);
    }
    return encodeURIComponent(decodedSegment);
}
