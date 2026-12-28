"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";

import { usePathname } from "next/navigation";

import { cn } from "@/utils/cn";

import { EMAIL, EMAIL_ADDR, TOPICS, type Topic } from "./data";
import { useToast } from "./toast";

import styles from "./contact.module.css";

export type LetterCopy = Record<
  | "label"
  | "to"
  | "subject"
  | "copyEmail"
  | "emailCopied"
  | "emailCopyFailed"
  | "greeting"
  | "topicLegend"
  | "defaultSubject"
  | "message"
  | "messagePh"
  | "messagePrompt"
  | "signoff"
  | "name"
  | "company"
  | "open"
  | "copyLetter"
  | "letterCopied"
  | "letterCopyFailed"
  | "handoff",
  string
> & { topics: Record<Topic, string> };

type Fields = {
  topic?: Topic;
  message: string;
  name: string;
  company: string;
};

/**
 * The form, written as the email it becomes: To, a subject that writes
 * itself from the topic and the company, the message, and a signature.
 * Nothing is sent from the page. It opens as a draft in the visitor's mail
 * app, or copies as plain text for anyone without one. Copy arrives as props
 * from the server section, so no translations ship to the client.
 *
 * On a slow connection people write long before React is here to hear it, so
 * the fields are uncontrolled and read back from the form, on load and on
 * every change. `method="dialog"` makes a submit before that do nothing: the
 * default GET would reload the page with the message in its URL, and Chrome
 * puts a "Form is not secure" page in front of a `mailto:` action.
 */
export const Letter = ({ copy }: { copy: LetterCopy }) => {
  const id = useId();
  const { show, toast } = useToast();
  // On /security the letter is most likely about a finding.
  const firstTopic = usePathname().endsWith("/security")
    ? "security"
    : undefined;
  const form = useRef<HTMLFormElement>(null);
  const [{ topic, message, name, company }, setFields] = useState<Fields>({
    topic: firstTopic,
    message: "",
    name: "",
    company: "",
  });

  const readFields = () => {
    if (!form.current) return;
    setFields(Object.fromEntries(new FormData(form.current)) as Fields);
  };

  useEffect(readFields, []);

  const addressId = `${id}-address`;
  const handoffId = `${id}-handoff`;
  const org = company.trim();
  const base =
    topic && topic !== "other" ? copy.topics[topic] : copy.defaultSubject;
  const subject = org ? `${base} · ${org}` : base;

  const body = () =>
    [
      copy.greeting,
      "",
      message.trim() || copy.messagePrompt,
      "",
      copy.signoff,
      name.trim() || null,
      org || null,
    ]
      .filter((line) => line !== null)
      .join("\n");

  const open = (e: FormEvent) => {
    e.preventDefault();
    window.location.href =
      `${EMAIL}?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(body())}`;
  };

  const copyText = async (
    text: string,
    done: string,
    failed: string,
    select?: string,
  ) => {
    try {
      await navigator.clipboard.writeText(text);
      show(done, true);
    } catch {
      // No clipboard (insecure context, denied): select it for a manual copy.
      const node = select && document.querySelector(`#${CSS.escape(select)}`);
      if (node) window.getSelection()?.selectAllChildren(node);
      show(failed, false);
    }
  };

  return (
    <form
      ref={form}
      className={styles.letter}
      method="dialog"
      onChange={readFields}
      onSubmit={open}
      aria-label={copy.label}
      aria-describedby={handoffId}
    >
      <div className={styles.head}>
        <p className={styles.headRow}>
          <span className={styles.key}>{copy.to}</span>
          <a id={addressId} className={styles.to} href={EMAIL}>
            {EMAIL_ADDR}
          </a>
          <button
            type="button"
            className={cn("btn btn-ghost btn-small", styles.copyEmail)}
            onClick={() =>
              copyText(
                EMAIL_ADDR,
                copy.emailCopied,
                copy.emailCopyFailed,
                addressId,
              )
            }
          >
            {copy.copyEmail}
          </button>
        </p>
        <p className={styles.headRow}>
          <span className={styles.key}>{copy.subject}</span>
          <span
            key={topic}
            className={styles.subject}
            data-default={base === copy.defaultSubject || undefined}
          >
            {subject}
          </span>
        </p>
      </div>

      <div className={styles.body}>
        <p className={styles.greeting}>{copy.greeting}</p>

        <fieldset className={styles.topics}>
          <legend>{copy.topicLegend}</legend>
          {TOPICS.map((item) => (
            <label key={item} className={styles.chip}>
              <input
                type="radio"
                name="topic"
                value={item}
                defaultChecked={item === firstTopic}
              />
              {copy.topics[item]}
            </label>
          ))}
        </fieldset>

        <div className={styles.field}>
          <label htmlFor={`${id}-message`}>{copy.message}</label>
          <textarea
            id={`${id}-message`}
            name="message"
            rows={4}
            placeholder={copy.messagePh}
          />
        </div>

        <div className={styles.signature}>
          <p>{copy.signoff}</p>
          <label className="visually-hidden" htmlFor={`${id}-name`}>
            {copy.name}
          </label>
          <input
            id={`${id}-name`}
            name="name"
            autoComplete="name"
            placeholder={copy.name}
          />
          <label className="visually-hidden" htmlFor={`${id}-company`}>
            {copy.company}
          </label>
          <input
            id={`${id}-company`}
            name="company"
            autoComplete="organization"
            placeholder={copy.company}
          />
        </div>
      </div>

      <div className={styles.actions}>
        <button type="submit" className="btn">
          {copy.open}
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() =>
            copyText(
              `${copy.to}: ${EMAIL_ADDR}\n${copy.subject}: ${subject}\n\n${body()}`,
              copy.letterCopied,
              copy.letterCopyFailed,
            )
          }
        >
          {copy.copyLetter}
        </button>
        <p id={handoffId} className={cn("t-small", styles.handoff)}>
          {copy.handoff}
        </p>
      </div>
      {toast}
    </form>
  );
};
