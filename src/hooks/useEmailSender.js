// src/hooks/useEmailSender.js
import { useState } from "react";
import emailjs from "@emailjs/browser";

const EMAILJS_SERVICE_ID = "service_hvnmtwg"; // ← your Service ID
const EMAILJS_TEMPLATE_ID = "template_rcym8jc"; // ← your Template ID
const EMAILJS_PUBLIC_KEY = "WJi3a5VJa8T6BJUqM"; // ← your Public Key

export function useEmailSender() {
  const [sendLog, setSendLog] = useState([]);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const sentCount = sendLog.filter((l) => l.status === "sent").length;
  const failedCount = sendLog.filter((l) => l.status === "failed").length;

  const sendEmails = async (toSend) => {
    if (!toSend.length) {
      alert("No recruiters selected.");
      return;
    }

    if (
      EMAILJS_SERVICE_ID === "service_xxxxxx" ||
      EMAILJS_TEMPLATE_ID === "template_xxxxxx" ||
      EMAILJS_PUBLIC_KEY === "your_public_key"
    ) {
      alert("Please replace EmailJS credentials in useEmailSender.js");
      return;
    }

    setSending(true);
    setDone(false);
    setSendLog([]);

    for (const recruiter of toSend) {
      const params = {
        to_email: recruiter.email,
        to_name: recruiter.name,
        from_name: recruiter.senderName || "",
        subject: recruiter.subject,
        message: recruiter.body,
      };

      // Shows exactly what is being sent — check F12 Console
      console.log("📧 Sending to:", recruiter.email, params);

      try {
        const res = await emailjs.send(
          EMAILJS_SERVICE_ID,
          EMAILJS_TEMPLATE_ID,
          params,
          EMAILJS_PUBLIC_KEY,
        );
        console.log("✅ Sent:", recruiter.email, res.status, res.text);
        setSendLog((prev) => [...prev, { ...recruiter, status: "sent" }]);
      } catch (err) {
        console.error(
          "❌ Failed:",
          recruiter.email,
          err?.status,
          err?.text,
          err,
        );
        setSendLog((prev) => [...prev, { ...recruiter, status: "failed" }]);
      }

      await new Promise((r) => setTimeout(r, 500));
    }

    setSending(false);
    setDone(true);
  };

  const reset = () => {
    setSendLog([]);
    setSending(false);
    setDone(false);
  };

  return { sendLog, sending, done, sentCount, failedCount, sendEmails, reset };
}
