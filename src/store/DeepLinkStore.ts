import {makeAutoObservable, runInAction} from 'mobx';
import type {HubRunRequest} from '../services/hubRunLink';

class DeepLinkStore {
  pendingMessage: string | null = null;
  pendingHubRun: HubRunRequest | null = null;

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

  setPendingHubRun(request: HubRunRequest | null) {
    runInAction(() => {
      this.pendingHubRun = request;
    });
  }

  clearPendingHubRun() {
    runInAction(() => {
      this.pendingHubRun = null;
    });
  }
}

export const deepLinkStore = new DeepLinkStore();
