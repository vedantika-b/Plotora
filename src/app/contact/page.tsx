"use client";
import { FormEvent, useState } from "react";

const TOPICS = ["Buying a plot", "Listing a plot", "Something else"];
const field = "w-full rounded-xl border border-charcoal/15 bg-white p-3 outline-none focus:border-olive focus:ring-4 focus:ring-olive/15";

export default function Contact() {
  const [topic, setTopic] = useState(TOPICS[0]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const number = "919622188001";
  const text = `Hello Jasvi Properties, my name is ${name || "…"}. Topic: ${topic}. ${message}`;
  function send(e: FormEvent) {
    e.preventDefault();
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }
  return (
    <main className="container-edit py-12">
      <div className="rise grid overflow-hidden rounded-3xl bg-white shadow-xl lg:grid-cols-2">
        <div className="bg-olive p-8 text-ivory">
          <h1 className="font-display text-4xl">Contact us</h1>
          <p className="mt-3 text-ivory/80">Questions about a plot or a listing? Write to us on WhatsApp.</p>
          <address className="mt-6 not-italic">
            <p><a className="underline" href="tel:+919622188001">+91 96221 88001</a></p>
            <p className="mt-2">Jasvi Properties, Birma Bridge, near Arora Lodge &amp; Restaurant, Udhampur, Jammu and Kashmir 182101</p>
            <a className="mt-2 inline-block text-terracotta underline" target="_blank" rel="noopener noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Arora Lodge & Restaurant, Birma Bridge, Udhampur 182101")}`}>Find us on Google Maps</a>
          </address>
          <p className="mb-2 mt-8 text-sm text-ivory/60">Message preview</p>
          <p className="ml-auto max-w-sm break-words rounded-2xl rounded-br-none bg-ivory p-4 text-charcoal">{text}</p>
        </div>
        <form onSubmit={send} className="grid content-start gap-4 p-8">
          <div className="flex flex-wrap gap-2">
            {TOPICS.map((t) => <button key={t} type="button" aria-pressed={topic === t} onClick={() => setTopic(t)} className={`rounded-full px-4 py-2 text-sm ${topic === t ? "bg-olive text-ivory" : "bg-ivory"}`}>{t}</button>)}
          </div>
          <input required aria-label="Your name" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} className={field} />
          <textarea required rows={5} aria-label="Your question" placeholder="Your question" value={message} onChange={(e) => setMessage(e.target.value)} className={field} />
          <button disabled={!number} className="rounded-xl bg-olive py-3 text-ivory disabled:opacity-50">Send on WhatsApp</button>
          {!number && <p className="text-sm">Our contact number will be available soon.</p>}
        </form>
      </div>
    </main>
  );
}
