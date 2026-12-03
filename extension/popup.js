const scopeSelect = document.querySelector("#scope");
const queryInput = document.querySelector("#query");
const fromDateInput = document.querySelector("#fromDate");
const toDateInput = document.querySelector("#toDate");
const searchButton = document.querySelector("#searchButton");
const statusNode = document.querySelector("#status");
const resultsNode = document.querySelector("#results");
const moreButton = document.querySelector("#moreButton");
const readerNode = document.querySelector("#reader");
const subjectNode = document.querySelector("#messageSubject");
const metaNode = document.querySelector("#messageMeta");
const bodyNode = document.querySelector("#messageBody");
const replyText = document.querySelector("#replyText");
const draftButton = document.querySelector("#draftButton");
const chatgptStatus = document.querySelector("#chatgptStatus");
const connectChatGPTButton = document.querySelector("#connectChatGPT");
const askChatGPTButton = document.querySelector("#askChatGPT");
const aiPrompt = document.querySelector("#aiPrompt");
const aiResult = document.querySelector("#aiResult");
const NATIVE_HOST = "com.lordmanuel.thunderpt_chatgpt";

let currentListId = null;
let selectedMessage = null;
let resultCount = 0;
const maxResults = 100;
let chatgptConnected = false;

async function callLocalBridge(action, payload = {}) {
  return messenger.runtime.sendNativeMessage(NATIVE_HOST, { action, ...payload });
}

async function refreshChatGPTStatus() {
  try {
    const result = await callLocalBridge("status");
    chatgptConnected = Boolean(result?.connected && result?.sharing);
    chatgptStatus.textContent = chatgptConnected
      ? `Conectado${result.email ? ` como ${result.email}` : ""} · usa tu plan de ChatGPT`
      : "No conectado a ChatGPT";
    connectChatGPTButton.textContent = chatgptConnected ? "Reconectar" : "Continuar con ChatGPT";
    askChatGPTButton.disabled = !chatgptConnected || !selectedMessage;
  } catch {
    chatgptConnected = false;
    chatgptStatus.textContent = "Instalá y abrí el puente local ThunderPT para conectar ChatGPT.";
    connectChatGPTButton.textContent = "Continuar con ChatGPT";
    askChatGPTButton.disabled = true;
  }
}

function status(message) {
  statusNode.textContent = message;
}

function flattenFolders(folder, account, depth = 0, output = []) {
  if (!folder) return output;
  if (folder.id && folder.type !== "none") {
    output.push({
      id: folder.id,
      accountId: account.id,
      accountName: account.name || "Cuenta",
      path: folder.path || folder.name || "Carpeta",
      name: folder.name || folder.path || "Carpeta",
      depth
    });
  }
  for (const child of folder.subFolders || []) flattenFolders(child, account, depth + 1, output);
  return output;
}

async function loadFolders() {
  scopeSelect.replaceChildren(new Option("Todas las cuentas y carpetas", "all"));
  const accounts = await messenger.accounts.list(true);
  let count = 0;
  for (const account of accounts) {
    if (!account.rootFolder) continue;
    const folders = flattenFolders(account.rootFolder, account);
    if (!folders.length) continue;
    const group = document.createElement("optgroup");
    group.label = `${account.name || "Cuenta"} (${account.type || "correo"})`;
    for (const folder of folders) {
      const prefix = "　".repeat(Math.min(folder.depth, 6));
      const option = new Option(`${prefix}${folder.name}`, `folder:${folder.id}`);
      option.dataset.folderId = folder.id;
      option.dataset.accountId = folder.accountId;
      group.append(option);
      count += 1;
    }
    scopeSelect.append(group);
  }
  status(count ? `${accounts.length} cuenta(s) · ${count} carpeta(s) disponibles.` : "No se encontraron cuentas o carpetas.");
}

function dateBoundary(value, endOfDay = false) {
  if (!value) return null;
  const result = new Date(`${value}T${endOfDay ? "23:59:59.999" : "00:00:00"}`);
  return Number.isNaN(result.getTime()) ? null : result;
}

function buildQuery() {
  const query = { messagesPerPage: 25, autoPaginationTimeout: 1200 };
  const scope = scopeSelect.value;
  if (scope.startsWith("folder:")) {
    query.folderId = scope.slice("folder:".length);
    query.includeSubFolders = true;
  }
  const text = queryInput.value.trim();
  if (text) query.fullText = text;
  const from = dateBoundary(fromDateInput.value);
  const to = dateBoundary(toDateInput.value, true);
  if (from) query.fromDate = from;
  if (to) query.toDate = to;
  return query;
}

function renderMessages(messages) {
  for (const message of messages) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "result-card";
    const subject = document.createElement("strong");
    subject.textContent = message.subject || "(Sin asunto)";
    const details = document.createElement("span");
    const date = message.date ? new Date(message.date).toLocaleString() : "Fecha desconocida";
    details.textContent = `${message.author || "Remitente desconocido"} · ${date} · ${message.folder?.name || "Carpeta"}`;
    button.append(subject, details);
    button.addEventListener("click", () => openMessage(message));
    resultsNode.append(button);
    resultCount += 1;
  }
}

async function runSearch() {
  searchButton.disabled = true;
  moreButton.classList.add("hidden");
  resultsNode.replaceChildren();
  readerNode.classList.add("hidden");
  currentListId = null;
  resultCount = 0;
  try {
    status("Buscando en las carpetas de Thunderbird…");
    const list = await messenger.messages.query(buildQuery());
    renderMessages(list.messages || []);
    currentListId = list.id || null;
    moreButton.classList.toggle("hidden", !currentListId || resultCount >= maxResults);
    status(resultCount ? `${resultCount} mensaje(s) encontrados.` : "No encontré mensajes con esos criterios.");
  } catch (error) {
    status(`No pude consultar los correos: ${error.message || error}`);
  } finally {
    searchButton.disabled = false;
  }
}

