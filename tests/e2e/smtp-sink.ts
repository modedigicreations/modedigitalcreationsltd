import net from "node:net";

export type Caught = { from: string; to: string[]; data: string };

/** A tiny SMTP server that accepts every message and keeps it in memory. Test use only. */
export function startSmtpSink(port: number) {
  const messages: Caught[] = [];
  const server = net.createServer((sock) => {
    let buf = "";
    let cur: Caught = { from: "", to: [], data: "" };
    let inData = false;
    const say = (s: string) => sock.write(`${s}\r\n`);
    say("220 sink ready");
    sock.on("data", (chunk) => {
      buf += chunk.toString("utf8");
      let i;
      while ((i = buf.indexOf("\r\n")) >= 0) {
        const line = buf.slice(0, i);
        buf = buf.slice(i + 2);
        if (inData) {
          if (line === ".") {
            inData = false;
            messages.push(cur);
            cur = { from: "", to: [], data: "" };
            say("250 queued");
          } else cur.data += `${line.startsWith("..") ? line.slice(1) : line}\n`;
          continue;
        }
        const cmd = line.slice(0, 4).toUpperCase();
        if (cmd === "MAIL") cur.from = line.slice(10).trim();
        if (cmd === "RCPT") cur.to.push(line.slice(8).trim().replace(/[<>]/g, ""));
        if (cmd === "DATA") inData = true;
        say(cmd === "DATA" ? "354 go ahead" : cmd === "QUIT" ? "221 bye" : "250 ok");
        if (cmd === "QUIT") sock.end();
      }
    });
    sock.on("error", () => {});
  });
  return new Promise<{ messages: Caught[]; close: () => Promise<void> }>((resolve) =>
    server.listen(port, "127.0.0.1", () => resolve({ messages, close: () => new Promise((r) => server.close(() => r())) })),
  );
}
