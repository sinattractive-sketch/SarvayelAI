import {makeAutoObservable, runInAction} from 'mobx';

class DeepLinkStore {
  pendingMessage: string | null = null;

  constructor() {
    makeAutoObservable(this);
  }

  setPendingMessage(message: string | null) {
    runInAction(() => {
      this.pendingMessage = message;
    });
  }

  clearPendingMessage() {
    runInAction(() => {
      this.pendingMessage = null;
    });
  }
}

export const deepLinkStore = new DeepLinkStore();