async function loadMore() {
  if (!currentListId || resultCount >= maxResults) return;
  moreButton.disabled = true;
  try {
    const list = await messenger.messages.continueList(currentListId);
    renderMessages(list.messages || []);
    currentListId = list.id || currentListId;
    moreButton.classList.toggle("hidden", !currentListId || resultCount >= maxResults);
    status(`${resultCount} mensaje(s) mostrados${resultCount >= maxResults ? " (límite de esta prueba)" : ""}.`);
  } catch (error) {
    status(`No pude cargar más resultados: ${error.message || error}`);
    moreButton.classList.add("hidden");
  } finally {
    moreButton.disabled = false;
  }
}

function extractReadableText(part, output = []) {
  if (!part) return output;
  if (part.contentType?.toLowerCase().startsWith("text/plain") && typeof part.body === "string") {
    output.push(part.body);
  } else if (part.contentType?.toLowerCase().startsWith("text/html") && typeof part.body === "string" && output.length === 0) {
    const parsed = new DOMParser().parseFromString(part.body, "text/html");
    parsed.querySelectorAll("script, style, noscript").forEach(node => node.remove());
    output.push(parsed.body?.textContent || "");
  }
  for (const child of part.parts || []) extractReadableText(child, output);
  return output;
}

async function openMessage(message) {
  selectedMessage = message;
  status("Abriendo el mensaje…");
  try {
    const full = await messenger.messages.getFull(message.id, { decodeContent: true, decodeHeaders: true });
    subjectNode.textContent = message.subject || "(Sin asunto)";
    metaNode.textContent = `De: ${message.author || "desconocido"} · ${message.date ? new Date(message.date).toLocaleString() : "Fecha desconocida"} · ${message.folder?.name || "Carpeta"}`;
    const text = extractReadableText(full).join("\n\n").trim();
    bodyNode.textContent = text || "No hay texto legible. El mensaje podría contener solo adjuntos o contenido no textual.";
    replyText.value = "";
    readerNode.classList.remove("hidden");
    aiResult.classList.add("hidden");
    status("Mensaje leído localmente en Thunderbird.");
    askChatGPTButton.disabled = !chatgptConnected;
  } catch (error) {
    status(`No pude leer el cuerpo: ${error.message || error}`);
  }
}

connectChatGPTButton.addEventListener("click", async () => {
  connectChatGPTButton.disabled = true;
  chatgptStatus.textContent = "Abriendo el inicio de sesión seguro de ChatGPT...";
  try {
    const result = await callLocalBridge("signin");
    if (result?.ok) await refreshChatGPTStatus();
    else chatgptStatus.textContent = result?.message || "No se completó la conexión.";
  } catch (error) {
    chatgptStatus.textContent = `No pude iniciar sesión: ${error.message || error}. Instalá el puente local ThunderPT.`;
  } finally {
    connectChatGPTButton.disabled = false;
  }
});

askChatGPTButton.addEventListener("click", async () => {
  if (!selectedMessage || !chatgptConnected) return;
  const prompt = aiPrompt.value.trim();
  if (!prompt) {
    aiPrompt.focus();
    chatgptStatus.textContent = "Escribí qué querés hacer con este correo.";
    return;
  }
  askChatGPTButton.disabled = true;
  aiResult.classList.remove("hidden");
  aiResult.textContent = "ChatGPT está revisando el correo seleccionado...";
  try {
    const body = bodyNode.textContent.slice(0, 24000);
    const result = await callLocalBridge("respond", {
      prompt,
      email: {
        subject: selectedMessage.subject || "(Sin asunto)",
        from: selectedMessage.author || "Remitente desconocido",
        date: selectedMessage.date ? new Date(selectedMessage.date).toISOString() : "",
        body
      }
    });
    if (!result?.ok || typeof result.text !== "string") throw new Error(result?.message || "La respuesta no llegó completa.");
    aiResult.textContent = result.text;
    replyText.value = result.text;
    chatgptStatus.textContent = "Listo. Revisá la respuesta antes de abrir o enviar el borrador.";
  } catch (error) {
    aiResult.textContent = `No pude completar la solicitud: ${error.message || error}`;
    await refreshChatGPTStatus();
  } finally {
    askChatGPTButton.disabled = !chatgptConnected || !selectedMessage;
  }
});

searchButton.addEventListener("click", runSearch);
queryInput.addEventListener("keydown", event => {
  if (event.key === "Enter") runSearch();
});
moreButton.addEventListener("click", loadMore);
document.querySelector("#closeReader").addEventListener("click", () => readerNode.classList.add("hidden"));
draftButton.addEventListener("click", async () => {
  if (!selectedMessage) return;
  draftButton.disabled = true;
  try {
    const details = replyText.value.trim()
      ? { plainTextBody: `${replyText.value.trim()}\n\n` }
      : {};
    await messenger.compose.beginReply(selectedMessage.id, "replyToSender", details);
    status("Respuesta abierta en Thunderbird. Revisala antes de enviarla.");
  } catch (error) {
    status(`No pude abrir la respuesta: ${error.message || error}`);
  } finally {
    draftButton.disabled = false;
  }
});

loadFolders().catch(error => status(`No pude cargar las carpetas: ${error.message || error}`));
refreshChatGPTStatus();
