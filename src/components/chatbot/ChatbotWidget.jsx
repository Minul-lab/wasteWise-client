"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Leaf,
  LoaderCircle,
  MessageCircle,
  RotateCcw,
  SendHorizontal,
  X,
} from "lucide-react";
import { fetchWithAuth } from "@/lib/api-client";

const MAX_MESSAGE_LENGTH = 1000;
const MAX_HISTORY_MESSAGES = 12;
const MAX_HISTORY_MESSAGE_LENGTH = 2000;
const WELCOME_ID = "welcome";

const WELCOME_MESSAGE = {
  id: WELCOME_ID,
  role: "assistant",
  content:
    "Hi! I'm the WasteWise AI assistant. Ask me about recycling, waste segregation, or how pickups and payments work on WasteWise.",
};

const SUGGESTED_QUESTIONS = [
  "How do I request a waste pickup?",
  "What materials can I recycle?",
  "How does payment work?",
  "How should I separate wet and dry waste?",
];

let messageSequence = 0;

function createMessageId() {
  messageSequence += 1;
  return `chat-${Date.now()}-${messageSequence}`;
}

function renderFormattedText(content) {
  const parts = content.split(/(\*\*[^*\n]+\*\*)/g);

  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={index} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }

    return part;
  });
}

function AssistantAvatar({ size = 16 }) {
  return (
    <div
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#064B32] text-[#39D900] ring-1 ring-[#b7deb1]"
      aria-hidden="true"
    >
      <Leaf size={size} />
    </div>
  );
}

