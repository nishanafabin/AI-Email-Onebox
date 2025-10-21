declare module 'node-imap' {
  import { EventEmitter } from 'events';

  interface ImapConfig {
    user: string;
    password: string;
    host: string;
    port: number;
    tls: boolean;
    tlsOptions?: any;
    keepalive?: boolean;
  }

  interface Box {
    name: string;
    messages: {
      total: number;
      new: number;
    };
  }

  class Imap extends EventEmitter {
    constructor(config: ImapConfig);
    connect(): void;
    end(): void;
    openBox(name: string, readOnly: boolean, callback: (err: Error | null, box?: Box) => void): void;
    search(criteria: any[], callback: (err: Error | null, results: number[]) => void): void;
    fetch(source: number[], options: any): any;
    idle(callback?: (err?: Error) => void): void;
  }

  export = Imap;
}