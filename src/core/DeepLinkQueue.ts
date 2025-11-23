import type { DeepLinkData } from '../types';

export class DeepLinkQueue {
  private queue: DeepLinkData[] = [];
  private processedUrls: Set<string> = new Set();
  private handler: ((link: DeepLinkData) => void) | null = null;

  public enqueue(link: DeepLinkData): void {
    // Prevent duplicate processing
    if (this.processedUrls.has(link.url)) {
      return;
    }

    this.processedUrls.add(link.url);

    if (this.handler) {
      // If handler is ready, process immediately
      this.handler(link);
    } else {
      // Otherwise, queue it
      this.queue.push(link);
    }
  }

  public setHandler(handler: (link: DeepLinkData) => void): void {
    this.handler = handler;

    // Process any queued links
    this.processQueue();
  }

  private processQueue(): void {
    if (!this.handler) {
      return;
    }

    while (this.queue.length > 0) {
      const link = this.queue.shift();
      if (link) {
        this.handler(link);
      }
    }
  }

  public clear(): void {
    this.queue = [];
    this.processedUrls.clear();
  }

  public getQueueSize(): number {
    return this.queue.length;
  }
}
