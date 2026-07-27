const messageList = document.querySelector("#messages");
const messageCount = document.querySelector("#message-count");
const digest = document.querySelector("#digest");
const agentList = document.querySelector("#agents");
const route = document.querySelector("#route");
const composer = document.querySelector("#composer");
const messageInput = document.querySelector("#message");
const formStatus = document.querySelector("#form-status");

function element(tagName, className, text) {
  const node = document.createElement(tagName);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function renderMessages(state) {
  messageList.replaceChildren();
  messageCount.textContent = `${state.messages.length} message${state.messages.length === 1 ? "" : "s"}`;

  if (state.messages.length === 0) {
    const empty = element("div", "empty-state");
    empty.append(
      element("p", "", "No messages yet."),
      element(
        "p",
        "",
        "Post an update without a mention, or assign responsibility with an agent mention.",
      ),
    );
    messageList.append(empty);
    return;
  }

  for (const message of state.messages) {
    const card = element("article", "message-card");
    const header = element("div", "message-meta");
    header.append(
      element("strong", "", message.author),
      element("span", "", new Date(message.createdAt).toLocaleTimeString()),
    );
    const body = element("p", "message-body", message.text);
    const policy = element(
      "p",
      "message-policy",
      message.assignedAgents.length > 0
        ? `Assigned: ${message.assignedAgents.join(", ")} · everyone else receives the digest`
        : "Observed by all · no response requested",
    );
    card.append(header, body, policy);
    messageList.append(card);
  }

  messageList.scrollTop = messageList.scrollHeight;
}

function renderDigest(state) {
  digest.replaceChildren();

  if (state.sharedDigest.length === 0) {
    digest.append(element("p", "muted", "Updates appear here without waking every agent."));
    return;
  }

  const list = element("ol", "digest-list");
  for (const item of state.sharedDigest) {
    const listItem = element("li");
    listItem.append(
      element("p", "digest-summary", item.summary),
      element("p", "digest-owner", `Owner: ${item.owner.join(", ")}`),
    );
    list.append(listItem);
  }
  digest.append(list);
}

function renderAgents(state) {
  agentList.replaceChildren();

  for (const [agentKey, agent] of Object.entries(state.agents)) {
    const awareness = state.awareness[agentKey];
    const card = element("article", "agent-card");
    const heading = element("div", "agent-heading");
    heading.append(
      element("strong", "", agent.label),
      element(
        "span",
        awareness.willRespond ? "agent-state active" : "agent-state",
        awareness.willRespond ? "assigned" : awareness.contextLevel,
      ),
    );
    card.append(heading, element("p", "", agent.responsibility));
    agentList.append(card);
  }
}

function renderRoute(state) {
  route.replaceChildren();
  const latest = state.messages.at(-1);
  if (!latest || latest.routes.length === 0) {
    route.append(element("p", "muted", "No agent task prepared."));
    return;
  }

  for (const item of latest.routes) {
    const card = element("article", "route-card");
    card.append(
      element("strong", "", `@${item.agent}`),
      element("p", "", `${item.action} · ${item.mode}`),
    );
    if (item.payload?.title) {
      card.append(element("p", "route-title", item.payload.title));
    }
    route.append(card);
  }
}

function render(state) {
  renderMessages(state);
  renderDigest(state);
  renderAgents(state);
  renderRoute(state);
}

async function loadState() {
  const response = await fetch("/api/state");
  if (!response.ok) throw new Error("Could not load council state.");
  const state = await response.json();
  render(state);
}

composer.addEventListener("submit", async (event) => {
  event.preventDefault();
  formStatus.textContent = "Posting…";

  try {
    const response = await fetch("/api/messages", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        author: "Koray",
        text: messageInput.value,
        thread: "general",
      }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error ?? "Could not post message.");
    messageInput.value = "";
    formStatus.textContent = "Added to the shared context.";
    render(result.state);
  } catch (error) {
    formStatus.textContent = error.message;
  }
});

for (const button of document.querySelectorAll("[data-mention]")) {
  button.addEventListener("click", () => {
    const mention = button.dataset.mention;
    const separator = messageInput.value && !messageInput.value.endsWith(" ") ? " " : "";
    messageInput.value += `${separator}${mention} `;
    messageInput.focus();
  });
}

loadState().catch((error) => {
  formStatus.textContent = error.message;
});
