/* Gemini REST client: Interactions API first, generateContent compatibility fallback. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.FNFGeminiClient = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const BASE = 'https://generativelanguage.googleapis.com/v1beta';
  const FALLBACK_MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite'];
  function modelName(value) { return String(value || '').trim().replace(/^models\//i, ''); }
  function makeError(message, status, detail, endpoint) {
    const error = new Error(message); error.status = status || 0; error.detail = detail || ''; error.endpoint = endpoint || ''; return error;
  }
  async function postJson(url, body, apiKey, options) {
    const fetchImpl = options.fetchImpl || (typeof fetch === 'function' ? fetch.bind(globalThis) : null);
    if (!fetchImpl) throw new Error('Trình duyệt không hỗ trợ fetch; không thể kết nối Gemini.');
    const controller = new AbortController();
    const timeoutMs = Math.max(1000, Number(options.timeoutMs) || 90000);
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetchImpl(url, { method: 'POST', mode: 'cors', headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: controller.signal });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const detail = data && data.error && data.error.message ? String(data.error.message) : ('HTTP ' + response.status);
        throw makeError('Gemini trả HTTP ' + response.status + ': ' + detail, response.status, detail, url);
      }
      return data;
    } catch (error) {
      if (error && error.name === 'AbortError') throw makeError('Gemini phản hồi quá thời gian (' + Math.round(timeoutMs / 1000) + ' giây).', 0, 'timeout', url);
      if (error instanceof TypeError) throw makeError('Không kết nối được Gemini API. Kiểm tra mạng, quyền API hoặc CORS.', 0, error.message, url);
      throw error;
    } finally { clearTimeout(timer); }
  }
  function isAuthError(error) { return !!error && (error.status === 401 || error.status === 403); }
  function isTransientError(error) { return !!error && (error.status === 408 || error.status === 425 || error.status === 429 || error.status >= 500 || error.status === 0); }
  function isModelUnavailable(error) {
    if (!error) return false;
    const detail = String(error.detail || error.message || '').toLowerCase();
    return error.status === 404 || /model[^.\n]*(not found|does not exist|unavailable|no longer available|not supported)|not found[^.\n]*model|unknown model/.test(detail);
  }
  function isProtocolMismatch(error) {
    if (!error) return false;
    if (error.status === 404 || error.status === 405) return true;
    const detail = String(error.detail || '').toLowerCase();
    return error.status === 400 && /(invalid argument|unknown field|unrecognized field|unsupported request|not supported for this api|cannot parse)/.test(detail);
  }
  function interactionText(data) {
    if (typeof data.output_text === 'string' && data.output_text.trim()) return data.output_text.trim();
    const chunks = [];
    for (const step of (Array.isArray(data.steps) ? data.steps : [])) {
      if (!step) continue;
      const type = String(step.type || step.step_type || '').toLowerCase();
      if (type && !['model_output', 'output', 'text'].includes(type)) continue;
      for (const part of (Array.isArray(step.content) ? step.content : [])) {
        if (part && typeof part.text === 'string') chunks.push(part.text);
        else if (part && part.type === 'text' && typeof part.value === 'string') chunks.push(part.value);
      }
    }
    return chunks.join('').trim();
  }
  function legacyText(data) {
    const parts = data && data.candidates && data.candidates[0] && data.candidates[0].content && Array.isArray(data.candidates[0].content.parts) ? data.candidates[0].content.parts : [];
    return parts.map(part => part && part.text || '').join('').trim();
  }
  function makePrompt(messages) {
    const list = Array.isArray(messages) ? messages : [{ role: 'user', content: String(messages || '') }];
    const system = list.filter(m => m && m.role === 'system').map(m => String(m.content || '')).join('\n\n').trim();
    const input = list.filter(m => m && m.role !== 'system').map(m => (m.role === 'assistant' ? 'Trợ lý trước đó' : 'Yêu cầu người dùng') + ':\n' + String(m.content || '')).join('\n\n').trim();
    return { system, input };
  }
  async function call(config, messages, maxTokens, injectedOptions) {
    const options = injectedOptions || {};
    const apiKey = String(config && config.apiKey || '').trim();
    const chosen = modelName(config && config.model);
    if (!apiKey) throw new Error('Bạn cần nhập Google Gemini API Key.');
    if (!chosen) throw new Error('Model ID đang để trống.');
    const prompt = makePrompt(messages);
    if (!prompt.input) throw new Error('Nội dung gửi Gemini đang trống.');
    const models = [...new Set([chosen, ...FALLBACK_MODELS.map(modelName)].filter(Boolean))];
    const generationConfig = { max_output_tokens: Math.max(64, Math.min(8192, Number(maxTokens) || 1200)), thinking_level: 'low' };
    let lastError = null;
    let interactionsUnavailable = false;
    for (const model of models) {
      const interactionBody = { model, input: prompt.input, store: false, generation_config: generationConfig };
      if (prompt.system) interactionBody.system_instruction = prompt.system;
      let interactionError = null;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const data = await postJson(BASE + '/interactions', interactionBody, apiKey, options);
          const answer = interactionText(data);
          if (!answer) throw makeError('Interactions API trả phản hồi rỗng hoặc không có bước model_output.', 200, 'empty interaction output', BASE + '/interactions');
          return { answer, model: data.model || model, api: 'Interactions API', usage: data.usage || null };
        } catch (error) {
          interactionError = error; lastError = error;
          if (isAuthError(error)) throw new Error('Gemini API Key hoặc quyền truy cập không hợp lệ (' + error.status + '): ' + error.detail + '. Hãy kiểm tra key trong Google AI Studio.');
          if (isTransientError(error) && attempt === 0) {
            await (options.sleepFn || (ms => new Promise(resolve => setTimeout(resolve, ms))))(Number(options.retryDelayMs ?? 1200));
            continue;
          }
          if (isProtocolMismatch(error)) interactionsUnavailable = true;
          break;
        }
      }
      // Compatibility path for projects/regions where Interactions API is unavailable.
      if (interactionsUnavailable || isProtocolMismatch(interactionError) || isModelUnavailable(interactionError)) {
        const legacyBody = {
          contents: [{ role: 'user', parts: [{ text: (prompt.system ? 'HƯỚNG DẪN HỆ THỐNG:\n' + prompt.system + '\n\n' : '') + prompt.input }] }],
          generationConfig: { maxOutputTokens: generationConfig.max_output_tokens, thinkingConfig: { thinkingLevel: 'low' } }
        };
        for (let attempt = 0; attempt < 2; attempt++) {
          try {
            const url = BASE + '/models/' + encodeURIComponent(model) + ':generateContent';
            const data = await postJson(url, legacyBody, apiKey, options);
            const answer = legacyText(data);
            if (!answer) throw makeError('GenerateContent trả phản hồi trống hoặc bị chặn.', 200, 'empty candidate', url);
            return { answer, model, api: 'GenerateContent compatibility', usage: data.usageMetadata || null };
          } catch (error) {
            lastError = error;
            if (isAuthError(error)) throw new Error('Gemini API Key hoặc quyền truy cập không hợp lệ (' + error.status + '): ' + error.detail + '.');
            if (isTransientError(error) && attempt === 0) {
              await (options.sleepFn || (ms => new Promise(resolve => setTimeout(resolve, ms))))(Number(options.retryDelayMs ?? 1200));
              continue;
            }
            break;
          }
        }
      }
      if (lastError && !(isModelUnavailable(lastError) || isTransientError(lastError) || isProtocolMismatch(lastError) || interactionsUnavailable)) throw new Error(lastError.message || String(lastError));
    }
    const detail = lastError ? (lastError.detail || lastError.message || String(lastError)) : 'không có phản hồi';
    throw new Error('Không gọi được Gemini bằng các model đã thử (' + models.join(', ') + '). Kiểm tra model/quyền truy cập hoặc hạn mức API. Chi tiết cuối: ' + detail);
  }
  return Object.freeze({ call, modelName, makePrompt, interactionText, legacyText, isAuthError, isTransientError, isModelUnavailable, isProtocolMismatch, FALLBACK_MODELS });
});
