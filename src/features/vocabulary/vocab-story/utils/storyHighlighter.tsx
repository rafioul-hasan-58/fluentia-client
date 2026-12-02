"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { KeywordExplanationItem, MyVocabularyItem } from "@/types";
import { fetchMyVocabularies, fetchMyVocabularyByWord } from "@/features/vocabulary/vocab-vault/api/myVocabulary";
import { getLocalVault } from "@/features/vocabulary/vocab-vault/hooks/utilFn";

interface StoryWordInfo {
  word: string;
  meaning?: string;
  banglaMeaning?: string;
  banglaPronunciation?: string;
}

const storyWordCache = new Map<string, StoryWordInfo>();
const inFlightWordRequests = new Map<string, Promise<StoryWordInfo | null>>();
let vaultPreloadPromise: Promise<void> | null = null;
let localVaultSeeded = false;

function storeVaultItemsInCache(items: MyVocabularyItem[]) {
  items.forEach((item) => {
    const key = (item?.word?.word || "").trim().toLowerCase();
    if (!key) return;
    storyWordCache.set(key, {
      word: item.word.word,
      meaning: item.word.meaning || undefined,
      banglaMeaning: item.word.banglaMeaning || undefined,
      banglaPronunciation: item.word.banglaPronunciation || undefined,
    });
  });
}

function seedCacheFromLocalVault() {
  if (localVaultSeeded || typeof window === "undefined") return;
  localVaultSeeded = true;
  try {
    const localItems = getLocalVault();
    if (Array.isArray(localItems) && localItems.length > 0) {
      storeVaultItemsInCache(localItems);
    }
  } catch {
    // ignore storage errors
  }
}

function ensureVaultPreloaded(): Promise<void> {
  if (vaultPreloadPromise) return vaultPreloadPromise;
  vaultPreloadPromise = fetchMyVocabularies({ limit: 100 })
    .then((res) => {
      if (res && Array.isArray(res.data)) {
        storeVaultItemsInCache(res.data);
      }
    })
    .catch(() => {
      // allow retry later if initial preload failed
      vaultPreloadPromise = null;
    });
  return vaultPreloadPromise;
}

async function lookupStoryWordInfo(
  baseWord: string,
  surfaceWord: string
): Promise<StoryWordInfo | null> {
  seedCacheFromLocalVault();

  const keys = Array.from(
    new Set(
      [baseWord, surfaceWord]
        .map((w) => w.trim().toLowerCase())
        .filter(Boolean)
    )
  );

  for (const k of keys) {
    const cached = storyWordCache.get(k);
    if (cached) return cached;
  }

  await ensureVaultPreloaded();

  for (const k of keys) {
    const cached = storyWordCache.get(k);
    if (cached) return cached;
  }

  const primaryKey = keys[0];
  if (!primaryKey) return null;

  const existing = inFlightWordRequests.get(primaryKey);
  if (existing) return existing;

  const request = (async () => {
    try {
      const searchRes = await fetchMyVocabularies({
        search: primaryKey,
        limit: 20,
      });
      if (searchRes && Array.isArray(searchRes.data)) {
        storeVaultItemsInCache(searchRes.data);
        for (const k of keys) {
          const cached = storyWordCache.get(k);
          if (cached) return cached;
        }
      }

      const item = await fetchMyVocabularyByWord(primaryKey);
      if (item?.word?.word) {
        storeVaultItemsInCache([item]);
        return storyWordCache.get(item.word.word.trim().toLowerCase()) || null;
      }
    } catch {
      // ignore lookup failures
    } finally {
      inFlightWordRequests.delete(primaryKey);
    }
    return null;
  })();

  inFlightWordRequests.set(primaryKey, request);
  return request;
}

interface TooltipCoords {
  left: number;
  top?: number;
  bottom?: number;
  arrowLeft: number;
  placeBelow: boolean;
  width: number;
}

interface StoryKeywordProps {
  matchedWord: string;
  baseKeyword: string;
  explanation?: string;
}

function isDesktopHoverMode(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.innerWidth >= 1024 &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches
  );
}

