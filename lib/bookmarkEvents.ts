import { EventEmitter } from "events";

class BookmarkEventEmitter extends EventEmitter {
  constructor() {
    super();
    this.setMaxListeners(50);
  }
}

export const bookmarkEvents = new BookmarkEventEmitter();

export const BOOKMARK_CHANGED = "BOOKMARK_CHANGED";
