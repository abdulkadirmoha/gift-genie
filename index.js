import { setLoading } from "./utils.js";
import { marked } from "/node_modules/marked/lib/marked.esm.js";
import DOMPurify from "/node_modules/dompurify/dist/purify.es.mjs";
const giftForm = document.getElementById("gift-form");
const userInput = document.getElementById("user-input");
const outputContainer = document.getElementById("output-container");
const outputContent = document.getElementById("output-content");

const SYSTEM_PROMPT = `You are the Gift Genie.
Give thoughtful, practical gift suggestions.
Respond in Markdown.
Keep it concise and skip intros/conclusions.`;

setLoading(false);

giftForm.addEventListener("submit", handleGiftRequest);

async function handleGiftRequest(event) {
  event.preventDefault();

  const prompt = userInput.value.trim();
  if (!prompt) return;

  setLoading(true);

  try {
    const response = await fetch("/api/gift-ideas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, systemPrompt: SYSTEM_PROMPT }),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Request failed");

    const html = marked.parse(data.text || "");
    const safeHTML = DOMPurify.sanitize(html);
    outputContent.innerHTML = safeHTML;
    outputContainer.classList.remove("hidden");
    outputContainer.classList.add("visible");
  } catch (error) {
    outputContent.textContent =
      "Sorry, I can't access what I need right now. Please try again in a bit.";
    outputContainer.classList.remove("hidden");
    outputContainer.classList.add("visible");
    console.error(error);
  } finally {
    setLoading(false);
  }
}
