"use client";

import { useState } from "react";
import Image from "next/image";
import styles from "./Article.module.css";
import type { NotionBlock, RichText } from "@/data/notion-types";

function RichTextRenderer({ segments }: { segments: RichText[] }) {
  return (
    <>
      {segments.map((segment, i) => {
        let node: React.ReactNode = segment.text;

        if (segment.code) {
          node = (
            <code className="rounded bg-black/5 px-1 text-sm font-mono text-black">
              {node}
            </code>
          );
        }
        if (segment.bold)
          node = <strong className="font-bold">{node}</strong>;
        if (segment.italic) node = <em>{node}</em>;
        if (segment.strikethrough) node = <s>{node}</s>;
        if (segment.underline) node = <u>{node}</u>;
        if (segment.link) {
          node = (
            <a
              href={segment.link}
              className="underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              {node}
            </a>
          );
        }

        return <span key={i}>{node}</span>;
      })}
    </>
  );
}

function HighlightedCode({
  html,
  caption,
}: {
  html: string;
  caption?: string;
}) {
  return (
    <figure>
      <div
        className="code-block overflow-x-auto rounded-xl border border-white/10 text-sm leading-5 font-mono shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] [&_pre]:p-4 [&_pre]:m-0 [&_pre]:bg-[#1a1b26]! [&_pre]:border-0 [&_code]:text-sm [&_code]:leading-5 [&_.line]:block"
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {caption && (
        <figcaption>
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

function PlainCode({ text, caption }: { text: string; caption?: string }) {
  return (
    <figure>
      <pre className="overflow-x-auto rounded-xl border border-white/10 bg-[#1a1b26] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
        <code className="block text-sm leading-5 font-mono text-[#c0caf5]">
          {text}
        </code>
      </pre>
      {caption && (
        <figcaption>
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

function ImageBlock({ url, caption }: { url: string; caption?: string }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <figure>
      <div className="relative overflow-hidden rounded-xl border border-black/10">
        <div
          aria-hidden
          className={`absolute inset-0 animate-pulse bg-black/6 transition-opacity duration-300 ${
            loaded ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
        />
        <Image
          src={url}
          alt={caption || ""}
          width={1200}
          height={800}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          className={`relative h-auto w-full transition-opacity duration-300 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
          sizes="(max-width: 640px) 100vw, 640px"
        />
      </div>
      {caption && (
        <figcaption>
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

function TableBlock({ rows }: { rows: string[][] }) {
  if (rows.length === 0) return null;
  const [header, ...body] = rows;

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            {header.map((cell, i) => (
              <th
                key={i}
                className="border-b border-black/15 px-4 py-3 text-left font-medium text-black"
              >
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row, ri) => (
            <tr key={ri}>
              {row.map((cell, ci) => (
                <td
                  key={ci}
                  className="border-b border-black/[0.07] px-4 py-3 text-[#1a1a1a]"
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ToggleBlock({
  text,
  blocks,
  codeHtmlMap,
  headingIdMap,
}: {
  text: RichText[];
  blocks: NotionBlock[];
  codeHtmlMap: Record<number, string>;
  headingIdMap?: Record<number, string>;
}) {
  const [open, setOpen] = useState(false);

  return (
    <details
      className="group"
      open={open}
      onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}
    >
      <summary className="cursor-pointer list-none font-medium select-none [-webkit-tap-highlight-color:transparent]">
        <span className="mr-2 inline-block transition-transform duration-200 group-open:rotate-90">
          ▸
        </span>
        <RichTextRenderer segments={text} />
      </summary>
      <div className="mt-4 pl-4 border-l-2 border-black/10">
        <BlockRenderer
          blocks={blocks}
          codeHtmlMap={codeHtmlMap}
          headingIdMap={headingIdMap}
        />
      </div>
    </details>
  );
}

function BlockRenderer({
  blocks,
  codeHtmlMap,
  headingIdMap = {},
}: {
  blocks: NotionBlock[];
  codeHtmlMap: Record<number, string>;
  headingIdMap?: Record<number, string>;
}) {
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < blocks.length) {
    const block = blocks[i];

    if (
      block.type === "bulleted_list_item" ||
      block.type === "numbered_list_item"
    ) {
      const listType = block.type;
      const items: NotionBlock[] = [];
      while (i < blocks.length && blocks[i].type === listType) {
        items.push(blocks[i]);
        i++;
      }

      const Tag = listType === "numbered_list_item" ? "ol" : "ul";
      elements.push(
        <Tag
          key={`list-${i}`}
          className={`pl-6 ${
            listType === "numbered_list_item" ? "list-decimal" : "list-disc"
          } list-outside`}
        >
          {items.map((item, j) => {
            const childBlocks =
              item.type === "bulleted_list_item" ||
              item.type === "numbered_list_item"
                ? item.children
                : undefined;

            return (
              <li key={j}>
                {"text" in item && (
                  <RichTextRenderer segments={item.text as RichText[]} />
                )}
                {childBlocks && childBlocks.length > 0 && (
                  <BlockRenderer
                    blocks={childBlocks}
                    codeHtmlMap={codeHtmlMap}
                    headingIdMap={headingIdMap}
                  />
                )}
              </li>
            );
          })}
        </Tag>,
      );
      continue;
    }

    if (block.type === "to_do") {
      const items: NotionBlock[] = [];
      while (i < blocks.length && blocks[i].type === "to_do") {
        items.push(blocks[i]);
        i++;
      }
      elements.push(
        <ul
          key={`todo-${i}`}
          className="flex flex-col"
        >
          {items.map((item, j) => {
            if (item.type !== "to_do") return null;
            return (
              <li key={j} className="flex items-center gap-2">
                <span
                  className={`h-[0.5em] w-[0.5em] shrink-0 rounded-full border border-black ${
                    item.checked ? "bg-black" : ""
                  }`}
                />
                <span
                  className={item.checked ? "text-black/70 line-through" : undefined}
                >
                  <RichTextRenderer segments={item.text} />
                </span>
              </li>
            );
          })}
        </ul>,
      );
      continue;
    }

    switch (block.type) {
      case "heading_1":
        elements.push(
          <h2
            key={i}
            id={headingIdMap[i] ?? `heading-${i}`}
          >
            <RichTextRenderer segments={block.text} />
          </h2>,
        );
        break;

      case "heading_2":
        elements.push(
          <h3
            key={i}
            id={headingIdMap[i] ?? `heading-${i}`}
          >
            <RichTextRenderer segments={block.text} />
          </h3>,
        );
        break;

      case "heading_3":
        elements.push(
          <h4
            key={i}
            id={headingIdMap[i] ?? `heading-${i}`}
          >
            <RichTextRenderer segments={block.text} />
          </h4>,
        );
        break;

      case "paragraph":
        elements.push(
          <p key={i}>
            <RichTextRenderer segments={block.text} />
          </p>,
        );
        break;

      case "quote":
        elements.push(
          <blockquote key={i}>
            <RichTextRenderer segments={block.text} />
          </blockquote>,
        );
        break;

      case "callout":
        elements.push(
          <aside
            key={i}
            className="flex gap-4 rounded-xl bg-[#f0f3fa] p-4"
          >
            <span className="shrink-0">
              {block.icon}
            </span>
            <p>
              <RichTextRenderer segments={block.text} />
            </p>
          </aside>,
        );
        break;

      case "divider":
        elements.push(
          <hr key={i} />,
        );
        break;

      case "code":
        if (codeHtmlMap[i]) {
          elements.push(
            <HighlightedCode
              key={i}
              html={codeHtmlMap[i]}
              caption={block.caption}
            />,
          );
        } else {
          elements.push(
            <PlainCode key={i} text={block.text} caption={block.caption} />,
          );
        }
        break;

      case "image":
        elements.push(
          <ImageBlock key={i} url={block.url} caption={block.caption} />,
        );
        break;

      case "bookmark":
        elements.push(
          <a
            key={i}
            href={block.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-12 items-center gap-4 rounded-xl border border-black/15 px-4 py-3 transition-colors hover:border-black/25 hover:bg-[#fafafa]"
          >
            <span className="text-sm truncate">
              {block.url}
            </span>
            {block.caption && (
              <span className="ml-auto text-sm text-black/70">
                {block.caption}
              </span>
            )}
          </a>,
        );
        break;

      case "table":
        elements.push(<TableBlock key={i} rows={block.rows} />);
        break;

      case "equation":
        elements.push(
          <div
            key={i}
            className="overflow-x-auto text-center font-mono py-2"
          >
            {block.expression}
          </div>,
        );
        break;

      case "toggle":
        elements.push(
          <ToggleBlock
            key={i}
            text={block.text}
            blocks={block.children}
            codeHtmlMap={codeHtmlMap}
            headingIdMap={headingIdMap}
          />,
        );
        break;

      default:
        break;
    }

    i++;
  }

  return <>{elements}</>;
}

export default function NotionRenderer({
  blocks,
  codeHtmlMap = {},
  headingIdMap = {},
}: {
  blocks: NotionBlock[];
  codeHtmlMap?: Record<number, string>;
  headingIdMap?: Record<number, string>;
}) {
  return (
    <div className={`blog-content ${styles.prose}`}>
      <BlockRenderer
        blocks={blocks}
        codeHtmlMap={codeHtmlMap}
        headingIdMap={headingIdMap}
      />
    </div>
  );
}
