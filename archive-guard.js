/* FNF Conversion AI archive safety module. No archive content is executed. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.FNFArchiveGuard = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const LIMITS = Object.freeze({
    maxUploadBytes: 500_000_000,
    maxFiles: 25_000,
    maxExpandedBytes: 900 * 1024 * 1024,
    maxEntryBytes: 350 * 1024 * 1024,
    maxCompressionRatio: 1000,
    ratioCheckFromBytes: 64 * 1024 * 1024,
    maxOutputBytes: 500_000_000
  });
  function assertUploadSize(size) {
    const n = Number(size);
    if (!Number.isFinite(n) || n <= 0) throw new Error('Tệp ZIP trống hoặc không đọc được.');
    if (n > LIMITS.maxUploadBytes) throw new Error('ZIP nguồn vượt giới hạn 500 MB (' + (n / 1_000_000).toFixed(1) + ' MB). Hãy chia mod thành các gói nhỏ hơn.');
    return n;
  }
  function inspectZipEntries(entries) {
    if (!Array.isArray(entries)) throw new TypeError('Danh sách ZIP entries không hợp lệ.');
    const files = entries.filter(entry => entry && !entry.dir);
    if (files.length > LIMITS.maxFiles) throw new Error('ZIP có ' + files.length.toLocaleString('vi-VN') + ' tệp; giới hạn an toàn là 25.000.');
    let total = 0, largest = { name: '', bytes: 0 }, highRatioCount = 0;
    for (const entry of files) {
      const expanded = Math.max(0, Number(entry.uncompressedSize) || 0);
      const compressed = Math.max(0, Number(entry.compressedSize) || 0);
      total += expanded;
      if (expanded > largest.bytes) largest = { name: String(entry.name || '(không tên)'), bytes: expanded };
      if (expanded > LIMITS.maxEntryBytes) throw new Error('Tệp trong ZIP vượt giới hạn 350 MB: ' + String(entry.name || '(không tên)') + ' (' + (expanded / 1048576).toFixed(1) + ' MB).');
      if (expanded >= LIMITS.ratioCheckFromBytes && (compressed <= 0 || expanded / compressed > LIMITS.maxCompressionRatio)) highRatioCount++;
    }
    if (total > LIMITS.maxExpandedBytes) throw new Error('Tổng dung lượng sau giải nén vượt giới hạn an toàn 900 MiB (' + (total / 1048576).toFixed(1) + ' MiB).');
    if (highRatioCount) throw new Error('ZIP có ' + highRatioCount + ' tệp nén với tỷ lệ bất thường trên 1.000:1; đã dừng để tránh ZIP bomb.');
    return { fileCount: files.length, totalUncompressedBytes: total, largestEntry: largest, compressionRatioFlags: highRatioCount, limits: { maxUploadBytes: LIMITS.maxUploadBytes, maxFiles: LIMITS.maxFiles, maxExpandedBytes: LIMITS.maxExpandedBytes, maxEntryBytes: LIMITS.maxEntryBytes } };
  }
  function estimateOutputBytes(items) {
    let total = 0;
    const encoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;
    const values = items instanceof Map ? [...items.values()] : (Array.isArray(items) ? items : Object.values(items || {}));
    for (const item of values) {
      if (!item) continue;
      if (item.bin != null) total += Number(item.bin.byteLength ?? item.bin.length ?? 0) || 0;
      else if (item.text != null) total += encoder ? encoder.encode(String(item.text)).byteLength : String(item.text).length * 2;
    }
    return total;
  }
  function assertOutputSize(items) {
    const bytes = estimateOutputBytes(items);
    if (bytes > LIMITS.maxOutputBytes) throw new Error('Dữ liệu đầu ra ước tính ' + (bytes / 1_000_000).toFixed(1) + ' MB, vượt mức 500 MB. Hãy bật Tối ưu mod hoặc chia mod thành nhiều phần.');
    return bytes;
  }
  return Object.freeze({ LIMITS, assertUploadSize, inspectZipEntries, estimateOutputBytes, assertOutputSize });
});