export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const launcherRef = useRef(null);
  const inputRef = useRef(null);
  const messagesRef = useRef(null);
  const abortRef = useRef(null);
  const sendingRef = useRef(false);
  const requestSequenceRef = useRef(0);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    return () => window.cancelAnimationFrame(frame);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        launcherRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const container = messagesRef.current;
    if (!container) {
      return;
    }

    const prefersReducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    container.scrollTo({
      top: container.scrollHeight,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }, [isOpen, messages, isLoading, error]);

  useEffect(() => {
    return () => {
      requestSequenceRef.current += 1;
      abortRef.current?.abort();
    };
  }, []);

  const closeChat = () => {
    setIsOpen(false);
    launcherRef.current?.focus();
  };

  const handleReset = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    requestSequenceRef.current += 1;
    sendingRef.current = false;
    setIsLoading(false);
    setMessages([WELCOME_MESSAGE]);
    setInput("");
    setError(null);
    inputRef.current?.focus();
  };

  const handleSend = async (rawText) => {
    const text = String(rawText ?? "").trim();

    if (!text || sendingRef.current) {
      return;
    }

    if (text.length > MAX_MESSAGE_LENGTH) {
      setError({
        message: `Messages can be up to ${MAX_MESSAGE_LENGTH} characters. Please shorten your question.`,
        failedMessage: null,
      });
      return;
    }

    const history = messages
      .filter((message) => message.id !== WELCOME_ID)
      .map(({ role, content }) => ({
        role,
        content: content.slice(0, MAX_HISTORY_MESSAGE_LENGTH),
      }))
      .slice(-MAX_HISTORY_MESSAGES);

    const userMessage = {
      id: createMessageId(),
      role: "user",
      content: text,
    };

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const requestToken = requestSequenceRef.current + 1;
    requestSequenceRef.current = requestToken;
    sendingRef.current = true;

    setIsLoading(true);
    setError(null);
    setMessages((previous) => [...previous, userMessage]);
    setInput("");

    try {
      const payload = await fetchWithAuth("/api/chatbot", {
        method: "POST",
        body: JSON.stringify({ message: text, history }),
        signal: controller.signal,
      });

      if (requestToken !== requestSequenceRef.current) {
        return;
      }

      const reply =
        typeof payload?.data?.reply === "string"
          ? payload.data.reply.trim()
          : "";

      if (!reply) {
        throw new Error(
          "The AI assistant returned an empty response. Please try again.",
        );
      }

      setMessages((previous) => [
        ...previous,
        {
          id: createMessageId(),
          role: "assistant",
          content: reply,
        },
      ]);
    } catch (requestError) {
      if (
        controller.signal.aborted ||
        requestToken !== requestSequenceRef.current
      ) {
        return;
      }

      setMessages((previous) =>
        previous.filter((message) => message.id !== userMessage.id),
      );
      setInput((current) => (current.trim() ? current : text));
      setError({
        message:
          requestError?.message ||
          "The AI assistant could not be reached. Please check your connection and try again.",
        failedMessage: text,
      });
    } finally {
      if (requestToken === requestSequenceRef.current) {
        sendingRef.current = false;
        setIsLoading(false);
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
      }
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    handleSend(input);
  };

  const handleInputChange = (event) => {
    setInput(event.target.value);
    if (error) {
      setError(null);
    }
  };

  const handleInputKeyDown = (event) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      handleSend(input);
    }
  };

  const showSuggestions = messages.length === 1 && !isLoading;
  const showCharacterCount = input.length > MAX_MESSAGE_LENGTH - 100;
  const canSend = input.trim().length > 0 && !isLoading;

  return (
    <>
      {isOpen && (
        <div
          id="wastewise-chat-panel"
          role="dialog"
          aria-labelledby="wastewise-chat-title"
          className="fixed inset-x-3 bottom-24 z-40 flex h-[min(34rem,calc(100dvh_-_8rem))] flex-col overflow-hidden rounded-3xl border border-[#cfe2d3] bg-[#F7FAF7] shadow-2xl shadow-[#064B32]/25 sm:inset-x-auto sm:right-6 sm:h-[min(38rem,calc(100dvh_-_8rem))] sm:w-[400px]"
        >
          <header className="flex items-center gap-3 bg-gradient-to-r from-[#064B32] to-[#0b6241] px-4 py-3.5 text-white">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-[#39D900]/70"
              aria-hidden="true"
            >
              <Leaf size={20} className="text-[#39D900]" />
            </div>
            <div className="min-w-0 flex-1">
              <h2
                id="wastewise-chat-title"
                className="truncate text-sm font-bold tracking-tight sm:text-base"
              >
                WasteWise AI Assistant
              </h2>
              <p className="flex items-center gap-1.5 text-xs text-[#d3e9d7]">
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#39D900]"
                  aria-hidden="true"
                />
                Recycling, pickups &amp; payments
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset conversation"
              title="New chat"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white/85 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#39D900] motion-reduce:transition-none"
            >
              <RotateCcw size={17} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={closeChat}
              aria-label="Close chat"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white/85 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#39D900] motion-reduce:transition-none"
            >
              <X size={19} aria-hidden="true" />
            </button>
          </header>

          <div
            ref={messagesRef}
            role="log"
            aria-live="polite"
            aria-relevant="additions text"
            aria-label="Chat messages"
            className="flex-1 space-y-4 overflow-y-auto overscroll-contain bg-[#F7FAF7] px-4 py-4"
          >
            {messages.map((message) => {
              const isUser = message.role === "user";

              return (
                <div
                  key={message.id}
                  className={`flex items-end gap-2 ${
                    isUser ? "justify-end" : "justify-start"
                  }`}
                >
                  {!isUser && <AssistantAvatar />}
                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-6 break-words whitespace-pre-wrap shadow-sm ${
                      isUser
                        ? "rounded-br-md bg-[#064B32] text-white"
                        : "rounded-bl-md border border-[#dce8df] bg-white text-[#14251C]"
                    }`}
                  >
                    <span className="sr-only">
                      {isUser ? "You said: " : "WasteWise AI said: "}
                    </span>
                    {renderFormattedText(message.content)}
                  </div>
                </div>
              );
            })}

            {showSuggestions && (
              <div className="pl-10">
                <p className="mb-2 text-xs font-semibold tracking-wide text-[#53665a]">
                  Try asking
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_QUESTIONS.map((question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => handleSend(question)}
                      disabled={isLoading}
                      className="rounded-full border border-[#b7deb1] bg-white px-3 py-1.5 text-left text-xs font-medium text-[#064B32] transition hover:border-[#278443] hover:bg-[#edf5ec] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#064B32] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isLoading && (
              <div
                role="status"
                aria-label="WasteWise AI is typing"
                className="flex items-end justify-start gap-2"
              >
                <AssistantAvatar />
                <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-[#dce8df] bg-white px-4 py-3 shadow-sm">
                  <span className="sr-only">
                    WasteWise AI is thinking...
                  </span>
                  {[0, 150, 300].map((delay) => (
                    <span
                      key={delay}
                      aria-hidden="true"
                      className="h-2 w-2 animate-bounce rounded-full bg-[#278443] motion-reduce:animate-none"
                      style={{ animationDelay: `${delay}ms` }}
                    />
                  ))}
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
              >
                <AlertCircle
                  size={17}
                  className="mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="leading-5">{error.message}</p>
                  {error.failedMessage && !isLoading && (
                    <button
                      type="button"
                      onClick={() => handleSend(error.failedMessage)}
                      className="mt-1.5 text-xs font-semibold text-red-900 underline underline-offset-2 transition hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800 motion-reduce:transition-none"
                    >
                      Try again
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-[#dce8df] bg-white px-3 pt-3 pb-2.5">
            <form onSubmit={handleSubmit} className="flex items-end gap-2">
              <label htmlFor="wastewise-chat-input" className="sr-only">
                Message the WasteWise AI assistant
              </label>
              <textarea
                id="wastewise-chat-input"
                ref={inputRef}
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleInputKeyDown}
                rows={1}
                maxLength={MAX_MESSAGE_LENGTH}
                placeholder="Ask about recycling or pickups..."
                className="max-h-28 min-h-11 flex-1 resize-none rounded-2xl border border-[#cfe2d3] bg-[#F7FAF7] px-3.5 py-2.5 text-sm text-[#14251C] placeholder:text-[#6b8072] focus:border-[#278443] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#39D900]/40"
              />
              <button
                type="submit"
                disabled={!canSend}
                aria-label="Send message"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#064B32] text-white transition hover:bg-[#0b6241] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#064B32] disabled:cursor-not-allowed disabled:bg-[#9fb6a8] motion-reduce:transition-none"
              >
                {isLoading ? (
                  <LoaderCircle
                    size={18}
                    className="animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                ) : (
                  <SendHorizontal size={18} aria-hidden="true" />
                )}
              </button>
            </form>
            <div className="mt-2 flex items-center justify-between gap-2 px-1 text-[11px] leading-4 text-[#66806d]">
              <p>
                AI can make mistakes. Check request and payment details in your
                dashboard.
              </p>
              {showCharacterCount && (
                <span className="shrink-0 tabular-nums">
                  {input.length}/{MAX_MESSAGE_LENGTH}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        ref={launcherRef}
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls={isOpen ? "wastewise-chat-panel" : undefined}
        aria-label={
          isOpen ? "Close WasteWise AI assistant" : "Open WasteWise AI assistant"
        }
        className="fixed right-5 bottom-5 z-40 inline-flex h-14 w-14 items-center justify-center gap-2 rounded-full bg-[#064B32] text-sm font-semibold text-white shadow-xl shadow-[#064B32]/30 ring-2 ring-[#39D900] transition hover:bg-[#0b6241] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#064B32] sm:h-auto sm:w-auto sm:px-5 sm:py-3.5 motion-reduce:transition-none"
      >
        {isOpen ? (
          <X size={22} aria-hidden="true" />
        ) : (
          <MessageCircle size={22} aria-hidden="true" />
        )}
        <span className="hidden sm:inline">
          {isOpen ? "Close chat" : "Ask WasteWise AI"}
        </span>
        {!isOpen && (
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-[#39D900] ring-2 ring-white"
          />
        )}
      </button>
    </>
  );
}