function StoryKeyword({ matchedWord, baseKeyword, explanation }: StoryKeywordProps) {
  const triggerRef = useRef<HTMLSpanElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState<TooltipCoords | null>(null);
  const [wordInfo, setWordInfo] = useState<StoryWordInfo | null>(() => {
    seedCacheFromLocalVault();
    return (
      storyWordCache.get(baseKeyword.trim().toLowerCase()) ||
      storyWordCache.get(matchedWord.trim().toLowerCase()) ||
      null
    );
  });
  const [isLoadingInfo, setIsLoadingInfo] = useState(false);

  const computeCoords = () => {
    if (!triggerRef.current || typeof window === "undefined") return;
    const rect = triggerRef.current.getBoundingClientRect();
    const viewportPadding = 12;
    const width = Math.min(288, window.innerWidth - viewportPadding * 2);
    const anchorCenter = rect.left + rect.width / 2;
    const left = Math.min(
      Math.max(anchorCenter - width / 2, viewportPadding),
      window.innerWidth - width - viewportPadding
    );
    const arrowLeft = Math.min(
      Math.max(anchorCenter - left, 14),
      width - 14
    );
    const placeBelow = rect.top < 150;

    setCoords({
      left,
      top: placeBelow ? rect.bottom + 10 : undefined,
      bottom: placeBelow ? undefined : window.innerHeight - rect.top + 10,
      arrowLeft,
      placeBelow,
      width,
    });
  };

  const loadInfoIfNeeded = () => {
    seedCacheFromLocalVault();
    const cached =
      storyWordCache.get(baseKeyword.trim().toLowerCase()) ||
      storyWordCache.get(matchedWord.trim().toLowerCase());
    if (cached) {
      setWordInfo(cached);
      return;
    }

    setIsLoadingInfo(true);
    lookupStoryWordInfo(baseKeyword, matchedWord)
      .then((res) => {
        if (res) setWordInfo(res);
      })
      .finally(() => {
        setIsLoadingInfo(false);
      });
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLSpanElement>) => {
    if (e.pointerType !== "mouse" || !isDesktopHoverMode()) return;
    computeCoords();
    setIsOpen(true);
    loadInfoIfNeeded();
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLSpanElement>) => {
    if (e.pointerType !== "mouse" || !isDesktopHoverMode()) return;
    if (isOpen) {
      setIsOpen(false);
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLSpanElement>) => {
    if (isDesktopHoverMode()) return;
    e.stopPropagation();
    if (isOpen) {
      setIsOpen(false);
    } else {
      computeCoords();
      setIsOpen(true);
      loadInfoIfNeeded();
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleScrollOrResize = () => {
      computeCoords();
    };
    const handleOutsidePointerDown = (e: PointerEvent) => {
      if (
        triggerRef.current &&
        !triggerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);
    document.addEventListener("pointerdown", handleOutsidePointerDown);

    return () => {
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
      document.removeEventListener("pointerdown", handleOutsidePointerDown);
    };
  }, [isOpen]);

  const displayWord = wordInfo?.word || baseKeyword || matchedWord;
  const displayBanglaMeaning = wordInfo?.banglaMeaning;
  const displayEnglishMeaning = wordInfo?.meaning;
  const displayPronunciation = wordInfo?.banglaPronunciation;

  return (
    <>
      <span
        ref={triggerRef}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onClick={handleClick}
        className={`font-semibold underline decoration-[1.5px] sm:decoration-2 underline-offset-[5px] transition-colors cursor-pointer select-none sm:select-auto ${
          isOpen
            ? "text-sky-600 dark:text-sky-300 decoration-sky-400 dark:decoration-sky-300"
            : "text-slate-900 dark:text-white decoration-sky-500/85 dark:decoration-sky-400 lg:hover:text-sky-600 dark:lg:hover:text-sky-300 lg:hover:decoration-sky-400 dark:lg:hover:decoration-sky-300"
        }`}
      >
        {matchedWord}
      </span>

      {isOpen &&
        coords &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="tooltip"
            style={{
              position: "fixed",
              left: `${coords.left}px`,
              top: coords.top !== undefined ? `${coords.top}px` : undefined,
              bottom: coords.bottom !== undefined ? `${coords.bottom}px` : undefined,
              width: `${coords.width}px`,
              zIndex: 9999,
            }}
            className="pointer-events-none animate-in fade-in duration-150"
          >
            <div className="relative rounded-xl border border-sky-400/40 dark:border-sky-400/30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-xl shadow-slate-900/15 dark:shadow-black/50 px-3.5 py-2.5 space-y-1.5">
              {/* Caret arrow */}
              <span
                style={{ left: `${coords.arrowLeft}px` }}
                className={`absolute -translate-x-1/2 w-2.5 h-2.5 rotate-45 bg-white dark:bg-slate-900 border-sky-400/40 dark:border-sky-400/30 ${
                  coords.placeBelow
                    ? "-top-[6px] border-l border-t"
                    : "-bottom-[6px] border-r border-b"
                }`}
              />

              {/* Word & Bangla Pronunciation Spelling */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white capitalize">
                  {displayWord}
                </span>
                {displayPronunciation && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-sky-50 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 border border-sky-200/80 dark:border-sky-700/60 font-bangla">
                    <span className="opacity-70 font-normal">উচ্চারণ:</span>
                    <span>{displayPronunciation}</span>
                  </span>
                )}
              </div>

              {/* Word Meaning */}
              {displayBanglaMeaning || displayEnglishMeaning ? (
                <div className="space-y-0.5">
                  {displayBanglaMeaning && (
                    <p className="text-xs sm:text-sm font-semibold text-emerald-700 dark:text-emerald-300 font-bangla leading-snug">
                      {displayBanglaMeaning}
                    </p>
                  )}
                  {displayEnglishMeaning && (
                    <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-snug">
                      {displayEnglishMeaning}
                    </p>
                  )}
                </div>
              ) : isLoadingInfo ? (
                <p className="text-[11px] text-slate-400 dark:text-slate-500">
                  Loading meaning...
                </p>
              ) : explanation ? (
                <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-snug">
                  {explanation}
                </p>
              ) : (
                <p className="text-[11px] text-slate-400 dark:text-slate-500">
                  Meaning unavailable
                </p>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

// Helper to underline target vocabulary keywords within story text and show meaning + Bangla pronunciation on hover
export function renderHighlightedStory(
  text: string,
  keywords: string[],
  keywordExplanations?: KeywordExplanationItem[] | null
) {
  if (!text) return null;

  // Kick off background preload when rendering a story with keywords
  if (typeof window !== "undefined" && keywords && keywords.length > 0) {
    seedCacheFromLocalVault();
    void ensureVaultPreloaded();
  }

  if (!keywords || keywords.length === 0) {
    return text.split("\n\n").map((para, i) => (
      <p key={i} className="mb-4 last:mb-0 leading-7 sm:leading-8">
        {para}
      </p>
    ));
  }

  // Filter and sort keywords by length descending so multi-word or longer keywords match first
  const validKeywords = keywords
    .map((k) => k.replace(/^['"‘’“”]+|['"‘’“”]+$/g, "").trim())
    .filter((k) => k.length > 0)
    .sort((a, b) => b.length - a.length);

  if (validKeywords.length === 0) {
    return text.split("\n\n").map((para, i) => (
      <p key={i} className="mb-4 last:mb-0 leading-7 sm:leading-8">
        {para}
      </p>
    ));
  }

  const explanationMap = new Map<string, string>();
  if (Array.isArray(keywordExplanations)) {
    keywordExplanations.forEach((item) => {
      const clean = (item?.word || "")
        .replace(/^['"‘’“”]+|['"‘’“”]+$/g, "")
        .trim()
        .toLowerCase();
      if (clean && item.explanation) {
        explanationMap.set(clean, item.explanation);
      }
    });
  }

  const escaped = validKeywords.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  // Match keyword with optional surrounding quotes ('word' or "word") and possible inflectional variations
  const regex = new RegExp(`['"‘’“”]?\\b(${escaped.join("|")}(?:s|es|ed|d|ing|ly)?)\\b['"‘’“”]?`, "gi");

  // Split into paragraphs for editorial reading rhythm
  const paragraphs = text.split(/\n+/);

  return paragraphs.map((paragraph, pIdx) => {
    const parts: (string | React.ReactNode)[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    // Reset regex index for each paragraph
    regex.lastIndex = 0;

    while ((match = regex.exec(paragraph)) !== null) {
      if (match.index > lastIndex) {
        parts.push(paragraph.substring(lastIndex, match.index));
      }
      // Extract the clean word without surrounding quotes
      const matchedWord = match[1] || match[0].replace(/^['"‘’“”]+|['"‘’“”]+$/g, "");
      const baseKeyword =
        validKeywords.find((k) => {
          const kEsc = k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          return new RegExp(`^${kEsc}(?:s|es|ed|d|ing|ly)?$`, "i").test(matchedWord);
        }) || matchedWord;

      const explanation =
        explanationMap.get(baseKeyword.toLowerCase()) ||
        explanationMap.get(matchedWord.toLowerCase());

      parts.push(
        <StoryKeyword
          key={`match-${pIdx}-${match.index}-${matchedWord}`}
          matchedWord={matchedWord}
          baseKeyword={baseKeyword}
          explanation={explanation}
        />
      );
      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < paragraph.length) {
      parts.push(paragraph.substring(lastIndex));
    }

    return (
      <p key={`p-${pIdx}`} className="mb-4 sm:mb-5 last:mb-0 leading-7 sm:leading-8 text-slate-800 dark:text-slate-200">
        {parts}
      </p>
    );
  });
}
